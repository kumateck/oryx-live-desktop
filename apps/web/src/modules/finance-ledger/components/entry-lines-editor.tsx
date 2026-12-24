import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { SearchableSelect } from "@/shared/forms/searchable-select";
import { formatMoney } from "@/shared/procurement/price";
import { currencyName, entryTotals, type EntryFormValues, type LedgerCurrency } from "../lib/ledger";

/** The debit and credit lines. Totals are shown only when they need no exchange rate; otherwise the server converts and checks. */
export function EntryLinesEditor({ form, accounts, currencies, ledgerCurrency, newLine }: {
  form: UseFormReturn<EntryFormValues>; accounts: readonly SelectOption[]; currencies: readonly SelectOption[]; ledgerCurrency: LedgerCurrency; newLine: (side: "0" | "1") => EntryFormValues["lines"][number] }) {
  const lines = useFieldArray({ control: form.control, name: "lines", keyName: "rowId" });
  const values = form.watch("lines");
  const errors = form.formState.errors.lines;
  const change = { shouldDirty: true, shouldValidate: form.formState.isSubmitted } as const;
  const totals = entryTotals(values, ledgerCurrency.id);
  const money = (amount: number) => formatMoney(amount, ledgerCurrency.symbol);
  return <section aria-label="Lines" className="space-y-3 rounded-lg border bg-card p-4">
    <div className="flex items-center justify-between gap-2"><h2 className="font-semibold">Lines</h2>
      <Button type="button" size="sm" variant="outline" onClick={() => lines.append(newLine(totals && totals.debit > totals.credit ? "1" : "0"))}><Plus />Add line</Button></div>
    <Table className="table-fixed">
      <TableHeader><TableRow><TableHead className="w-[31%]">Account</TableHead><TableHead className="w-[13%]">Side</TableHead><TableHead className="w-[17%]">Currency</TableHead><TableHead className="w-[15%]">Amount</TableHead><TableHead className="w-[19%]">Note</TableHead>
        <TableHead className="w-12"><span className="sr-only">Remove</span></TableHead></TableRow></TableHeader>
      <TableBody>{lines.fields.map((row, index) => {
        const line = values[index]; if (!line) return null;
        const problem = errors?.[index]; const number = index + 1;
        const why = problem?.account?.message ?? problem?.amount?.message ?? problem?.currencyId?.message ?? problem?.note?.message;
        return <TableRow key={row.rowId}>
          <TableCell className="align-top whitespace-normal"><SearchableSelect label={`Account for line ${number}`} size="sm" className="w-full" placeholder="Choose an account" emptyMessage="No open account matches" options={accounts} value={line.account} aria-invalid={Boolean(problem?.account)}
            onChange={(option) => form.setValue(`lines.${index}.account`, option, change)} />{why ? <p role="alert" className="text-xs text-destructive">{why}</p> : null}</TableCell>
          <TableCell className="align-top"><Select value={line.side} onValueChange={(side) => form.setValue(`lines.${index}.side`, side === "1" ? "1" : "0", change)}>
            <SelectTrigger size="sm" className="w-full" aria-label={`Side for line ${number}`}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="0">Debit</SelectItem><SelectItem value="1">Credit</SelectItem></SelectContent></Select></TableCell>
          <TableCell className="align-top"><Select value={line.currencyId} onValueChange={(currency) => form.setValue(`lines.${index}.currencyId`, currency, change)}>
            <SelectTrigger size="sm" className="w-full" aria-label={`Currency for line ${number}`} aria-invalid={Boolean(problem?.currencyId)}><SelectValue /></SelectTrigger>
            <SelectContent>{currencies.map((currency) => <SelectItem key={currency.value} value={currency.value}>{currency.label}</SelectItem>)}</SelectContent></Select></TableCell>
          <TableCell className="align-top"><Input type="number" min={0} step="any" className="h-8 text-right" aria-label={`Amount for line ${number}`} aria-invalid={Boolean(problem?.amount)} value={line.amount ?? ""}
            onChange={(event) => form.setValue(`lines.${index}.amount`, event.target.value === "" ? null : event.target.valueAsNumber, change)} /></TableCell>
          <TableCell className="align-top"><Input className="h-8" aria-label={`Note for line ${number}`} aria-invalid={Boolean(problem?.note)} value={line.note} onChange={(event) => form.setValue(`lines.${index}.note`, event.target.value, change)} /></TableCell>
          <TableCell className="align-top"><Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove line ${number}`} disabled={lines.fields.length <= 2} onClick={() => lines.remove(index)}><Trash2 /></Button></TableCell>
        </TableRow>;
      })}</TableBody>
    </Table>
    <p role="status" className="text-right text-sm">{totals ? <>Debit {money(totals.debit)} · Credit {money(totals.credit)} · {totals.debit === 0 && totals.credit === 0 ? "Enter the amounts" : totals.debit === totals.credit ? "Balanced" : <span className="text-destructive">Difference {money(Math.abs(totals.debit - totals.credit))}</span>}</>
      : `Lines in other currencies are converted to ${currencyName(ledgerCurrency)} at the approved rate when you send the entry.`}</p>
    {errors?.message ?? errors?.root?.message ? <p role="alert" className="text-sm text-destructive">{errors?.message ?? errors?.root?.message}</p> : null}
  </section>;
}
