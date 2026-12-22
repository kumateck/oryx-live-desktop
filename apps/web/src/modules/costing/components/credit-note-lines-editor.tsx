import { useCallback, useRef } from "react";
import { Trash2 } from "lucide-react";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/shared/format/dates";
import type { SelectLoader } from "@/shared/forms/form-wizard-types";
import { SearchableSelect } from "@/shared/forms/searchable-select";
import { formatMoney } from "@/shared/procurement/price";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { useLazySoldBatchesQuery } from "../api/credit-note-api";
import { costingAudit } from "../lib/costing";
import { batchKey, bottles, creditOf, packs, packsLeft, priceText, rework, salesReturn, soldBatchSchema, typeLabel, unitLabel, type CreditNoteFormValues, type SoldBatch } from "../lib/credit-notes";

const types = [String(salesReturn), String(rework)] as const;
const units = [String(packs), String(bottles)] as const;
const describe = (batch: SoldBatch) => [batch.batchNumber ?? "No batch number", batch.productName, batch.packingStyle, batch.invoiceNumber ? `Invoice ${batch.invoiceNumber}` : "No invoice found",
  `${formatQuantityNumber(packsLeft(batch), "entered")} can come back`].filter(Boolean).join(" · ");

/** A small select with a fixed list, for one cell. */
function Choice<TValue extends string>({ label, value, options, name, invalid, onChange }: { label: string; value: TValue; options: readonly TValue[]; name: (value: number) => string; invalid?: boolean; onChange: (value: TValue) => void }) {
  return <Select value={value} onValueChange={(next) => { const chosen = options.find((option) => option === next); if (chosen) onChange(chosen); }}>
    <SelectTrigger size="sm" aria-label={label} aria-invalid={invalid} className="w-full"><SelectValue /></SelectTrigger>
    <SelectContent>{options.map((option) => <SelectItem key={option} value={option}>{name(Number(option))}</SelectItem>)}</SelectContent></Select>;
}

