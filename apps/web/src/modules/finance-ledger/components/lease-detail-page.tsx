import { useState } from "react";
import { Settings2, ThumbsDown, ThumbsUp } from "lucide-react";
import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownButton, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { useAccess } from "@/shared/auth/use-access";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useApproveLeaseMutation, useLeaseQuery, useRejectLeaseMutation } from "../api/ledger-api";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { useRead } from "../hooks/use-read";
import { assetsAccess } from "../lib/access";
import { assetPath, percentText, requestStatus } from "../lib/assets";
import { exemptionLabel, leaseChangeLabel, leaseSchema, leaseStatus, leaseSteps, leaseStepsFor, type Lease, type LeaseChange, type LeaseStep } from "../lib/leases";
import { ledgerAudit, ledgerDate, ledgerKeys, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { EntryLink, Facts, Figure } from "./figures";
import { LeaseChangeDialog } from "./lease-change-dialog";
import { LeaseChangeDecision, LeaseChangeText } from "./lease-requests";
import { LeaseSchedule } from "./lease-schedule";
import { PreviewBadge, ProblemNote } from "./ledger-frame";
import { LeaseStatusBadge, RequestStatus } from "./request-badges";
import { RequestDecision } from "./request-decision";
import { ViewButtons } from "./view-buttons";

const views = [{ view: "history", label: "History" }, { view: "plan", label: "Plan" }, { view: "requests", label: "Payments and changes" }] as const;
type Open = { kind: "step"; step: LeaseStep } | { kind: "decide"; change: LeaseChange; approving: boolean } | { kind: "lease"; approving: boolean };
const right = "text-right tabular-nums";

function About({ lease, company }: { lease: Lease; company: LedgerCompany }) {
  const { allows } = useAccess(); const symbol = lease.currency.symbol;
  return <div className="grid items-start gap-4 lg:grid-cols-2">
    <Facts label="The contract" rows={[["Whose it is", lease.lessor], ["Contract number", lease.contract], ["Term", `${ledgerDate(lease.startsOn)} to ${ledgerDate(lease.endsOn)}`], ["Ended on", lease.endedOn ? ledgerDate(lease.endedOn) : null], ["Payments", `${lease.payments.length}, together ${statementAmount(lease.payments.reduce((sum, item) => sum + item.amount, 0), symbol)}`], ["At the end", lease.purchaseOption ? "The company will buy it" : null], ["Note", lease.note]]} />
    <Facts label="In the books" rows={[["Treated as", exemptionLabel(lease.exemption)], ["Interest", lease.yearRate === null ? null : `${percentText(lease.yearRate)} a year`], ["Class", lease.class], ["Cost goes to", lease.factory ? "Overhead, which batches take" : "Expenses of the company"], ["Costs to get the lease", lease.startCosts ? statementAmount(lease.startCosts, symbol) : null], ["Received from the lessor", lease.incentive ? statementAmount(lease.incentive, symbol) : null],
      ["Asset", lease.assetId ? allows(assetsAccess) ? <Link key="asset" className="underline" to={assetPath(lease.assetId, company.id)}>Open the right-of-use asset</Link> : "In the asset register" : null], ["Entered by", lease.createdBy], ["Decided by", lease.decidedBy], ["Reason", lease.decisionReason]]} />
  </div>;
}

function History({ lease, company }: { lease: Lease; company: LedgerCompany }) {
  if (!lease.moves.length) return <p className="text-sm text-muted-foreground">{lease.exemption ? "No rent is paid yet." : "Nothing is posted yet."}</p>;
  return <div className="max-h-96 overflow-y-auto rounded-lg border bg-card"><Table aria-label="History" className="table-fixed"><TableHeader><TableRow><TableHead className="w-28">Date</TableHead><TableHead className="w-[24%]">What happened</TableHead><TableHead className="w-24">Entry</TableHead><TableHead className="text-right">Interest</TableHead><TableHead className="text-right">Exchange</TableHead><TableHead className="text-right">Paid</TableHead><TableHead className="text-right whitespace-normal">Owed after{lease.currency.symbol ? `, ${lease.currency.symbol}` : ""}</TableHead><TableHead className="text-right whitespace-normal">In the books after</TableHead></TableRow></TableHeader>
    <TableBody>{lease.moves.map((move, index) => <TableRow key={`${move.entryId}:${index}`}><TableCell>{ledgerDate(move.date)}</TableCell><TableCell className="whitespace-normal break-words">{move.reason}</TableCell><TableCell><EntryLink id={move.entryId} number={move.entryNumber} company={company.id} /></TableCell>{[move.interest, move.exchange, move.paid, move.balanceAmount, move.balance].map((amount, place) => <TableCell key={place} className={right}>{place < 3 && !amount ? "" : statementAmount(amount, null)}</TableCell>)}</TableRow>)}</TableBody></Table></div>;
}

function Requests({ lease, company, me, onDecide }: { lease: Lease; company: LedgerCompany; me: string | undefined; onDecide: (change: LeaseChange, approving: boolean) => void }) {
  if (!lease.changes.length) return <p className="text-sm text-muted-foreground">No payments or changes yet.</p>;
  return <ul aria-label="Payments and changes" className="divide-y rounded-lg border bg-card">{lease.changes.map((change) => <li key={change.id} className="grid items-start gap-3 px-4 py-2 text-sm md:grid-cols-[6rem_minmax(0,1fr)_12rem_2rem]"><span>{ledgerDate(change.date)}</span><LeaseChangeText change={change} />
    <div><RequestStatus status={change.status} reason={change.decisionReason} mine={change.createdById === me} /><div className="text-xs text-muted-foreground">Asked by {change.createdBy ?? "–"}{change.decidedBy ? `, decided by ${change.decidedBy}` : ""}</div>{change.entry ? <div className="text-xs"><EntryLink id={change.entry.id} number={change.entry.number} company={company.id} /></div> : null}</div>
    {change.status === requestStatus.waiting ? <TableMenu label={`Actions for ${leaseChangeLabel(change.kind)} of ${ledgerDate(change.date)}`} items={[change.createdById !== me && { id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveLeaseChange, onSelect: () => onDecide(change, true) }, { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectLeaseChange, onSelect: () => onDecide(change, false) }]} /> : null}</li>)}</ul>;
}

function LeaseDecision({ lease, company, approving, onClose }: { lease: Lease; company: LedgerCompany; approving: boolean; onClose: () => void }) {
  const [approve] = useApproveLeaseMutation(); const [reject] = useRejectLeaseMutation(); const base = { ...ledgerAudit.leases, companyId: company.id, id: lease.id };
  return <RequestDecision title={`${lease.number} ${lease.name}`} detail={lease.exemption ? "Nothing is posted now. Each payment is rent on the day it is paid." : `A debt of ${statementAmount(lease.schedule[0]?.opening ?? 0, lease.currency.symbol)} and the right to use the thing come into the books on ${ledgerDate(lease.startsOn)}.`} posts={!lease.exemption} approving={approving} approveKey={ledgerKeys.approveLease} rejectKey={ledgerKeys.rejectLease}
    approve={() => approve(base)} reject={(reason) => reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } })} onClose={onClose} />;
}

