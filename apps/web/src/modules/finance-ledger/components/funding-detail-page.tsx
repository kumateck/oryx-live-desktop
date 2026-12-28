import { useMemo, useState } from "react";
import { Banknote, FileInput, FilePen, Landmark, LockKeyhole, Percent, ThumbsDown, ThumbsUp } from "lucide-react";
import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { DropdownButton } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { Tabs, useTabParam } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageHeader } from "@/shared/navigation/page-header";
import { formatMoney } from "@/shared/procurement/price";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useFunding } from "../hooks/use-funding";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { fundingPaymentsAccess } from "../lib/access";
import { depositHeld, fundingSchema, fundingStatus, nextSteps, percent, registers, waitingPayments, type Funding, type Register } from "../lib/funding";
import type { BankStep } from "../lib/funding-forms";
import { ledgerDate, ledgerKeys as k, ledgerPath, needsAnother, type LedgerCompany } from "../lib/ledger";
import { BankStepDialog } from "./bank-step-dialog";
import { FundingStatusBadge } from "./funding-parts";
import { AnswerPapersDialog, BankProgressDialog, CloseFundingDialog, DecideFundingDialog, InterestDialog, ReceivePapersDialog, TermsDialog } from "./funding-step-dialogs";
import { DetailsTab, HistoryTab, OrdersTab, PapersTab, ScheduleTab, TermsTab, type PapersAction, type TermsAction } from "./funding-tabs";
import { PreviewBadge, ProblemNote } from "./ledger-frame";

type Open = { kind: "approve" | "reject" | "apply" | "issue" | "close" | "terms" | "interest" | "receive" } | { kind: "bank"; step: BankStep } | ({ kind: "papers" } & PapersAction) | ({ kind: "version" } & TermsAction);
type TabId = "schedule" | "papers" | "orders" | "details" | "terms" | "history";
const tabsOf = (register: Register): { id: TabId; label: string }[] => [
  ...(register === registers.loans ? [{ id: "schedule", label: "Repayments" } as const] : []), ...(register === registers.credits ? [{ id: "papers", label: "Papers" } as const, { id: "orders", label: "Purchase orders" } as const] : []),
  { id: "details", label: "Agreement" }, { id: "terms", label: "Versions of the terms" }, { id: "history", label: "What happened" }];

function Actions({ register, funding, onOpen }: { register: Register; funding: Funding; onOpen: (open: Open) => void }) {
  const me = useCurrentUser(); const { keys } = register; const can = nextSteps(funding); const waiting = funding.status === fundingStatus.waiting;
  const bank = (step: BankStep) => () => onOpen({ kind: "bank", step });
  return <>
    {waiting && !needsAnother(funding, me?.id) ? <PermissionGuard require={keys.approve}><Button size="sm" onClick={() => onOpen({ kind: "approve" })}><ThumbsUp />Approve</Button></PermissionGuard> : null}
    {waiting ? <PermissionGuard require={keys.reject}><Button size="sm" variant="outline" className="text-destructive" onClick={() => onOpen({ kind: "reject" })}><ThumbsDown />Reject</Button></PermissionGuard> : null}
    <DropdownButton label="Record" icon={Landmark} variant="default" items={[
      can.apply && keys.bankStep !== null && { id: "apply", label: "Sent to the bank", require: keys.bankStep, onSelect: () => onOpen({ kind: "apply" }) },
      can.issue && keys.bankStep !== null && { id: "issue", label: "Issued by the bank", require: keys.bankStep, onSelect: () => onOpen({ kind: "issue" }) },
      can.draw && { id: "draw", label: "Money drawn", icon: Banknote, require: k.drawLoan, onSelect: bank("draw") }, can.repay && { id: "repay", label: "Repayment", icon: Banknote, require: k.repayLoan, onSelect: bank("repay") },
      can.interest && { id: "interest", label: "Interest up to a day", icon: Percent, require: k.postInterest, onSelect: () => onOpen({ kind: "interest" }) },
      can.receive && { id: "receive", label: "Papers from the bank", icon: FileInput, require: k.receivePapers, onSelect: () => onOpen({ kind: "receive" }) },
      can.call && { id: "call", label: "Called guarantee", require: k.callGuarantee, onSelect: bank("call") }, can.margin && { id: "margin", label: "Deposit paid", require: k.payMargin, onSelect: bank("margin") },
      can.marginReturn && { id: "margin-return", label: "Deposit returned", require: k.returnMargin, onSelect: bank("margin-return") }, can.fee && { id: "fee", label: "Fee of the bank", require: k.bankFee, onSelect: bank("fee") },
    ]} />
    <DropdownButton label="Change" icon={FilePen} items={[can.terms && { id: "terms", label: "Change the terms", icon: FilePen, require: keys.editTerms, onSelect: () => onOpen({ kind: "terms" }) }, can.close && { id: "close", label: "Close", icon: LockKeyhole, require: keys.close, onSelect: () => onOpen({ kind: "close" }) }]} />
  </>;
}

