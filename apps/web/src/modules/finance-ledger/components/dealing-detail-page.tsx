import { useState, type ReactNode } from "react";
import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { useAccess } from "@/shared/auth/use-access";
import { PageHeader } from "@/shared/navigation/page-header";
import { formatMoney } from "@/shared/procurement/price";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useDealingQuery } from "../api/group-api";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { useRead } from "../hooks/use-read";
import { entriesAccess } from "../lib/access";
import { dealingName, dealingSchema, dealingStatus, dealingSteps, directionLabel, kindLabel, priceBasisLabel, settles, stepInfo, type Dealing, type DealingStep } from "../lib/dealings";
import { entryPath, ledgerAudit, ledgerDate, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { DealingBadge, DealingLots, DealingSettlements } from "./dealing-parts";
import { DealingStepDialog } from "./dealing-steps";
import { PreviewBadge, ProblemNote } from "./ledger-frame";

function Fact({ label, children }: { label: string; children: ReactNode }) { return children ? <div className="min-w-0"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="break-words">{children}</dd></div> : null; }

function Facts({ dealing, company }: { dealing: Dealing; company: LedgerCompany }) {
  const { allows } = useAccess();
  return <dl className="grid gap-3 rounded-lg border bg-card p-4 text-sm sm:grid-cols-3 lg:grid-cols-4">
    <Fact label={directionLabel(dealing)}>{dealing.otherCompany}</Fact><Fact label="Amount">{formatMoney(dealing.amount, dealing.currency.symbol)}</Fact><Fact label="Open">{settles(dealing.kind) || dealing.status !== dealingStatus.accepted ? null : formatMoney(dealing.open, dealing.currency.symbol)}</Fact>
    <Fact label="Date">{ledgerDate(dealing.date)}</Fact><Fact label="Due">{dealing.dueDate ? ledgerDate(dealing.dueDate) : null}</Fact><Fact label="Document">{dealing.document}</Fact><Fact label="Price">{priceBasisLabel(dealing.priceBasis)}</Fact><Fact label="Agreement">{dealing.agreement}</Fact>
    <Fact label="Recorded on">{dealing.costAccount}</Fact><Fact label="Prepared by">{dealing.createdBy}</Fact><Fact label="Approved by">{dealing.approvedBy}</Fact><Fact label="Accepted by">{dealing.acceptedBy}</Fact>
    <Fact label={`In the books of ${company.legalName}`}>{dealing.entries.length ? dealing.entries.map((entry, index) => <span key={entry.id}>{index ? ", " : ""}{allows(entriesAccess) ? <Link className="underline" to={entryPath(entry.id, company.id)}>Entry {entry.number}</Link> : `Entry ${entry.number}`}</span>) : null}</Fact></dl>;
}

function Detail({ company, id }: { company: LedgerCompany; id: string }) {
  const me = useCurrentUser(); const [step, setStep] = useState<DealingStep | null>(null); const query = useDealingQuery({ ...ledgerAudit.dealings, companyId: company.id, id }, { refetchOnMountOrArgChange: true }); const { data: dealing, problem } = useRead(query, dealingSchema, "The dealing could not be read.");
  const crumbs = [{ label: "Group dealings", to: ledgerPath("group-dealings", company.id) }];
  if (problem) return <article className="space-y-4"><PageHeader title="Dealing" crumbs={crumbs} /><ProblemNote message={problem} onRetry={() => void query.refetch()} /></article>;
  if (!dealing) return <DetailPageSkeleton label="Loading dealing" />;
  const name = dealingName(dealing.number); const mine = dealing.createdById === me?.id;
  return <article className="min-w-0 space-y-4"><PageHeader title={`${name} ${kindLabel(dealing.kind)}`} crumbs={[...crumbs, { label: name }]} actions={<>{dealingSteps(dealing, me?.id).map((item, index) => <PermissionGuard key={item} require={stepInfo[item].key}><Button size="sm" variant={index ? "outline" : stepInfo[item].destructive ? "outline" : "default"} className={stepInfo[item].destructive ? "text-destructive" : undefined} onClick={() => setStep(item)}>{stepInfo[item].label}</Button></PermissionGuard>)}</>} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><DealingBadge item={dealing} /><PreviewBadge /><span className="text-muted-foreground">{company.legalName}</span></div><p className="break-words">{dealing.description}</p>
    {dealing.status === dealingStatus.sent && !dealing.preparedHere && mine ? <p className="text-sm text-muted-foreground">You prepared this dealing, so another person must accept it, even when you work for both companies.</p> : null}
    {dealing.cancelDate ? <p role="status" className="rounded-md bg-muted p-2 text-sm">{dealing.status === dealingStatus.cancelled ? `Cancelled on ${ledgerDate(dealing.cancelDate)}` : `${dealing.cancelAskedBy ?? "Somebody"} asked to cancel it on ${ledgerDate(dealing.cancelDate)}`}: {dealing.cancelReason}{dealing.cancelAcceptedBy ? `. ${dealing.cancelAcceptedBy} agreed` : ""}.</p> : null}
    {dealing.remark ? <p className="text-sm"><span className="font-medium">{dealing.status === dealingStatus.withdrawn ? "Withdrawn: " : dealing.status === dealingStatus.accepted ? "Kept: " : "Disputed: "}</span>{dealing.remark}</p> : null}{dealing.answer ? <p className="text-sm"><span className="font-medium">Answer: </span>{dealing.answer}</p> : null}
    <Facts dealing={dealing} company={company} />{dealing.lots.length ? <DealingLots dealing={dealing} /> : null}{dealing.parts.length ? <DealingSettlements dealing={dealing} company={company} /> : null}
    {step ? <DealingStepDialog step={step} dealing={dealing} company={company} onClose={() => setStep(null)} /> : null}</article>;
}

/** One dealing as one of its companies sees it. The entries of the other company are never shown. */
export function DealingDetailPage() {
  const { id = "" } = useParams(); const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading dealing" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  return state.company ? <Detail key={id} company={state.company} id={id} /> : <ProblemNote message="This company was not found, or you have no access to it." />;
}