/** The returned batches: found among what the customer was sent, with their invoice price beside them. */
export function CreditNoteLinesEditor({ form, customerId }: { form: UseFormReturn<CreditNoteFormValues>; customerId: string | null }) {
  const lines = useFieldArray({ control: form.control, name: "lines", keyName: "rowId" });
  const [load] = useLazySoldBatchesQuery();
  const found = useRef(new Map<string, SoldBatch>());
  const values = form.watch("lines");
  const errors = form.formState.errors.lines;
  const batches = useCallback<SelectLoader>(async (search, page) => {
    if (!customerId) return { options: [], hasNext: false, hasPrevious: false };
    const data = await load({ ...costingAudit, customerId, page, pageSize: 20, searchQuery: search }).unwrap();
    const rows = soldBatchSchema.array().parse(data.data ?? []);
    for (const row of rows) found.current.set(batchKey(row), row);
    return { options: rows.map((row) => ({ value: batchKey(row), label: describe(row) })), hasNext: (data.pageIndex ?? 1) < (data.pageCount ?? 1), hasPrevious: (data.pageIndex ?? 1) > 1 };
  }, [customerId, load]);
  const add = (key: string | undefined) => {
    const batch = key ? found.current.get(key) : undefined;
    if (!batch) return;
    // Choosing a batch twice splits it between goods credited and goods sent back for re-work.
    const taken = form.getValues("lines").filter((line) => batchKey(line.batch) === key).map((line) => line.type);
    const type = types.find((item) => !taken.includes(item) && (item === String(rework) || batch.unitPrice !== null));
    if (type) lines.append({ batch, type, unit: String(packs), quantity: null });
  };
  const change = { shouldDirty: true, shouldValidate: form.formState.isSubmitted } as const;
  const total = values.reduce((sum, line) => sum + creditOf(line.batch, line.type, line.quantity), 0);
  const currency = values.find((line) => line.type === String(salesReturn))?.batch.currency ?? null;
  return <section aria-label="Returned batches" className="space-y-3 rounded-lg border bg-card p-4">
    <div className="grid gap-2 md:grid-cols-2"><h2 className="self-center font-semibold">Returned batches</h2>
      <SearchableSelect label="Add a batch" placeholder={customerId ? "Add a batch" : "Choose the customer first"} searchPlaceholder="Batch, product or invoice number" disabled={!customerId}
        emptyMessage="No batches sent to this customer match" value={null} onChange={(option) => add(option?.value)} loadOptions={batches} /></div>
    {lines.fields.length ? <Table className="table-fixed">
      <TableHeader><TableRow><TableHead className="w-[30%]">Batch</TableHead><TableHead className="w-[15%]">Invoice</TableHead><TableHead className="w-[16%]">Type</TableHead><TableHead className="w-[14%]">Quantity</TableHead>
        <TableHead className="w-[11%]">Unit</TableHead><TableHead className="w-[14%] text-right">Amount</TableHead><TableHead className="w-12"><span className="sr-only">Remove</span></TableHead></TableRow></TableHeader>
      <TableBody>{lines.fields.map((row, index) => {
        const line = values[index]; if (!line) return null;
        const { batch } = line; const problem = errors?.[index]; const name = batch.batchNumber ?? "batch";
        const why = problem?.quantity?.message ?? problem?.type?.message;
        return <TableRow key={row.rowId}>
          <TableCell className="align-top whitespace-normal"><div className="font-medium">{batch.batchNumber ?? "–"}</div><div className="text-xs text-muted-foreground break-words">{[batch.productName, batch.packingStyle].filter(Boolean).join(" · ")}</div>
            {why ? <p role="alert" className="text-xs text-destructive">{why}</p> : null}</TableCell>
          <TableCell className="align-top whitespace-normal"><div className="break-words">{batch.invoiceNumber ?? "Not found"}</div><div className="text-xs text-muted-foreground">{formatDate(batch.invoicedAt)}</div></TableCell>
          <TableCell className="align-top"><Choice label={`Type for ${name}`} value={line.type} options={types} name={typeLabel} invalid={Boolean(problem?.type)} onChange={(value) => form.setValue(`lines.${index}.type`, value, change)} /></TableCell>
          <TableCell className="align-top"><Input type="number" min={1} step={1} max={packsLeft(batch)} aria-label={`Quantity for ${name}`} aria-invalid={Boolean(problem?.quantity)} value={line.quantity ?? ""}
            onChange={(event) => form.setValue(`lines.${index}.quantity`, event.target.value === "" ? null : event.target.valueAsNumber, change)} />
            <div className="text-xs text-muted-foreground">of {formatQuantityNumber(packsLeft(batch), "entered")}</div></TableCell>
          <TableCell className="align-top"><Choice label={`Unit for ${name}`} value={line.unit} options={units} name={unitLabel} onChange={(value) => form.setValue(`lines.${index}.unit`, value, change)} /></TableCell>
          <TableCell className="text-right align-top"><div>{formatMoney(creditOf(batch, line.type, line.quantity), line.type === String(rework) ? currency : batch.currency)}</div>
            <div className="text-xs text-muted-foreground">{line.type === String(rework) ? "Not credited" : `at ${priceText(batch.unitPrice, batch.currency)}`}</div></TableCell>
          <TableCell className="align-top"><Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove ${name}`} onClick={() => lines.remove(index)}><Trash2 /></Button></TableCell>
        </TableRow>;
      })}</TableBody>
      <TableFooter><TableRow><TableCell colSpan={5} className="text-right">Total</TableCell><TableCell className="text-right">{formatMoney(total, currency)}</TableCell><TableCell /></TableRow></TableFooter>
    </Table> : <p className="text-sm text-muted-foreground">Only batches that were sent to the customer can come back. The price is the one on their invoice, after any discount.</p>}
    {errors?.message ?? errors?.root?.message ? <p role="alert" className="text-sm text-destructive">{errors?.message ?? errors?.root?.message}</p> : null}
  </section>;
}
