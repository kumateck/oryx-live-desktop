import type { FieldPath, FieldValues } from "react-hook-form";
import type { CheckboxField, NumberField, SelectField, SelectOption, TextField, TextareaField, WizardField } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import type { RowKind } from "../components/rows";

/** A table as it was pasted or read from a sheet. `at` is the row's number in the sheet, so a person can find it. */
export interface TableRow { at: number; cells: string[] }
export const mostRows = 500;

type Readable<TValues extends FieldValues> = TextField<TValues> | TextareaField<TValues> | NumberField<TValues> | CheckboxField<TValues> | (SelectField<TValues> & { source: "sync"; options: readonly SelectOption[] });
export interface ImportColumn<TValues extends FieldValues> { heading: string; name: FieldPath<TValues>; field: Readable<TValues>; known: string[]; needed: boolean }
export interface ImportResult<TRow> { rows: TRow[]; repeated: number; problems: string[]; ignored: string[] }

const plain = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}%]/gu, "");
const readable = <TValues extends FieldValues>(field: WizardField<TValues>): field is Readable<TValues> => field.type === InputTypes.TEXT || field.type === InputTypes.TEXTAREA || field.type === InputTypes.NUMBER || field.type === InputTypes.CHECKBOX
  || field.type === InputTypes.SELECT && field.source === "sync";

/** The columns a list can be imported with: the fields of its own form, whichever boxes are ticked. Null when a needed field must be searched for. */
export function importColumns<TRow, TValues extends FieldValues, TContext>(kind: RowKind<TRow, TValues, TContext>, context: TContext, rows: readonly TRow[]): ImportColumn<TValues>[] | null {
  const base = kind.values(null, rows, context), ticks = Object.keys(base).filter((name) => typeof base[name] === "boolean");
  const found = new Map<string, ImportColumn<TValues>>();
  const always = [true, false].map((ticked) => kind.fields({ ...base, ...Object.fromEntries(ticks.map((name) => [name, ticked])) }, context));
  for (const fields of always) for (const field of fields) {
    if (!readable(field)) { if ("required" in field && field.required) return null; continue; }
    if (found.has(field.name)) continue;
    const words = kind.headings?.[field.name] ?? [], heading = words[0] ?? field.label;
    // Every box must be answered, so that nothing is ticked by leaving a column out.
    const needed = field.type === InputTypes.CHECKBOX || Boolean(field.required) && always.every((list) => list.some((item) => "name" in item && item.name === field.name));
    found.set(field.name, { heading, name: field.name, field, needed, known: [heading, field.label, ...words, field.name].map(plain) });
  }
  return found.size ? [...found.values()] : null;
}

/** Reads a table copied from a spreadsheet, a web page or a chat. Cells in quotes may hold several lines. */
export function parseTable(text: string): TableRow[] {
  const lines = text.replace(/\r\n?/g, "\n");
  if (!lines.includes("\t") && /^\s*\|.*\|\s*$/m.test(lines)) return lines.split("\n").filter((line) => /^\s*\|/.test(line) && !/^[\s|:-]+$/.test(line))
    .map((line, index) => ({ at: index + 1, cells: line.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map((cell) => cell.replace(/\\\|/g, "|").replace(/<br\s*\/?>/gi, "\n").replace(/\*\*/g, "").trim()) }));
  const rows: string[][] = [[""]];
  let quoted = false;
  for (let index = 0; index < lines.length; index += 1) {
    const letter = lines[index] ?? "", row = rows.at(-1) ?? [], last = row.length - 1;
    if (quoted) { if (letter !== '"') row[last] += letter; else if (lines[index + 1] === '"') { row[last] += '"'; index += 1; } else quoted = false; }
    // A quote opens a cell only when the cell is closed again: an inch mark or a stray quote is just text.
    else if (letter === '"' && row[last] === "" && /^"(?:[^"]|"")*"(?:[\t\n]|$)/.test(lines.slice(index))) quoted = true;
    else if (letter === "\t") row.push("");
    else if (letter === "\n") rows.push([""]);
    else row[last] += letter;
  }
  return rows.map((cells, index) => ({ at: index + 1, cells: cells.map((cell) => cell.trim()) }));
}

const yes = new Set(["yes", "y", "true", "1", "x"]), no = new Set(["no", "n", "false", "0"]);
const list = (words: readonly string[]) => words.map((item) => `“${item}”`).join(", ");
interface Reading { value?: FieldValues[string]; problem?: string }

