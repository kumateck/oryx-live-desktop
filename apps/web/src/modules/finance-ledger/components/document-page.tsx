import { useMemo, useState } from "react";
import { Banknote, Pencil, Send, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AttachmentOpener } from "@/shared/attachments/attachment-opener";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { useAccess } from "@/shared/auth/use-access";
import { formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useExpenseDocument } from "../hooks/use-expense-documents";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { useReceiptFile } from "../hooks/use-receipt-file";
import { editClaimAccess, entriesAccess } from "../lib/access";
import { documentPath, editClaimPath, expenseBooks, projectPath, type ExpenseBook } from "../lib/expense-books";
import { documentNote, documentSteps, expenseKind, expenseStatus, kindInfo, moneyText, totalsText, type ExpenseDetail, type ExpenseLine, type Receipt } from "../lib/expenses";
import { dateText, entryPath, ledgerDate, ledgerKeys, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { DocumentStepDialog, WarningList, type OpenStep } from "./document-steps";
import { ExpenseStatusBadge } from "./documents-table";
import { PreviewBadge, ProblemNote } from "./ledger-frame";

function ReceiptLink({ company, receipt }: { company: LedgerCompany; receipt: Receipt }) {
  const { has } = useAccess(); const file = useReceiptFile(company);
  return has(ledgerKeys.viewReceipt) ? <AttachmentOpener file={file(receipt)} /> : <span>{receipt.name}</span>;
}

/** The trip of an allowance, or the months a cost is spread over. */
const lineNote = (line: ExpenseLine) => [line.allowance ? `${line.allowance}, ${line.days ?? 0} ${line.days === 1 ? "day" : "days"} to ${ledgerDate(line.toDate ?? line.date)}${line.allowanceIsTaxed ? ", taxed through payroll" : ""}` : null,
  line.spreadMonths && line.spreadFrom ? `Spread over ${line.spreadMonths} months from ${ledgerDate(line.spreadFrom)}` : null, [line.merchant, line.receiptNumber].filter(Boolean).join(" · ") || null, line.project, line.costCentre ? `Cost centre ${line.costCentre}` : null].filter((item) => item !== null);

function CostLines({ company, document }: { company: LedgerCompany; document: ExpenseDetail }) {
  return <div className="rounded-lg border bg-card"><Table aria-label="Costs" className="table-fixed">
    <TableHeader><TableRow><TableHead className="w-12">Line</TableHead><TableHead className="w-28">Date</TableHead><TableHead>What it was</TableHead><TableHead className="w-[22%]">Type and account</TableHead><TableHead className="w-[20%]">Receipt</TableHead><TableHead className="w-32 text-right">Amount</TableHead></TableRow></TableHeader>
    <TableBody>{document.lines.map((line) => <TableRow key={line.order}>
      <TableCell className="align-top">{line.order}</TableCell><TableCell className="align-top">{ledgerDate(line.date)}</TableCell>
      <TableCell className="align-top whitespace-normal break-words"><div>{line.description}</div>{lineNote(line).map((note) => <div key={note} className="text-xs text-muted-foreground">{note}</div>)}</TableCell>
      <TableCell className="align-top whitespace-normal break-words"><div>{line.category}</div>{line.account ? <div className="text-xs text-muted-foreground">{line.account}</div> : null}</TableCell>
      <TableCell className="align-top whitespace-normal break-words">{line.receipt ? <ReceiptLink company={company} receipt={line.receipt} /> : <span className="text-muted-foreground">{line.allowance ? "Not needed" : line.noReceiptReason ? `None: ${line.noReceiptReason}` : "None"}</span>}</TableCell>
      <TableCell className="align-top text-right tabular-nums">{moneyText(line.amount, line.currency)}</TableCell></TableRow>)}</TableBody>
  </Table></div>;
}

function Facts({ company, document, book }: { company: LedgerCompany; document: ExpenseDetail; book: ExpenseBook }) {
  const { allows } = useAccess(); const currency = document.totals[0]?.currency ?? document.ledgerCurrency; const count = document.kind === expenseKind.count;
  const advance = document.advanceId && document.advance ? { id: document.advanceId, name: document.advance } : null; const advances = book === "my-expenses" ? book : "staff-advances";
  const rows: [string, React.ReactNode][] = [
    [document.kind === expenseKind.bill ? "Supplier" : "For", document.who], ["Date", ledgerDate(document.date)], [count ? "Counted" : "Amount", totalsText(document)],
    ["Should hold", count && document.expected !== null ? moneyText(document.expected, currency) : null], ["Difference", count && document.expected !== null ? moneyText(Number(((document.totals[0]?.amount ?? 0) - document.expected).toFixed(2)), currency) : null],
    ["Still open", document.kind === expenseKind.advance && document.open !== null ? moneyText(document.open, currency) : null], ["Bill number", document.document], ["Service memo", document.serviceMemo],
    [document.kind === expenseKind.advance ? "Account for it by" : "Due", document.dueDate ? ledgerDate(document.dueDate) : null], ["Paid out", document.paidOn ? `${ledgerDate(document.paidOn)} by ${document.paidBy ?? "–"}` : null], ["Petty cash box", document.box],
    ["From advance", advance ? allows(expenseBooks[advances].access) ? <Link className="underline" to={documentPath(advances, advance.id, company.id)}>{advance.name}</Link> : advance.name : null],
    ["Project", document.projectId && document.project ? allows(expenseBooks["project-decisions"].access) ? <Link className="underline" to={projectPath(document.projectId, company.id)}>{document.project}</Link> : document.project : null], ["Account", document.account],
    [document.kind === expenseKind.bill ? "Copy of the bill" : "File", document.receipt ? <ReceiptLink company={company} receipt={document.receipt} /> : null],
  ];
  return <dl className="grid gap-3 rounded-lg border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">{rows.filter(([, value]) => value !== null).map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="text-sm break-words">{value}</dd></div>)}</dl>;
}

