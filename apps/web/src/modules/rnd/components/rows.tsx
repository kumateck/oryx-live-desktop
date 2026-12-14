import { Suspense, lazy, useMemo, useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { useForm, type FieldValues } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { importColumns } from "../lib/row-import";
import { PrintRows, cols, RowList, type Col } from "./tables";
import { usePrintMode } from "./print-mode";
import { Panel } from "./record";

/** Loaded when a list is first imported. The wrapper keeps the list's own types, which a lazy component cannot. */
const ImportSlot = lazy(async () => {
  const { ImportDialog } = await import("./import-dialog");
  return { default: ({ children }: { children: (dialog: typeof ImportDialog) => ReactNode }) => <>{children(ImportDialog)}</> };
});

/** How one kind of line in a document is shown, asked for, and turned back into what the server stores. */
export interface RowKind<TRow, TValues extends FieldValues, TContext> {
  title: string; one: string; empty: string; wide?: boolean;
  /** Headings an imported table may use for a field besides its label. The first is the one the template has. */
  headings?: Partial<Record<string, readonly string[]>>;
  columns: (context: TContext) => readonly Col<TRow>[];
  schema: (context: TContext, others: readonly TRow[]) => z.ZodType<TValues, TValues>;
  values: (row: TRow | null, rows: readonly TRow[], context: TContext) => TValues;
  fields: (values: TValues, context: TContext) => WizardField<TValues>[];
  row: (values: TValues, before: TRow | null) => TRow;
}

function RowDialog<TRow, TValues extends FieldValues, TContext>({ kind, context, rows, at, onSave, onClose }: { kind: RowKind<TRow, TValues, TContext>; context: TContext; rows: readonly TRow[]; at: number | null; onSave: (row: TRow) => void; onClose: () => void }) {
  const before = at === null ? null : rows[at] ?? null;
  const [start] = useState(() => kind.values(before, rows, context));
  const schema = useMemo(() => kind.schema(context, rows.filter((_, index) => index !== at)), [kind, context, rows, at]);
  const form = useForm<TValues>({ resolver: zodResolver(schema), values: start });
  const submit = form.handleSubmit((values) => { onSave(kind.row(values, before)); onClose(); });
  return <FormDialog allowed title={`${before ? "Edit" : "Add"} ${kind.one}`} description="Kept with the document when you save it." form={form} fields={kind.fields(form.watch(), context)} submitLabel={before ? "Keep changes" : `Add ${kind.one}`}
    busy={false} message="" wide={kind.wide ?? false} onSubmit={(event) => { void submit(event); }} onClose={onClose} />;
}

interface Line<TRow> { at: number; row: TRow }
/** A table of lines. With `onChange` each line can be added, edited, moved and removed; without it the table only shows them. With `fixed` the lines are set elsewhere and can only be filled in. */
export function Rows<TRow extends object, TValues extends FieldValues, TContext>({ kind, context, rows, fixed = false, onChange }: {
  kind: RowKind<TRow, TValues, TContext>; context: TContext; rows: readonly TRow[]; fixed?: boolean; onChange?: ((rows: TRow[]) => void) | undefined }) {
  const [editing, setEditing] = useState<{ at: number | null } | null>(null), [importing, setImporting] = useState(false);
  if (usePrintMode()) return rows.length ? <PrintRows title={kind.title} rows={rows} defs={kind.columns(context)} empty={kind.empty} /> : null;
  const importable = onChange && !fixed ? importColumns(kind, context, rows) : null;
  const numbered = rows.map((row, at) => ({ at, row }));
  const move = (at: number, by: number) => { const next = [...rows]; const [line] = next.splice(at, 1); if (line) next.splice(at + by, 0, line); onChange?.(next); };
  const defs = kind.columns(context).map(({ cell, text, ...def }): Col<Line<TRow>> => ({ ...def, text: (line) => text(line.row), ...(cell ? { cell: (line) => cell(line.row) } : {}) }));
  const columns = cols<Line<TRow>>(defs, onChange ? ({ at }) => ({ label: `${kind.one} ${at + 1}`, items: [
    { id: "edit", label: "Edit", icon: Pencil, onSelect: () => setEditing({ at }) },
    !fixed && at > 0 && { id: "up", label: "Move up", icon: ArrowUp, onSelect: () => move(at, -1) },
    !fixed && at < rows.length - 1 && { id: "down", label: "Move down", icon: ArrowDown, onSelect: () => move(at, 1) },
    !fixed && { id: "remove", label: "Remove", icon: Trash2, destructive: true, separated: true, onSelect: () => onChange(rows.filter((_, index) => index !== at)) }] }) : undefined);
  return <Panel title={kind.title} aside={onChange && !fixed ? <div className="flex flex-wrap gap-2">{importable ? <Button type="button" size="sm" variant="outline" aria-label={`Import ${kind.title.toLowerCase()}`} onClick={() => setImporting(true)}><Upload />Import</Button> : null}
    <Button type="button" size="sm" variant="outline" onClick={() => setEditing({ at: null })}><Plus />Add {kind.one}</Button></div> : null}>
    <RowList label={kind.title} rows={numbered} columns={columns} rowId={(line) => String(line.at)} empty={kind.empty} />
    {editing && onChange ? <RowDialog kind={kind} context={context} rows={rows} at={editing.at} onClose={() => setEditing(null)} onSave={(row) => onChange(editing.at === null ? [...rows, row] : rows.map((old, index) => index === editing.at ? row : old))} /> : null}
    {importing && importable && onChange ? <Suspense fallback={null}><ImportSlot>{(ImportDialog) => <ImportDialog kind={kind} context={context} rows={rows} columns={importable} onClose={() => setImporting(false)} onAdd={(added) => onChange([...rows, ...added])} />}</ImportSlot></Suspense> : null}
  </Panel>;
}
