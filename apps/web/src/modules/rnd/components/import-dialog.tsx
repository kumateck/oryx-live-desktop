import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { useForm, useWatch, type FieldValues } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FormWizard } from "@/shared/forms/form-wizard";
import type { WizardField } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { parseTable, readRows, type ImportColumn, type TableRow } from "../lib/row-import";
import { downloadTemplate, largestWorkbook, readWorkbookFile } from "../lib/row-workbook";
import type { RowKind } from "./rows";
import { RowList, cols } from "./tables";

interface Source { file: File | null; text: string }
const shown = 20;
const problem = (error: Error | string) => error instanceof Error ? error.message : error;

function useWorkbook(file: File | null, title: string) {
  const [read, setRead] = useState<{ file: File; table: TableRow[]; error: string } | null>(null);
  useEffect(() => {
    if (!file) return;
    const controller = new AbortController();
    const keep = (table: TableRow[], error: string) => { if (!controller.signal.aborted) setRead({ file, table, error }); };
    readWorkbookFile(file, title, controller.signal).then((table) => keep(table, ""), (error: Error) => keep([], problem(error) || "The workbook could not be read."));
    return () => controller.abort();
  }, [file, title]);
  const current = read?.file === file ? read : null;
  return { table: current?.table ?? [], error: current?.error ?? "", busy: Boolean(file) && !current };
}

/** Adds many lines at once, from a workbook or a pasted table. They join the document being edited; saving it stores them. */
export function ImportDialog<TRow extends object, TValues extends FieldValues, TContext>({ kind, context, rows, columns, onAdd, onClose }: {
  kind: RowKind<TRow, TValues, TContext>; context: TContext; rows: readonly TRow[]; columns: readonly ImportColumn<TValues>[]; onAdd: (rows: TRow[]) => void; onClose: () => void }) {
  const form = useForm<Source>({ defaultValues: { file: null, text: "" } });
  const { file, text } = useWatch({ control: form.control }), workbook = useWorkbook(file ?? null, kind.title);
  const table = useMemo(() => file ? workbook.table : parseTable(text ?? ""), [file, workbook.table, text]);
  const result = useMemo(() => readRows(kind, context, rows, table), [kind, context, rows, table]);
  const problems = workbook.error ? [workbook.error] : result.problems, ready = problems.length === 0 && result.rows.length > 0 && !workbook.busy;
  const fields: WizardField<Source>[] = [
    { type: InputTypes.UPLOAD, mode: "single", name: "file", label: "Excel workbook", accept: ".xlsx", maxSizeBytes: largestWorkbook },
    ...(file ? [] : [{ type: InputTypes.TEXTAREA, name: "text", label: "Or paste a table", rows: 5, description: "Copy the rows with their headings from Excel, Word or a web page." } as const])];
  const add = () => { onAdd(result.rows); toast.info(`${result.rows.length} added. Save to keep them.`); onClose(); };
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent className="sm:max-w-5xl">
      <DialogHeader><DialogTitle>Import: {kind.title.toLowerCase()}</DialogTitle><DialogDescription>Needed columns: {columns.filter((column) => column.needed).map((column) => column.heading).join(", ")}. The lines are added to those already here.</DialogDescription></DialogHeader>
      <DialogBody className="space-y-4">
        <Button type="button" size="sm" variant="outline" onClick={() => { downloadTemplate(kind.title, columns).catch(() => toast.error("The template could not be made. Try again.")); }}><Download />Download template</Button>
        <FormWizard form={form} fields={fields} className="grid-cols-1" />
        {workbook.busy ? <p role="status" className="text-sm text-muted-foreground">Reading the workbook…</p> : null}
        {problems.length ? <div role="alert" className="space-y-1 text-sm text-destructive"><p className="font-medium">Nothing is added until this is put right:</p>
          <ul className="list-disc space-y-0.5 pl-5">{problems.slice(0, shown).map((item) => <li key={item} className="break-words">{item}</li>)}</ul>{problems.length > shown ? <p>And {problems.length - shown} more.</p> : null}</div> : null}
        {result.ignored.length ? <p className="text-sm text-muted-foreground">Columns not used: {result.ignored.join(", ")}.</p> : null}
        {result.repeated ? <p className="text-sm text-muted-foreground">{result.repeated === 1 ? "1 line is already in the list and is left out." : `${result.repeated} lines are already in the list and are left out.`}</p> : null}
        {result.rows.length ? <RowList label="Lines to add" rows={result.rows.map((row, at) => ({ at, row }))} rowId={(line) => String(line.at)} empty="" columns={cols(kind.columns(context).map(({ cell, text: words, ...def }) => ({ ...def, text: (line: { at: number; row: TRow }) => words(line.row), ...(cell ? { cell: (line: { at: number; row: TRow }) => cell(line.row) } : {}) })))} /> : null}
      </DialogBody>
      <DialogFooter><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="button" disabled={!ready} onClick={add}>{ready ? `Add ${result.rows.length} ${result.rows.length === 1 ? "line" : "lines"}` : "Add lines"}</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}