function DocumentDetail({ company, book, id }: { company: LedgerCompany; book: ExpenseBook; id: string }) {
  const me = useCurrentUser(); const { allows } = useAccess(); const [step, setStep] = useState<OpenStep | null>(null);
  const { document, loading, problem, retry } = useExpenseDocument(company, book, id); const info = expenseBooks[book];
  const steps = useMemo(() => document ? documentSteps(document, me?.id) : null, [document, me?.id]);
  const crumbs = [{ label: info.label, to: ledgerPath(info.list, company.id) }];
  if (loading) return <DetailPageSkeleton label="Loading document" />;
  if (!document || !steps) return <article className="space-y-4"><PageHeader title="Document" crumbs={crumbs} /><ProblemNote message={problem ?? "The document could not be read."} onRetry={retry} /></article>;
  const kind = kindInfo(document.kind); const title = `${kind.label} ${document.number}`; const note = documentNote(document, dateText(new Date())); const waiting = document.status === expenseStatus.submitted;
  return <article className="min-w-0 space-y-4">
    <PageHeader title={title} crumbs={[...crumbs, { label: document.number }]} actions={<>
      {steps.has("submit") ? <PermissionGuard require={ledgerKeys.submitClaim}><Button size="sm" onClick={() => setStep("submit")}><Send />Send for approval</Button></PermissionGuard> : null}
      {steps.has("edit") ? <PermissionGuard require={editClaimAccess}><Button size="sm" variant="outline" asChild><Link to={editClaimPath(document.id, company.id)}><Pencil />Edit</Link></Button></PermissionGuard> : null}
      {steps.has("approve") ? <PermissionGuard require={kind.approve}><Button size="sm" onClick={() => setStep("approve")}><ThumbsUp />Approve</Button></PermissionGuard> : null}
      {steps.has("reject") ? <PermissionGuard require={kind.reject}><Button size="sm" variant="outline" className="text-destructive" onClick={() => setStep("reject")}><ThumbsDown />Reject</Button></PermissionGuard> : null}
      {steps.has("pay") ? <PermissionGuard require={ledgerKeys.payAdvance}><Button size="sm" onClick={() => setStep("pay")}><Banknote />Record payment</Button></PermissionGuard> : null}
      {steps.has("return") ? <PermissionGuard require={ledgerKeys.createReturn}><Button size="sm" variant="outline" onClick={() => setStep("return")}><Banknote />Money given back</Button></PermissionGuard> : null}
      {steps.has("withdraw") ? <PermissionGuard require={ledgerKeys.withdrawExpense}><Button size="sm" variant="outline" onClick={() => setStep("withdraw")}><Undo2 />Take back</Button></PermissionGuard> : null}</>} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><ExpenseStatusBadge status={document.status} /><PreviewBadge /><span className="text-muted-foreground">{company.legalName}{note ? ` · ${note}` : ""}</span></div>
    <p className="break-words">{document.title}</p>
    <Facts company={company} document={document} book={book} />
    {document.warnings.length ? <section aria-label="Warnings" className="space-y-1 rounded-lg border border-amber-500/50 bg-amber-500/10 p-3"><h2 className="text-sm font-medium">The approver will see this</h2><WarningList warnings={document.warnings} /></section> : null}
    {document.lines.length ? <CostLines company={company} document={document} /> : null}
    <div className="space-y-1 text-sm text-muted-foreground">
      <p>Prepared by {document.createdBy ?? "–"} on {formatDateTime(document.createdAt)}</p>
      {document.decidedBy && document.decidedAt ? <p>{document.status === expenseStatus.rejected ? "Rejected" : "Approved"} by {document.decidedBy} on {formatDateTime(document.decidedAt)}{document.decisionReason ? `: ${document.decisionReason}` : ""}</p> : null}
      {document.acceptedWarnings.length ? <div><p>Approved in spite of:</p><ul className="list-disc pl-5">{document.acceptedWarnings.map((item) => <li key={item} className="break-words">{item}</li>)}</ul></div> : null}
      {waiting && document.isOwnWork ? <p>You made this, it is your own money, or you keep the box, so another person must approve it.</p> : null}
      {document.waitReason ? <p role="status" className="text-foreground">Not in the books yet. {document.waitReason}</p> : null}
      {document.entry ? <p>In the books as {allows(entriesAccess) ? <Link className="underline" to={entryPath(document.entry.id, company.id)}>entry {document.entry.number}</Link> : `entry ${document.entry.number ?? ""}`}.</p> : null}</div>
    {step ? <DocumentStepDialog step={step} company={company} document={document} onClose={() => setStep(null)} /> : null}
  </article>;
}

/** One document of any kind: what it is about, its costs and receipts, what the approver must look at, and the steps this person may take. */
export function DocumentPage({ book }: { book: ExpenseBook }) {
  const { id = "" } = useParams(); const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading document" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  if (!state.company) return <ProblemNote message="This company was not found, or you have no access to it." />;
  return <DocumentDetail key={`${book}|${id}`} company={state.company} book={book} id={id} />;
}