function readCell<TValues extends FieldValues>({ field, heading }: ImportColumn<TValues>, cell: string, blank: FieldValues[string]): Reading {
  switch (field.type) {
    case InputTypes.NUMBER: return !cell ? { value: Number.NaN } : /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(cell) ? { value: Number(cell) } : { problem: `“${cell}” is not a number. Write digits only, without a unit` };
    case InputTypes.CHECKBOX: {
      const word = plain(cell), name = plain(heading);
      if (yes.has(word) || word === name) return { value: true };
      return no.has(word) || word === `not${name}` || word === `non${name}` ? { value: false } : { problem: "Write Yes or No" };
    }
    case InputTypes.SELECT: {
      const find = (text: string) => field.options.find((option) => plain(option.label) === plain(text));
      const refused = (texts: readonly string[]): Reading => ({ problem: field.options.length ? `${list(texts)} is not one of the choices: ${field.options.map((option) => option.label).join(", ")}` : `${list(texts)} is not in this document yet. Add it first` });
      if (field.mode === "single") { const option = find(cell); return option ? { value: option } : cell ? refused([cell]) : { value: null }; }
      // A name may itself hold a comma, so the whole cell is tried first, then the clearer separators.
      const parts = !cell ? [] : find(cell) ? [cell] : cell.split(/[;\n]/.test(cell) ? /[;\n]/ : /,/).map((part) => part.trim()).filter(Boolean);
      const missing = parts.filter((part) => !find(part));
      return missing.length ? refused(missing) : { value: field.options.filter((option) => parts.some((part) => find(part) === option)) };
    }
    default: return { value: cell || blank };
  }
}

/** Turns a table into lines of the list, under the same checks as its form. Nothing is corrected silently: every refusal names its row and column. */
export function readRows<TRow, TValues extends FieldValues, TContext>(kind: RowKind<TRow, TValues, TContext>, context: TContext, present: readonly TRow[], table: readonly TableRow[]): ImportResult<TRow> {
  const result: ImportResult<TRow> = { rows: [], repeated: 0, problems: [], ignored: [] };
  const columns = importColumns(kind, context, present), filled = table.filter((row) => row.cells.some(Boolean)), [head, ...body] = filled;
  if (!columns || !head) return result;
  const places = new Map<string, number>();
  head.cells.forEach((heading, index) => {
    const word = plain(heading), column = word ? columns.find((item) => item.known.includes(word)) : undefined;
    if (column && places.has(column.name)) result.problems.push(`Two columns are headed as ${column.heading}. Keep one.`);
    else if (column) places.set(column.name, index);
    else if (heading) result.ignored.push(heading);
  });
  const missing = columns.filter((column) => column.needed && !places.has(column.name));
  if (missing.length) result.problems.push(`The first row must hold the headings. Missing: ${missing.map((column) => column.heading).join(", ")}.`);
  if (!missing.length && !body.length) result.problems.push("There is nothing under the headings.");
  if (body.length > mostRows) result.problems.push(`Import at most ${mostRows} lines at a time. This has ${body.length}.`);
  if (result.problems.length) return result;

  const print = (values: TValues) => JSON.stringify(values);
  const seen = new Set(present.map((row, index) => { const values = kind.values(row, present, context), checked = kind.schema(context, present.filter((_, other) => other !== index)).safeParse(values); return print(checked.success ? checked.data : values); }));
  for (const row of body) {
    const others = [...present, ...result.rows], base = kind.values(null, others, context), values: FieldValues = { ...base }, said = new Set<string>();
    const refuse = (name: string, problem: string) => { if (!said.has(name)) result.problems.push(`Row ${row.at}, ${columns.find((item) => item.name === name)?.heading ?? name}: ${problem}.`); said.add(name); };
    for (const column of columns) {
      const at = places.get(column.name), reading = at === undefined ? readCell(column, "", column.field.type === InputTypes.CHECKBOX ? false : base[column.name]) : readCell(column, row.cells[at] ?? "", base[column.name]);
      if (reading.problem) refuse(column.name, reading.problem); else values[column.name] = reading.value;
    }
    const checked = kind.schema(context, others).safeParse(values);
    if (!checked.success) for (const issue of checked.error.issues) refuse(String(issue.path[0] ?? kind.one), issue.message.replace(/\.$/, ""));
    if (said.size || !checked.success) continue;
    if (seen.has(print(checked.data))) { result.repeated += 1; continue; }
    seen.add(print(checked.data));
    result.rows.push(kind.row(checked.data, null));
  }
  return result;
}
