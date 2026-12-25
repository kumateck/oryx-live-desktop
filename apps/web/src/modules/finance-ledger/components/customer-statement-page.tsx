import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Download, Printer } from "lucide-react";
import { useForm } from "react-hook-form";
import { useSearchParams } from "react-router";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { PrintFacts, PrintTable } from "@/shared/print/print-sheet";
import { useCustomerStatementQuery, useLazyExportCustomerStatementQuery } from "../api/credit-api";
import { usePartyLoader } from "../hooks/use-party-loader";
import { useRead } from "../hooks/use-read";
import { customerStatementSchema, daysAgo, type CustomerStatement, type StatementPart } from "../lib/credit";
import { customerStatementBook, partAges, statementPeriod } from "../lib/customer-statement";
import { chosen, currencyName, dateText, ledgerAudit, ledgerDate, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { RowsSkeleton } from "./figures";
import { LedgerFrame, ProblemNote } from "./ledger-frame";

const day = z.date({ message: "Choose the day" }).nullable().refine((value): boolean => value !== null, "Choose the day");
const choiceSchema = z.object({ customer: chosen("Choose the customer"), from: day, to: day }).refine((value) => !value.from || !value.to || value.from <= value.to, { path: ["to"], message: "Choose a day after the first" });
type Choice = z.infer<typeof choiceSchema>;
interface Shown { party: string; name: string; from: string; to: string }
const amount = "text-right tabular-nums";

function PartTable({ part, statement }: { part: StatementPart; statement: CustomerStatement }) {
  const money = (value: number) => statementAmount(value, part.currency.symbol);
  return <section aria-label={currencyName(part.currency)} className="space-y-2"><h3 className="font-medium">{currencyName(part.currency)}</h3>
    <div className="overflow-hidden rounded-lg border bg-card"><Table className="table-fixed"><TableHeader><TableRow><TableHead className="w-28">Date</TableHead><TableHead>Document</TableHead><TableHead className="w-28">Due</TableHead><TableHead className="w-36 text-right">Charged</TableHead><TableHead className="w-36 text-right">Paid</TableHead><TableHead className="w-36 text-right">Balance</TableHead></TableRow></TableHeader>
      <TableBody><TableRow className="font-medium"><TableCell>{ledgerDate(statement.from)}</TableCell><TableCell colSpan={4}>Opening balance</TableCell><TableCell className={amount}>{money(part.opening)}</TableCell></TableRow>
        {part.lines.map((line, index) => <TableRow key={index}><TableCell>{ledgerDate(line.date)}</TableCell><TableCell className="whitespace-normal break-words">{line.document ?? "–"}{line.description && line.description !== line.document ? <div className="text-xs text-muted-foreground">{line.description}</div> : null}</TableCell><TableCell>{line.dueDate ? ledgerDate(line.dueDate) : ""}</TableCell><TableCell className={amount}>{line.charged ? money(line.charged) : ""}</TableCell><TableCell className={amount}>{line.paid ? money(line.paid) : ""}</TableCell><TableCell className={amount}>{money(line.balance)}</TableCell></TableRow>)}
        <TableRow className="font-medium"><TableCell>{ledgerDate(statement.to)}</TableCell><TableCell colSpan={2}>Closing balance</TableCell><TableCell className={amount}>{money(part.charged)}</TableCell><TableCell className={amount}>{money(part.paid)}</TableCell><TableCell className={amount}>{money(part.closing)}</TableCell></TableRow></TableBody></Table></div>
    <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">{partAges(part).filter(([, value]) => value !== 0).map(([label, value]) => <div key={label} className="flex gap-2"><dt className="text-muted-foreground">{label}</dt><dd className="tabular-nums">{money(value)}</dd></div>)}</dl></section>;
}

/** The statement as the customer gets it, under the name of the company whose books these are. */
function StatementPrint({ statement, onClose }: { statement: CustomerStatement; onClose: () => void }) {
  return <PrintPreviewDialog title={`Statement · ${statement.customer}`} note="Printing sends nothing. Choose Save as PDF in the print window to keep a copy." onClose={onClose}>
    <header className="print-header"><div className="print-company"><div><strong>{statement.company}</strong></div></div><div className="print-title"><h1>Customer statement</h1><p>{statementPeriod(statement)}</p></div></header>
    <PrintFacts facts={[{ label: "Customer", value: statement.customer }]} />
    {statement.parts.map((part) => { const money = (value: number) => statementAmount(value, part.currency.symbol); const lines = [{ date: statement.from, document: "Opening balance", dueDate: null, charged: 0, paid: 0, balance: part.opening }, ...part.lines];
      return <section key={part.currency.id}><PrintTable caption={currencyName(part.currency)} rows={lines} rowKey={(_, index) => String(index)} empty="No movements." columns={[{ id: "date", header: "Date", cell: (line) => ledgerDate(line.date) }, { id: "document", header: "Document", cell: (line) => line.document ?? "–" }, { id: "due", header: "Due", cell: (line) => line.dueDate ? ledgerDate(line.dueDate) : "" },
        { id: "charged", header: "Charged", align: "right", cell: (line) => line.charged ? money(line.charged) : "" }, { id: "paid", header: "Paid", align: "right", cell: (line) => line.paid ? money(line.paid) : "" }, { id: "balance", header: "Balance", align: "right", cell: (line) => money(line.balance) }]}
        footer={<tr><td colSpan={5}>Closing balance</td><td style={{ textAlign: "right" }}>{money(part.closing)}</td></tr>} />
        <PrintFacts facts={partAges(part).filter(([, value]) => value !== 0).map(([label, value]) => ({ label, value: money(value) }))} /></section>; })}
  </PrintPreviewDialog>;
}

function Statement({ company, shown }: { company: LedgerCompany; shown: Shown }) {
  const actor = useCurrentUser()?.name ?? null; const permission = usePermissionAction(ledgerKeys.exportCustomerStatement); const [take, taking] = useLazyExportCustomerStatementQuery(); const [message, setMessage] = useState(""); const [printing, setPrinting] = useState<CustomerStatement | null>(null);
  const ask = { ...ledgerAudit.collections, companyId: company.id, partyId: shown.party, from: shown.from, to: shown.to };
  const query = useCustomerStatementQuery(ask, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, customerStatementSchema, "The statement could not be read.");
  /** The server records who takes a statement out of ORYX, so printing and Excel both ask it. */
  const out = async (print: boolean) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage(""); const answer = await take(ask); if (answer.error) { setMessage(apiErrorMessage(answer.error)); return; }
    const parsed = customerStatementSchema.safeParse(answer.data); if (!parsed.success) { setMessage("The statement could not be read."); return; }
    if (print) { setPrinting(parsed.data); return; }
    try { const { exportReportWorkbook } = await import("@/shared/reports/export-workbook"); await exportReportWorkbook(customerStatementBook(parsed.data, new Date().toISOString()), actor); } catch { setMessage("The spreadsheet could not be created. Try again."); }
  };
  if (problem) return <ProblemNote message={problem} onRetry={() => void query.refetch()} />;
  if (!data) return <RowsSkeleton label="Loading the statement" />;
  return <><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="min-w-0 break-words text-lg font-semibold">{data.customer}</h2>
    <PermissionGuard require={ledgerKeys.exportCustomerStatement}><div className="flex gap-2"><Button size="sm" variant="outline" disabled={taking.isFetching || !data.parts.length} onClick={() => void out(false)}>{taking.isFetching ? <Spinner /> : <Download />}Excel</Button><Button size="sm" disabled={taking.isFetching || !data.parts.length} onClick={() => void out(true)}><Printer />Print</Button></div></PermissionGuard></div>
    {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
    {data.parts.length ? data.parts.map((part) => <PartTable key={part.currency.id} part={part} statement={data} />) : <p className="text-sm text-muted-foreground">Nothing was charged or paid in these dates, and nothing is owed.</p>}
    {printing ? <StatementPrint statement={printing} onClose={() => setPrinting(null)} /> : null}</>;
}

function Chooser({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams(); const load = usePartyLoader(company); const party = params.get("party"); const name = params.get("name") ?? "Customer"; const from = params.get("from") ?? dateText(daysAgo(90)); const to = params.get("to") ?? dateText(new Date());
  const form = useForm<Choice>({ resolver: zodResolver(choiceSchema), defaultValues: { customer: party ? { value: party, label: name } : null, from: localDay(from), to: localDay(to) } });
  const fields = useMemo<WizardField<Choice>[]>(() => [{ type: InputTypes.SELECT, name: "customer", label: "Customer", mode: "single", source: "async", loadOptions: load, required: true }, { type: InputTypes.DATE, name: "from", label: "From", required: true }, { type: InputTypes.DATE, name: "to", label: "To", required: true }], [load]);
  const show = form.handleSubmit((values) => { if (values.customer && values.from && values.to) setParams({ company: company.id, party: values.customer.value, name: values.customer.label, from: dateText(values.from), to: dateText(values.to) }); });
  return <><form noValidate aria-label="Which statement" onSubmit={(event) => void show(event)} className="flex flex-wrap items-end gap-3 rounded-lg border bg-card p-4"><div className="min-w-0 flex-1"><FormWizard form={form} fields={fields} className="md:grid-cols-3" /></div><Button type="submit">Show</Button></form>
    {party ? <Statement key={`${party}|${from}|${to}`} company={company} shown={{ party, name, from, to }} /> : <p className="text-sm text-muted-foreground">Choose a customer and the dates.</p>}</>;
}

/** What one customer was charged and paid, in each currency, ready to print or save. */
export function CustomerStatementPage() {
  return <LedgerFrame title="Customer statements" description="What a customer was charged and paid between two days, in each currency. ORYX sends nothing: print it or save it, and send it yourself.">{(company) => <Chooser key={company.id} company={company} />}</LedgerFrame>;
}
