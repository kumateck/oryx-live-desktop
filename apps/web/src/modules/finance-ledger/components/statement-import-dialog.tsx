import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useImportStatementMutation, usePreviewStatementMutation } from "../api/bank-api";
import { columnChoices, dateFormats, importFormSchema, lineName, statementFormat, statementPreviewSchema, type BankAccount, type ImportFormValues, type StatementPreview } from "../lib/bank";
import { dateText, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";

const isCsv = 0;

function PreviewTable({ preview, symbol }: { preview: StatementPreview; symbol: string | null }) {
  return <div className="space-y-2 text-sm"><p role="status">{preview.problem ? <span className="text-destructive">{preview.problem}</span> : <>{statementFormat(preview.format)}{preview.fromDate && preview.toDate ? `, ${ledgerDate(preview.fromDate)} to ${ledgerDate(preview.toDate)}` : ""}: <strong>{preview.newLines} new {preview.newLines === 1 ? "line" : "lines"}</strong>{preview.knownLines ? `, ${preview.knownLines} already here` : ""}. Balance {statementAmount(preview.opening, symbol)} before and {statementAmount(preview.closing, symbol)} after.</>}</p>
    {preview.lines.length ? <div className="max-h-56 overflow-y-auto rounded-md border"><Table aria-label="First lines of the file" className="table-fixed"><TableHeader><TableRow><TableHead className="w-28">Date</TableHead><TableHead>The bank shows</TableHead><TableHead className="w-36 text-right">Amount</TableHead></TableRow></TableHeader>
      <TableBody>{preview.lines.map((line, index) => <TableRow key={`${line.date}-${index}`}><TableCell>{ledgerDate(line.date)}</TableCell><TableCell className="whitespace-normal break-words">{lineName(line)}</TableCell><TableCell className="text-right tabular-nums">{statementAmount(line.amount, symbol)}</TableCell></TableRow>)}</TableBody></Table></div> : null}</div>;
}

/** Reads a statement the person downloaded from the bank. ORYX shows what it understood first; nothing is saved until that is accepted. */
export function StatementImportDialog({ company, account, onClose }: { company: LedgerCompany; account: BankAccount; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.importStatement); const [preview, previewing] = usePreviewStatementMutation(); const [bringIn, bringing] = useImportStatementMutation();
  const [message, setMessage] = useState(""); const [seen, setSeen] = useState<{ preview: StatementPreview; sent: string } | null>(null);
  const form = useForm<ImportFormValues>({ resolver: zodResolver(importFormSchema), defaultValues: { file: null, date: null, description: null, reference: null, amount: null, moneyIn: null, moneyOut: null, balance: null, dateFormat: null, decimalComma: false, opening: null, closing: null, coversTo: null } });
  const values = form.watch(); const read = seen?.preview; const csv = read?.format === isCsv && read.headings.length > 0;
  const headings = (read?.headings ?? []).map((heading, index) => ({ value: String(index + 1), label: heading || `Column ${index + 1}` }));
  const request = async (from: ImportFormValues) => { const number = (choice: { value: string } | null) => choice ? Number(choice.value) : null; return from.file ? { fileName: from.file.name.slice(-200), fileContent: await from.file.text(), opening: from.opening, closing: from.closing, coversTo: from.coversTo ? dateText(from.coversTo) : null, ...(csv && from.date ? { columns: { date: Number(from.date.value), description: number(from.description), reference: number(from.reference), amount: number(from.amount), moneyIn: number(from.moneyIn), moneyOut: number(from.moneyOut), balance: number(from.balance), dateFormat: from.dateFormat?.value ?? null, decimalComma: from.decimalComma } } : {}) } : null; };
  // What was shown and what is sent must be the same file read in the same way.
  const choiceNow = JSON.stringify([values.file?.name, values.file?.size, values.file?.lastModified, ...columnChoices.map(([name]) => values[name]?.value ?? null), values.dateFormat?.value, values.decimalComma, values.opening, values.closing, values.coversTo?.getTime()]);
  const ready = seen !== null && seen.preview.problem === null && seen.sent === choiceNow;
  const fields: WizardField<ImportFormValues>[] = [
    { type: InputTypes.UPLOAD, name: "file", label: "Statement from the bank", mode: "single", accept: ".csv,.txt,.sta,.mt940,.940,.xml", required: true, className: "md:col-span-3", description: "CSV, MT940 or CAMT.053. A spreadsheet must be saved as CSV first." },
    ...(csv ? [...columnChoices.map(([name, label]) => ({ type: InputTypes.SELECT, name, label, mode: "single", source: "sync", options: headings, placeholder: "Not in the file" } as const)),
      { type: InputTypes.SELECT, name: "dateFormat", label: "Dates are written", mode: "single", source: "sync", options: dateFormats, placeholder: "ORYX decides if it can" } as const, { type: InputTypes.CHECKBOX, name: "decimalComma", label: "Decimals after a comma, 1.234,50" } as const,
      { type: InputTypes.NUMBER, name: "opening", label: "Balance before the first line", description: "Only without a balance column." } as const, { type: InputTypes.NUMBER, name: "closing", label: "Balance after the last line" } as const, { type: InputTypes.DATE, name: "coversTo", label: "Covers up to", maxDate: new Date(), description: "When later than the last line." } as const] : []),
  ];
  const submit = form.handleSubmit(async (entered) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const body = await request(entered); if (!body) return;
    setMessage(""); const base = { ...ledgerAudit.bank, companyId: company.id, id: account.id, domainEntitiesFinanceLedgerImportFinanceBankStatementRequest: body };
    if (ready) { const result = await bringIn(base); if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; } toast.success("Statement imported"); onClose(); return; }
    const result = await preview(base); if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    const answer = statementPreviewSchema.safeParse(result.data); if (!answer.success) { setMessage("The answer could not be read. Try again."); return; }
    // The first look tells which columns ORYX recognised; the person corrects them from there.
    const known = answer.data.columns; const names = answer.data.headings; let sent = choiceNow;
    if (!("columns" in body) && known) {
      const filled = { ...entered, dateFormat: dateFormats.find((item) => item.value === known.dateFormat) ?? null, decimalComma: known.decimalComma };
      for (const [name] of columnChoices) { const at = known[name]; filled[name] = at ? { value: String(at), label: names[at - 1] || `Column ${at}` } : null; }
      form.reset(filled); sent = JSON.stringify([entered.file?.name, entered.file?.size, entered.file?.lastModified, ...columnChoices.map(([name]) => filled[name]?.value ?? null), filled.dateFormat?.value, filled.decimalComma, filled.opening, filled.closing, filled.coversTo?.getTime()]);
    }
    setSeen({ preview: answer.data, sent });
  });
  return <FormDialog wide allowed={permission.allowed} title={`Import a statement of ${account.name}`} description="Download the statement from your bank and choose it here. ORYX first shows what it reads." form={form} fields={fields} columns="md:grid-cols-3" submitLabel={ready ? `Import ${seen.preview.newLines} new ${seen.preview.newLines === 1 ? "line" : "lines"}` : "Read the file"} busy={previewing.isLoading || bringing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={read ? <PreviewTable preview={read} symbol={account.currency.symbol} /> : null} />;
}