function OpenDialog({ company, register, funding, open, onClose }: { company: LedgerCompany; register: Register; funding: Funding; open: Open; onClose: () => void }) {
  const props = { company, register, funding, onClose }; const bank = { company, funding, register, target: { fundingId: funding.id }, currency: funding.currency, onClose };
  switch (open.kind) {
    case "approve": case "reject": return <DecideFundingDialog {...props} terms={null} approving={open.kind === "approve"} />;
    case "apply": case "issue": return <BankProgressDialog {...props} move={open.kind} />;
    case "close": return <CloseFundingDialog {...props} />;
    case "terms": return <TermsDialog {...props} />;
    case "interest": return <InterestDialog {...props} />;
    case "receive": return <ReceivePapersDialog {...props} />;
    case "bank": return <BankStepDialog {...bank} step={open.step} />;
    case "papers": return open.act === "pay" ? <BankStepDialog {...bank} step="papers" papers={open.papers} target={{ fundingId: funding.id, papersId: open.papers.id }} /> : <AnswerPapersDialog {...props} papers={open.papers} refusing={open.act === "refuse"} />;
    case "version": return open.act === "confirm" ? <BankProgressDialog {...props} move={open.terms} /> : <DecideFundingDialog {...props} terms={open.terms} approving={open.act === "approve"} />;
  }
}

function FundingDetail({ id, company, register }: { id: string; company: LedgerCompany; register: Register }) {
  const me = useCurrentUser(); const [open, setOpen] = useState<Open | null>(null); const tabs = useMemo(() => tabsOf(register), [register]); const [tab, setTab] = useTabParam(tabs, tabs[0]?.id ?? "details");
  const query = useFunding(register, { companyId: company.id, id });
  const parsed = useMemo(() => query.currentData ? fundingSchema.safeParse(query.currentData) : null, [query.currentData]);
  const crumbs = [{ label: register.title, to: ledgerPath(register.path, company.id) }];
  if (query.isLoading || (query.isFetching && !query.currentData)) return <DetailPageSkeleton label={`Loading ${register.one}`} />;
  if (query.error || !parsed?.success) return <article className="space-y-4"><PageHeader title={register.title} crumbs={crumbs} /><ProblemNote message={query.error ? apiErrorMessage(query.error) : "This record could not be read."} onRetry={() => void query.refetch()} /></article>;
  const funding = parsed.data; const now = funding.current; const money = (value: number) => formatMoney(value, funding.currency.symbol); const payments = waitingPayments(funding).length; const changed = funding.orders.some((item) => item.changes.length > 0);
  const props = { company, register, funding };
  return <article className="min-w-0 space-y-4">
    <PageHeader title={funding.number} crumbs={[...crumbs, { label: funding.number }]} actions={<Actions register={register} funding={funding} onOpen={setOpen} />} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><FundingStatusBadge status={funding.status} /><PreviewBadge /><span className="text-muted-foreground">{[funding.purpose, funding.bank].filter(Boolean).join(" · ")}</span></div>
    {funding.status === fundingStatus.waiting && needsAnother(funding, me?.id) ? <p className="text-sm text-muted-foreground">You prepared this, so another person must approve it.</p> : null}
    {funding.decisionReason ? <p className="text-sm">{funding.decidedBy ?? "–"}: {funding.decisionReason}</p> : null}
    {payments ? <p className="rounded-md bg-muted p-2 text-sm">{payments === 1 ? "One bank payment waits" : `${payments} bank payments wait`} for approval and {payments === 1 ? "is" : "are"} not in these figures. <PermissionGuard require={fundingPaymentsAccess}><Link className="underline" to={ledgerPath("funding-payments", company.id)}>Open bank payments</Link></PermissionGuard></p> : null}
    {changed ? <p role="alert" className="rounded-md border border-destructive/40 p-2 text-sm">A purchase order changed after the terms were agreed. See the purchase orders below.</p> : null}
    <KeyFacts><KeyFact label={register === registers.loans ? "Loan" : "Amount"} value={money(now.amount)} note={now.tolerancePercent ? `Up to ${percent(now.tolerancePercent)} more` : `From ${ledgerDate(funding.startDate)}`} /><KeyFact label={register.open} value={money(funding.open)} />
      <KeyFact label={register === registers.loans ? "Last day" : "Expires"} value={ledgerDate(now.endDate)} />
      {register === registers.loans ? <><KeyFact label="Interest a year" value={percent(now.rate)} note={now.referenceRate} /><KeyFact label="Interest in the books" value={funding.interestThrough ? ledgerDate(funding.interestThrough) : "None yet"} note={funding.interestThrough ? "Up to and with this day" : undefined} /></>
        : <><KeyFact label="Deposit at the bank" value={money(depositHeld(funding))} note={funding.marginPercent ? `${percent(funding.marginPercent)} agreed` : "None agreed"} /><KeyFact label="Issued" value={funding.issuedOn ? ledgerDate(funding.issuedOn) : "Not yet"} /></>}</KeyFacts>
    <Tabs label={register.title} tabs={tabs} active={tab} onSelect={setTab}>
      {tab === "schedule" ? <ScheduleTab {...props} /> : tab === "papers" ? <PapersTab {...props} onAct={(action) => setOpen({ kind: "papers", ...action })} /> : tab === "orders" ? <OrdersTab {...props} /> : tab === "terms" ? <TermsTab {...props} onAct={(action) => setOpen({ kind: "version", ...action })} /> : tab === "history" ? <HistoryTab {...props} /> : <DetailsTab {...props} />}
    </Tabs>
    <p className="text-sm text-muted-foreground">Prepared by {funding.createdBy ?? "–"}{funding.decidedBy ? `, ${funding.status === fundingStatus.rejected ? "rejected" : "approved"} by ${funding.decidedBy}` : ""}.</p>
    {open ? <OpenDialog {...props} open={open} onClose={() => setOpen(null)} /> : null}
  </article>;
}

export function FundingDetailPage({ register }: { register: Register }) {
  const { id = "" } = useParams(); const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label={`Loading ${register.one}`} />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  if (!state.company) return <ProblemNote message="This company was not found, or you have no access to it." />;
  return <FundingDetail key={id} id={id} company={state.company} register={register} />;
}