function LeaseDetail({ id, company }: { id: string; company: LedgerCompany }) {
  const me = useCurrentUser(); const [open, setOpen] = useState<Open | null>(null); const [chosen, setView] = useState<(typeof views)[number]["view"] | null>(null);
  const query = useLeaseQuery({ ...ledgerAudit.leases, companyId: company.id, id }, { refetchOnMountOrArgChange: true }); const { data: lease, problem } = useRead(query, leaseSchema, "The lease could not be read."); const crumbs = [{ label: "Leases", to: ledgerPath("leases", company.id) }];
  if (problem) return <article className="space-y-4"><PageHeader title="Lease" crumbs={crumbs} /><ProblemNote message={problem} onRetry={() => void query.refetch()} /></article>;
  if (!lease) return <DetailPageSkeleton label="Loading lease" />;
  const books = company.ledgerCurrency.symbol; const waits = lease.status === leaseStatus.waiting; const mine = lease.createdById === me?.id; const close = () => setOpen(null); const view = chosen ?? (waits && !lease.exemption ? "plan" : "history");
  const items = leaseStepsFor(lease).map((step) => ({ id: step, label: leaseSteps[step].title, require: leaseSteps[step].key, onSelect: () => setOpen({ kind: "step", step }), destructive: step === "end", separated: step === "end" }));
  return <article className="min-w-0 space-y-4">
    <PageHeader title={`${lease.number} ${lease.name}`} crumbs={[...crumbs, { label: lease.number }]} actions={<>
      {waits && !mine ? <PermissionGuard require={ledgerKeys.approveLease}><Button size="sm" onClick={() => setOpen({ kind: "lease", approving: true })}><ThumbsUp />Approve</Button></PermissionGuard> : null}
      {waits ? <PermissionGuard require={ledgerKeys.rejectLease}><Button size="sm" variant="outline" className="text-destructive" onClick={() => setOpen({ kind: "lease", approving: false })}><ThumbsDown />Reject</Button></PermissionGuard> : null}
      <DropdownButton label="Change" icon={Settings2} items={items} /></>} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><LeaseStatusBadge status={lease.status} /><PreviewBadge /><span className="text-muted-foreground">{company.legalName}</span></div>
    {waits && mine ? <p role="status" className="rounded-md bg-muted p-2 text-sm">You entered this lease, so another person must approve it.</p> : null}
    {lease.exemption ? null : <dl className="grid grid-cols-3 gap-3"><Figure label="Still owed" value={statementAmount(lease.amount, lease.currency.symbol)} /><Figure label="Debt in the books" value={statementAmount(lease.value, books)} /><Figure label="Right to use it" value={statementAmount(lease.assetValue, books)} /></dl>}
    <About lease={lease} company={company} />
    <section aria-label="More about the lease" className="space-y-2"><ViewButtons label="Show" views={views} current={view} onChoose={setView} />
      {view === "history" ? <History lease={lease} company={company} /> : view === "requests" ? <Requests lease={lease} company={company} me={me?.id} onDecide={(change, approving) => setOpen({ kind: "decide", change, approving })} /> : lease.schedule.length ? <LeaseSchedule rows={lease.schedule} symbol={null} /> : <Payments lease={lease} />}</section>
    {open?.kind === "step" ? <LeaseChangeDialog company={company} lease={lease} step={open.step} onClose={close} /> : open?.kind === "decide" ? <LeaseChangeDecision company={company} change={open.change} approving={open.approving} onClose={close} /> : open?.kind === "lease" ? <LeaseDecision lease={lease} company={company} approving={open.approving} onClose={close} /> : null}
  </article>;
}

/** An exempt lease has no debt, only days on which rent is due. */
const Payments = ({ lease }: { lease: Lease }) => <div className="max-h-96 overflow-y-auto rounded-lg border bg-card"><Table aria-label="Payments of the contract" className="table-fixed"><TableHeader><TableRow><TableHead>Day</TableHead><TableHead className="text-right">Payment</TableHead></TableRow></TableHeader><TableBody>{lease.payments.map((item) => <TableRow key={item.date}><TableCell>{ledgerDate(item.date)}</TableCell><TableCell className={right}>{statementAmount(item.amount, lease.currency.symbol)}</TableCell></TableRow>)}</TableBody></Table></div>;

/** One lease: the contract, the debt that is left and every payment and change. */
export function LeaseDetailPage() {
  const { id = "" } = useParams(); const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading lease" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  if (!state.company) return <ProblemNote message="This company was not found, or you have no access to it." />;
  return <LeaseDetail key={`${state.company.id}:${id}`} id={id} company={state.company} />;
}
