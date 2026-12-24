import { useState } from "react";
import { Plus, ThumbsDown, ThumbsUp, Trash2 } from "lucide-react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmActionDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useApproveTaxYearMutation, useAssetTaxBookQuery, usePrepareTaxYearMutation, useRejectTaxYearMutation, useRemoveTaxOpeningMutation } from "../api/ledger-api";
import { useRead } from "../hooks/use-read";
import { percentText, taxBookSchema, taxItemKindLabel, type TaxBook, type TaxItem, type TaxYear } from "../lib/assets";
import { currencyName, decision, ledgerAudit, ledgerDate, ledgerKeys, rateStatusLabel, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { RowsSkeleton } from "./figures";
import { LedgerFrame, ProblemNote, StatusBadge } from "./ledger-frame";
import { RequestDecision } from "./request-decision";
import { TaxOpeningDialog } from "./tax-opening-dialog";

type Open = { step: "opening" | "prepare" } | { step: "remove"; item: TaxItem } | { step: "approve" | "reject"; year: TaxYear };
const right = "px-1.5 text-right tabular-nums";

function Pools({ book }: { book: TaxBook }) {
  const amounts = (row: { opening: number; added: number; sold: number; allowance: number; income: number; closing: number }) => [row.opening, row.added, row.sold, row.allowance, row.income, row.closing].map((amount, index) => <TableCell key={index} className={right}>{statementAmount(amount, null)}</TableCell>);
  const total = book.lines.reduce((sum, row) => ({ opening: sum.opening + row.opening, added: sum.added + row.added, sold: sum.sold + row.sold }), { opening: 0, added: 0, sold: 0 });
  return <div className="rounded-lg border bg-card"><Table aria-label="Capital allowances" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[24%]">Class</TableHead><TableHead className="w-[7%] text-right">Rate</TableHead>{["At the start", "Added", "Sold", "Allowance", "Income for tax", "At the end"].map((name) => <TableHead key={name} className="px-1.5 text-right whitespace-normal">{name}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{book.lines.map((row) => <TableRow key={`${row.taxClass}:${row.itemId ?? ""}`}><TableCell className="whitespace-normal break-words">{row.name}{row.item ? <div className="text-xs text-muted-foreground">{row.item}</div> : null}</TableCell><TableCell className={right}>{percentText(row.rate)}</TableCell>{amounts(row)}</TableRow>)}</TableBody>
    <TableFooter><TableRow><TableCell colSpan={2}>Total</TableCell>{amounts({ ...total, allowance: book.allowance, income: book.income, closing: book.closing })}</TableRow></TableFooter></Table></div>;
}

function Items({ book, onRemove }: { book: TaxBook; onRemove: (item: TaxItem) => void }) {
  const name = (key: string) => book.classes.find((item) => item.key === key)?.name ?? key;
  return <section aria-label="What came in this year" className="rounded-lg border bg-card"><h2 className="px-4 py-2 font-medium">Costs, sales and balances of the year</h2><Table aria-label="Costs, sales and balances" className="table-fixed"><TableHeader><TableRow><TableHead className="w-28">Date</TableHead><TableHead className="w-36">Kind</TableHead><TableHead>What</TableHead><TableHead className="w-[26%]">Class</TableHead><TableHead className="w-36 text-right">Amount</TableHead><TableHead className="w-12"><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
    <TableBody>{book.items.map((item) => <TableRow key={item.id}><TableCell>{ledgerDate(item.date)}</TableCell><TableCell>{taxItemKindLabel(item.kind)}</TableCell><TableCell className="whitespace-normal break-words">{item.description}</TableCell><TableCell className="whitespace-normal break-words">{name(item.taxClass)}</TableCell><TableCell className={right}>{statementAmount(item.amount, null)}{item.allowedBefore ? <div className="text-xs text-muted-foreground">{statementAmount(item.allowedBefore, null)} allowed before</div> : null}</TableCell>
      <TableCell>{item.kind === 0 ? <TableMenu label={`Actions for ${item.description ?? "the balance"}`} items={[{ id: "remove", label: "Take out", icon: Trash2, destructive: true, require: ledgerKeys.removeTaxOpening, onSelect: () => onRemove(item) }]} /> : null}</TableCell></TableRow>)}</TableBody></Table></section>;
}

function Step({ company, book, open, onClose }: { company: LedgerCompany; book: TaxBook; open: Open; onClose: () => void }) {
  const [remove] = useRemoveTaxOpeningMutation(); const [prepare] = usePrepareTaxYearMutation(); const [approve] = useApproveTaxYearMutation(); const [reject] = useRejectTaxYearMutation(); const base = { ...ledgerAudit.taxBook, companyId: company.id };
  if (open.step === "opening") return <TaxOpeningDialog company={company} book={book} onClose={onClose} />;
  if (open.step === "remove") return <ConfirmActionDialog title="Take out this balance?" description={`${open.item.description ?? "The balance"} leaves the tax book. The ledger does not change.`} confirmLabel="Take out" busyLabel="Taking out…" require={ledgerKeys.removeTaxOpening} onClose={onClose} onConfirm={async () => { const result = await remove({ ...base, id: open.item.id }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Balance taken out"); return null; }} />;
  if (open.step === "prepare") return <ConfirmActionDialog title={`Send ${book.year} for approval?`} description={`Allowances of ${statementAmount(book.allowance, book.currency?.symbol ?? null)}. Once approved, the year never changes and the next one starts from it.`} confirmLabel="Send for approval" busyLabel="Sending…" destructive={false} require={ledgerKeys.prepareTaxYear} onClose={onClose} onConfirm={async () => { const result = await prepare({ ...base, year: book.year }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Year sent for approval"); return null; }} />;
  if (!("year" in open)) return null;
  const { year } = open;
  return <RequestDecision title={`tax book of ${year.year}`} detail={`Allowances of ${statementAmount(year.allowance, book.currency?.symbol ?? null)}. The year never changes afterwards.`} posts={false} approving={open.step === "approve"} approveKey={ledgerKeys.approveTaxYear} rejectKey={ledgerKeys.rejectTaxYear} approve={() => approve({ ...base, id: year.id })} reject={(reason) => reject({ ...base, id: year.id, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } })} onClose={onClose} />;
}

function Book({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser(); const [params, setParams] = useSearchParams(); const [open, setOpen] = useState<Open | null>(null); const asked = Number(params.get("year")); const chosen = Number.isInteger(asked) && asked > 1999 && asked < 2101 ? asked : undefined;
  const query = useAssetTaxBookQuery({ ...ledgerAudit.taxBook, companyId: company.id, ...(chosen ? { year: chosen } : {}) }, { refetchOnMountOrArgChange: true });
  const { data: book, problem } = useRead(query, taxBookSchema, "The tax book could not be read.");
  if (problem) return <ProblemNote message={problem} onRetry={() => void query.refetch()} />;
  if (!book) return <RowsSkeleton label="Loading the tax book" />;
  if (book.missing) return <p role="status" className="text-sm text-muted-foreground">{book.missing}</p>;
  const years = [...new Set([...company.periods.map((item) => item.year), ...book.years.map((item) => item.year), book.year])].sort((left, other) => left - other); const now = book.years.find((item) => item.year === book.year && item.status !== decision.rejected);
  return <div className="min-h-0 flex-1 space-y-4 overflow-y-auto">
    <div className="flex flex-wrap items-end justify-between gap-3"><div className="flex items-end gap-3"><div className="w-32 space-y-1 text-sm"><span aria-hidden="true">Tax year</span><Select value={String(book.year)} onValueChange={(year) => setParams({ company: company.id, year }, { replace: true })}><SelectTrigger aria-label="Tax year" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{years.map((year) => <SelectItem key={year} value={String(year)}>{year}</SelectItem>)}</SelectContent></Select></div>
      {book.from && book.to ? <p className="pb-2 text-sm text-muted-foreground">{ledgerDate(book.from)} to {ledgerDate(book.to)}{book.currency ? `, in ${currencyName(book.currency)}` : ""}</p> : null}</div>
      <div className="flex flex-wrap items-center gap-2">{now ? <StatusBadge status={now.status} label={rateStatusLabel(now.status)} /> : null}<PermissionGuard require={ledgerKeys.addTaxOpening}><Button size="sm" variant="outline" onClick={() => setOpen({ step: "opening" })}><Plus />Balance from before</Button></PermissionGuard>
        {!now ? <PermissionGuard require={ledgerKeys.prepareTaxYear}><Button size="sm" disabled={book.problems.length > 0} onClick={() => setOpen({ step: "prepare" })}>Send year for approval</Button></PermissionGuard> : null}
        {now?.status === decision.waiting && now.createdById !== me?.id ? <PermissionGuard require={ledgerKeys.approveTaxYear}><Button size="sm" onClick={() => setOpen({ step: "approve", year: now })}><ThumbsUp />Approve</Button></PermissionGuard> : null}
        {now?.status === decision.waiting ? <PermissionGuard require={ledgerKeys.rejectTaxYear}><Button size="sm" variant="outline" className="text-destructive" onClick={() => setOpen({ step: "reject", year: now })}><ThumbsDown />Reject</Button></PermissionGuard> : null}</div></div>
    {book.reviewedBy ? null : <p role="status" className="rounded-md bg-muted p-2 text-sm">No tax adviser has checked these classes and rates yet ({book.rules}). Have them checked before they are used in a tax return.</p>}
    {now ? null : book.problems.map((text) => <p key={text} className="text-sm text-muted-foreground">{text}</p>)}
    {book.lines.length ? <Pools book={book} /> : null}{book.items.length ? <Items book={book} onRemove={(item) => setOpen({ step: "remove", item })} /> : null}
    {book.notes.length ? <ul className="list-disc space-y-1 pl-5 text-xs text-muted-foreground">{book.notes.map((note) => <li key={note}>{note}</li>)}</ul> : null}
    {open ? <Step company={company} book={book} open={open} onClose={() => setOpen(null)} /> : null}</div>;
}

/** The second book of the same assets, by the classes and rates of the tax law. */
export function AssetTaxPage() {
  return <LedgerFrame title="Asset tax book" description="What the tax law allows for the same assets each year. It posts nothing.">{(company) => <Book key={company.id} company={company} />}</LedgerFrame>;
}
