import { useMemo, useState } from "react";
import { Ban, SplitSquareHorizontal } from "lucide-react";
import { useParams } from "react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { ConfirmActionDialog } from "@/shared/actions/confirm-action-dialog";
import { ReasonDialog } from "@/shared/actions/reason-dialog";
import { TableMenu, type ActionItem } from "@/shared/actions";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { formatMoney } from "@/shared/procurement/price";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useCancelLandedCostMutation, useLandedCostQuery, usePostTopUpMutation } from "../api/landed-cost-api";
import { costingAudit } from "../lib/costing";
import { costDetailSchema, dollars, landedCostKeys, landedCostsPath, localMode, modeLabel, type CostDetail } from "../lib/landed-costs";
import { LandedCostCharges, LandedCostLines } from "./landed-cost-lines";
import { LandedCostTopUps } from "./landed-cost-top-ups";

const crumbs = [{ label: "Landed costs", to: `${landedCostsPath}?view=costed` }];

function Charges({ cost }: { cost: CostDetail }) {
  return <section aria-label="Charges" className="rounded-lg border p-3 text-sm"><h2 className="mb-2 font-semibold">Charges shared</h2>
    <ul className="space-y-1">{cost.charges.map((charge, index) => <li key={index} className="flex flex-wrap justify-between gap-3">
      <span>{charge.description ?? "Charge"}{charge.topUp ? <Badge variant="secondary" className="ml-2">Top-up</Badge> : null}</span>
      <span>{formatMoney(charge.amount, charge.currency)} = {dollars(charge.amountUsd)}</span></li>)}
      <li className="flex flex-wrap justify-between gap-3"><span>Freight and insurance</span><span>{formatMoney(cost.freight + cost.insurance, cost.invoiceCurrency)} = {dollars(cost.freightInsuranceUsd)}</span></li></ul></section>;
}

/** One costed supplier invoice: how each material's cost was reached, and any later top-up. */
export function LandedCostDetailPage() {
  const { id = "" } = useParams();
  const query = useLandedCostQuery({ ...costingAudit, id }, { skip: !id, refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.data ? costDetailSchema.safeParse(query.data) : null, [query.data]);
  const [asking, setAsking] = useState<"topUp" | "cancel" | null>(null);
  const [postTopUp] = usePostTopUpMutation();
  const [cancel] = useCancelLandedCostMutation();
  if (query.isLoading) return <DetailPageSkeleton label="Loading landed cost" />;
  if (query.error || !parsed?.success) return <article className="space-y-4"><PageHeader title="Landed cost" crumbs={crumbs} />
    <p role="alert" className="text-sm text-destructive">{query.error ? apiErrorMessage(query.error) : "The landed cost could not be read."}</p></article>;
  const cost = parsed.data;
  const local = cost.mode === localMode;
  const title = `Invoice ${cost.invoiceCode ?? ""}`;
  const actions: ActionItem[] = cost.cancelledAt ? [] : [
    ...(cost.pendingCharges ? [{ id: "top-up", label: "Share top-up", icon: SplitSquareHorizontal, require: landedCostKeys.topUp, onSelect: () => setAsking("topUp") }] : []),
    { id: "cancel", label: "Cancel cost", icon: Ban, destructive: true, require: landedCostKeys.cancel, onSelect: () => setAsking("cancel") },
  ];
  const share = async () => {
    const result = await postTopUp({ ...costingAudit, id, domainEntitiesCostingPostLandedCostTopUpRequest: { version: cost.version } });
    if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Top-up shared"); return null;
  };
  const withdraw = async (reason: string) => {
    const result = await cancel({ ...costingAudit, id, domainEntitiesCostingCancelLandedCostRequest: { version: cost.version, reason } });
    if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Landed cost cancelled"); return null;
  };
  const facts = [{ label: "Supplier", value: cost.supplierName ?? "–" }, { label: "Received by", value: modeLabel(cost.mode, cost.containers) },
    { label: local ? "Arrived" : "Cleared", value: formatDate(cost.clearedAt) }, { label: "Costed", value: formatDate(cost.costedAt) }, { label: "Costed by", value: cost.costedBy ?? "–" }];
  return <article className="min-w-0 space-y-4">
    <PageHeader title={title} crumbs={[...crumbs, { label: title }]} {...(actions.length ? { actions: <TableMenu label={`Actions for ${title}`} items={actions} /> } : {})} />
    {cost.cancelledAt ? <p role="status" className="text-sm text-destructive">Cancelled on {formatDate(cost.cancelledAt)}: {cost.cancelReason}</p> : null}
    {cost.pendingCharges ? <p role="status" className="rounded-md border bg-muted/40 px-3 py-2 text-sm">{cost.pendingCharges} charge{cost.pendingCharges === 1 ? " was" : "s were"} added to the billing sheet
      after this invoice was costed and {cost.pendingCharges === 1 ? "is" : "are"} not in the cost yet.</p> : null}
    <section aria-label="Invoice" className="space-y-3 rounded-lg border bg-card p-4">
      <dl className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">{facts.map((fact) => <div key={fact.label} className="min-w-0"><dt className="text-xs text-muted-foreground">{fact.label}</dt><dd className="break-words text-sm">{fact.value}</dd></div>)}</dl>
      <LandedCostCharges cost={cost} /></section>
    <LandedCostLines cost={cost} />
    {local ? null : <Charges cost={cost} />}
    <LandedCostTopUps topUps={cost.topUps} />
    {asking === "topUp" ? <ConfirmActionDialog title="Share the top-up?" destructive={false} confirmLabel="Share top-up" busyLabel="Sharing…" require={landedCostKeys.topUp}
      description="The new charges are shared over every material on this invoice. The part for stock on hand raises its cost; the part for stock already used becomes a cost of this month. Earlier months do not change."
      onConfirm={share} onClose={() => setAsking(null)} /> : null}
    {asking === "cancel" ? <ReasonDialog title={`Cancel the cost of ${cost.invoiceCode ?? "this invoice"}?`} label="Reason" confirmLabel="Cancel cost" busyLabel="Cancelling…" require={landedCostKeys.cancel}
      description="The invoice goes back to the list to cost. Only a cost posted this month can be cancelled." onConfirm={withdraw} onClose={() => setAsking(null)} /> : null}
  </article>;
}
