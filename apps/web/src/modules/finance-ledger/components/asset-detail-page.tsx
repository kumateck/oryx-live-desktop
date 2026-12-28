import { useState } from "react";
import { Pencil, Settings2, ThumbsDown, ThumbsUp } from "lucide-react";
import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownButton } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { useAccess } from "@/shared/auth/use-access";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useAssetQuery } from "../api/ledger-api";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { useRead } from "../hooks/use-read";
import { leasesAccess } from "../lib/access";
import { assetPath, assetSchema, assetStatus, changeSteps, planText, requestStatus, stepsFor, type Asset, type AssetChange, type ChangeStep } from "../lib/assets";
import { leasePath } from "../lib/leases";
import { ledgerAudit, ledgerDate, ledgerKeys, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { AssetChangeDialog } from "./asset-change-dialog";
import { ChangeText } from "./asset-change-text";
import { AssetEditDialog } from "./asset-edit-dialog";
import { AssetHistory, AssetScheduleTable } from "./asset-history";
import { AssetDecision } from "./asset-requests";
import { EntryLink, Facts, Figure } from "./figures";
import { PreviewBadge, ProblemNote } from "./ledger-frame";
import { AssetStatusBadge, RequestStatus } from "./request-badges";
import { ViewButtons } from "./view-buttons";

const views = [{ view: "history", label: "History" }, { view: "plan", label: "Depreciation by month" }, { view: "requests", label: "Requests" }] as const;
type Open = { kind: "step"; step: ChangeStep } | { kind: "edit" } | { kind: "decide"; change: AssetChange; approving: boolean };

function About({ asset, company }: { asset: Asset; company: LedgerCompany }) {
  const { allows } = useAccess(); const symbol = company.ledgerCurrency.symbol; const plan = asset.terms ?? asset.plan;
  return <div className="grid items-start gap-4 lg:grid-cols-2">
    <Facts label="The asset" rows={[["Class", asset.class], ["Part of", asset.parentId ? <Link key="parent" className="underline" to={assetPath(asset.parentId, company.id)}>{asset.parent}</Link> : null], ["Place", asset.location], ["Department", asset.department], ["Kept by", asset.custodian], ["Serial number", asset.serialNumber],
      ["Equipment record", asset.equipment ? [asset.equipment.number, asset.equipment.name, asset.equipment.model].filter(Boolean).join(" ") : null], ["Lease", asset.leaseId ? allows(leasesAccess) ? <Link key="lease" className="underline" to={leasePath(asset.leaseId, company.id)}>Open the lease</Link> : "Comes from a lease" : null], ["Note", asset.note]]} />
    <Facts label="Depreciation" rows={[["How", plan ? planText(plan) : null], ["Worth at the end", plan?.residual ? statementAmount(plan.residual, symbol) : null], ["In this way from", asset.terms ? ledgerDate(asset.terms.fromMonth) : null], ["Started from a value of", asset.terms ? statementAmount(asset.terms.base, symbol) : null], ["Goes to", asset.factory ? "Overhead, which batches take" : "Expenses of the company"],
      ["Bought or taken on", ledgerDate(asset.acquiredOn)], ["Ready for use", asset.readyOn ? ledgerDate(asset.readyOn) : "Not yet"], ["Left on", asset.disposedOn ? ledgerDate(asset.disposedOn) : null], ["Class in the tax book", asset.taxClass]]} />
  </div>;
}

function Parts({ asset, company }: { asset: Asset; company: LedgerCompany }) {
  return <section aria-label="Parts" className="rounded-lg border bg-card"><h2 className="px-4 py-2 font-medium">Parts with a life of their own</h2><Table aria-label="Parts" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[46%]">Part</TableHead><TableHead className="text-right">Cost</TableHead><TableHead className="text-right">Depreciation</TableHead><TableHead className="text-right">Value</TableHead></TableRow></TableHeader>
    <TableBody>{asset.parts.map((part) => <TableRow key={part.id}><TableCell className="whitespace-normal break-words"><Link className="underline" to={assetPath(part.id, company.id)}>{part.number}</Link> {part.name}</TableCell>{[part.cost, part.depreciation, part.value].map((amount, index) => <TableCell key={index} className="text-right tabular-nums">{statementAmount(amount, null)}</TableCell>)}</TableRow>)}</TableBody></Table></section>;
}

function Requests({ asset, company, me }: { asset: Asset; company: LedgerCompany; me: string | undefined }) {
  if (!asset.changes.length) return <p className="text-sm text-muted-foreground">No requests.</p>;
  return <ul aria-label="Requests" className="divide-y rounded-lg border bg-card">{asset.changes.map((change) => <li key={change.id} className="grid gap-3 px-4 py-2 text-sm md:grid-cols-[6rem_minmax(0,1fr)_12rem]"><span>{ledgerDate(change.date)}</span><ChangeText change={change} company={company} />
    <div><RequestStatus status={change.status} reason={change.decisionReason} mine={change.createdById === me} /><div className="text-xs text-muted-foreground">Asked by {change.createdBy ?? "–"}{change.decidedBy ? `, decided by ${change.decidedBy}` : ""}</div>{change.entry ? <div className="text-xs"><EntryLink id={change.entry.id} number={change.entry.number} company={company.id} /></div> : null}</div></li>)}</ul>;
}

function AssetDetail({ id, company }: { id: string; company: LedgerCompany }) {
  const me = useCurrentUser(); const [open, setOpen] = useState<Open | null>(null); const [view, setView] = useState<(typeof views)[number]["view"]>("history");
  const query = useAssetQuery({ ...ledgerAudit.assets, companyId: company.id, id }, { refetchOnMountOrArgChange: true });
  const { data: asset, problem } = useRead(query, assetSchema, "The asset could not be read."); const crumbs = [{ label: "Assets", to: ledgerPath("assets", company.id) }];
  if (problem) return <article className="space-y-4"><PageHeader title="Asset" crumbs={crumbs} /><ProblemNote message={problem} onRetry={() => void query.refetch()} /></article>;
  if (!asset) return <DetailPageSkeleton label="Loading asset" />;
  const symbol = company.ledgerCurrency.symbol; const waiting = asset.changes.find((change) => change.status === requestStatus.waiting); const close = () => setOpen(null);
  const items = stepsFor(asset).map((step) => ({ id: step, label: changeSteps[step].title, require: changeSteps[step].key, onSelect: () => setOpen({ kind: "step", step }), destructive: step === "dispose", separated: step === "dispose" }));
  return <article className="min-w-0 space-y-4">
    <PageHeader title={`${asset.number} ${asset.name}`} crumbs={[...crumbs, { label: asset.number }]} actions={<>
      {waiting && waiting.createdById !== me?.id ? <PermissionGuard require={ledgerKeys.approveAssetChange}><Button size="sm" onClick={() => setOpen({ kind: "decide", change: waiting, approving: true })}><ThumbsUp />Approve</Button></PermissionGuard> : null}
      {waiting ? <PermissionGuard require={ledgerKeys.rejectAssetChange}><Button size="sm" variant="outline" className="text-destructive" onClick={() => setOpen({ kind: "decide", change: waiting, approving: false })}><ThumbsDown />Reject</Button></PermissionGuard> : null}
      {asset.status === assetStatus.inUse || asset.status === assetStatus.building ? <PermissionGuard require={ledgerKeys.editAsset}><Button size="sm" variant="outline" onClick={() => setOpen({ kind: "edit" })}><Pencil />Edit details</Button></PermissionGuard> : null}
      <DropdownButton label="Change" icon={Settings2} items={items} /></>} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><AssetStatusBadge status={asset.status} /><PreviewBadge /><span className="text-muted-foreground">{company.legalName}</span></div>
    {waiting ? <p role="status" className="rounded-md bg-muted p-2 text-sm">A request waits for approval{waiting.createdById === me?.id ? ". You asked for it, so another person must approve it" : ""}. Nothing else can be asked for until it is decided.</p> : null}
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Figure label="Cost" value={statementAmount(asset.cost, symbol)} /><Figure label="Depreciation" value={statementAmount(asset.depreciation, symbol)} /><Figure label="Value in the books" value={statementAmount(asset.value, symbol)} /><Figure label="Revaluation reserve" value={statementAmount(asset.reserve, symbol)} /></dl>
    <About asset={asset} company={company} />{asset.parts.length ? <Parts asset={asset} company={company} /> : null}
    <section aria-label="More about the asset" className="space-y-2"><ViewButtons label="Show" views={views} current={view} onChoose={setView} />
      {view === "history" ? <AssetHistory company={company} id={id} /> : view === "plan" ? <AssetScheduleTable company={company} id={id} /> : <Requests asset={asset} company={company} me={me?.id} />}</section>
    {open?.kind === "step" ? <AssetChangeDialog company={company} asset={asset} step={open.step} onClose={close} /> : open?.kind === "edit" ? <AssetEditDialog company={company} asset={asset} onClose={close} />
      : open?.kind === "decide" ? <AssetDecision company={company} change={open.change} approving={open.approving} onClose={close} /> : null}
  </article>;
}

/** One asset: what it is worth, how it is depreciated and everything that happened to it. */
export function AssetDetailPage() {
  const { id = "" } = useParams(); const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading asset" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  if (!state.company) return <ProblemNote message="This company was not found, or you have no access to it." />;
  return <AssetDetail key={`${state.company.id}:${id}`} id={id} company={state.company} />;
}
