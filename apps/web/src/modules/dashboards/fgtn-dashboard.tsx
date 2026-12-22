import { useMemo, useState, type ReactNode } from "react";
import { ArrowRight, PackageCheck, PackageOpen, PackagePlus, Send, Truck, Undo2, Warehouse, type LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { reportsApi } from "@/shared/api/generated/reports";
import { useAccess } from "@/shared/auth/use-access";
import { BarList, DashboardCard, DashboardHeading, DashboardState, MetricGrid, MetricTile } from "@/shared/dashboard/dashboard-kit";
import { formatCount, formatShippers } from "@/shared/packing/packs";
import { departmentTotals } from "./lib/department-transfers";
import { finishedGoodsPeriods, finishedGoodsSchema, periodDays, type FinishedGoodsPeriod } from "./lib/finished-goods";

const packs = (value: number) => `${formatCount(value)} ${value === 1 ? "pack" : "packs"}`;
const right = "py-1.5 pl-3 text-right tabular-nums";

/** Packs, with the same packs as shippers and loose packs under them. */
function Count({ value, split }: { value: number; split: { shippers: number; loose: number } }) {
  return <>{formatCount(value)}<span className="block text-xs font-normal text-muted-foreground">{formatShippers(split)}</span></>;
}
function Table({ columns, children }: { columns: readonly string[]; children: ReactNode }) {
  return <table className="w-full text-sm"><thead><tr className="border-b text-xs text-muted-foreground">{columns.map((label, index) => <th key={label} scope="col" className={index === 0 ? "py-1 text-left font-medium" : "py-1 pl-3 text-right font-medium"}>{label}</th>)}</tr></thead>
    <tbody className="divide-y">{children}</tbody></table>;
}

/** Finished goods from the department's transfer to the customer: what waits at each step now, and what moved in the period. */
export function FgtnDashboardPage() {
  const [period, setPeriod] = useState<FinishedGoodsPeriod>("month");
  // A tile links to its page only for people who can open that page.
  const { has: can } = useAccess();
  const query = reportsApi.useGetFinishedGoodsDashboardQuery({ module: "Finished Goods Warehouse", subModule: "Dashboard", ...periodDays(period) });
  const data = useMemo(() => finishedGoodsSchema.parse(query.currentData ?? {}), [query.currentData]);
  const departments = useMemo(() => departmentTotals(data.transfers), [data.transfers]);
  const total = (read: (row: (typeof departments)[number]) => number) => departments.reduce((sum, row) => sum + read(row), 0);
  const label = finishedGoodsPeriods.find((item) => item.value === period)?.label.toLowerCase() ?? "";
  const when = period === "all" ? "Since the start" : label.charAt(0).toUpperCase() + label.slice(1);
  const state = { loading: query.isLoading || (query.isFetching && !query.currentData), failed: Boolean(query.error) };
  const card = { isLoading: state.loading, error: query.error, refetch: query.refetch };
  const tile = (name: string, value: ReactNode, note: string, icon: LucideIcon, permission?: string, to?: string, waiting = false) =>
    <MetricTile label={name} value={value} note={note} icon={icon} tone={waiting ? "warning" : "none"} {...(to && permission && can(permission) ? { to } : {})} {...state} />;
  const oldest = data.oldestAwaitingReceiptDays;

  return <article className="min-w-0 space-y-4">
    <DashboardHeading eyebrow="FINISHED GOODS WAREHOUSE" title="Finished goods dashboard" description="What is waiting now, from department transfer to customer delivery, and what moved in the period." queries={[query]} period={period} periods={finishedGoodsPeriods} onPeriod={setPeriod} />
    <DashboardState queries={[query]}>
      <section aria-label="Waiting now" className="space-y-2"><h2 className="text-sm font-semibold">Waiting now</h2><MetricGrid>
        {tile("Transfers to receive", data.transfersAwaitingReceipt, data.transfersAwaitingReceipt ? `${packs(data.packsAwaitingReceipt)} · oldest ${oldest === 0 ? "today" : `${oldest} ${oldest === 1 ? "day" : "days"}`}` : "Nothing to receive", PackageOpen, "CanViewFgtn", "/warehouse/finished-goods-transfer-notes", data.transfersAwaitingReceipt > 0)}
        {tile("With departments for repackaging", data.repackagingOpen, `${packs(data.packsToRepackage)} still to come back`, Undo2, "CanViewFinishedGoodsRepackaging", "/warehouse/repackaging", data.repackagingOpen > 0)}
        {tile("Orders ready to load", data.ordersReadyToLoad, "Approved, with packs still to load", Truck, "CanViewFinishedGoodsShipping", "/warehouse/shipping")}
        {tile("Waybills to dispatch", data.waybillsToDispatch, `${formatCount(data.waybillsInTransit)} more on the road, delivery not confirmed`, Send, "CanViewFinishedGoodsShipping", "/warehouse/shipping")}
      </MetricGrid></section>
      <section aria-label="Moved in the period" className="space-y-2"><h2 className="text-sm font-semibold">{when}</h2><MetricGrid>
        {tile("Transferred by departments", formatCount(total((row) => row.transferred)), `Packs, in ${formatCount(total((row) => row.transfers))} transfers`, PackagePlus)}
        {tile("Received into stock", formatCount(total((row) => row.received)), `Packs · ${formatCount(total((row) => row.awaitingReceipt))} still to receive`, PackageCheck)}
        {tile("Sent back to departments", formatCount(total((row) => row.sentBack)), "Packs damaged or without a label", Undo2)}
        {tile("Dispatched to customers", formatCount(data.dispatchedPacks), "Packs on dispatched waybills", Send)}
      </MetricGrid></section>
      <div className="grid gap-3 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <DashboardCard title="Transferred by department" note={`${when}, in packs.`} query={card} empty={departments.length === 0} emptyMessage="No department sent finished goods in this period."
          action={can("CanViewFinishedGoodsTransferByDepartmentReport") ? <Link to="/reports/monthly-finished-goods" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">Monthly report<ArrowRight aria-hidden="true" className="size-3" /></Link> : null}>
          <Table columns={["Department", "Transferred", "Received", "Sent back", "To receive"]}>
            {departments.map((row) => <tr key={row.departmentId ?? "none"}><th scope="row" className="py-1.5 text-left font-medium">{row.department}<span className="block text-xs font-normal text-muted-foreground">{formatCount(row.products)} {row.products === 1 ? "product" : "products"} · {formatCount(row.batches)} {row.batches === 1 ? "batch" : "batches"}</span></th>
              <td className={`${right} font-medium`}><Count value={row.transferred} split={row} /></td><td className={right}>{formatCount(row.received)}</td><td className={right}>{formatCount(row.sentBack)}</td><td className={right}>{formatCount(row.awaitingReceipt)}</td></tr>)}
          </Table>
          {data.unconvertedTransfers > 0 ? <p role="note" className="text-xs text-muted-foreground">{formatCount(data.unconvertedTransfers)} left out: the packing style does not say how many units fill a pack.</p> : null}
        </DashboardCard>
        <DashboardCard title="Customer orders by step" note="Where every open order stands now." query={card}><BarList share={false} items={[
          { label: "Packing lists to cost", value: data.packingListsToCost, tone: "warning" }, { label: "PFI or invoice to make", value: data.ordersToDocument, tone: "warning" },
          { label: "To cost again", value: data.ordersToCostAgain, tone: "danger", note: "changed or rejected" }, { label: "Waiting for approval", value: data.ordersAwaitingApproval, tone: "warning" },
          { label: "To send to the customer", value: data.ordersToSend }, { label: "Waiting for the customer's PO", value: data.ordersAwaitingCustomerPo }, { label: "Ready to load", value: data.ordersReadyToLoad, tone: "success" }]} /></DashboardCard>
      </div>
      <DashboardCard title="Stock by department" note="Packs in the finished goods store now. Not narrowed by the period." query={card} empty={data.stock.length === 0} emptyMessage="No finished goods in stock."
        action={can("CanViewApprovedProducts") ? <Link to="/warehouse/approved-products" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"><Warehouse aria-hidden="true" className="size-3" />Stock by product</Link> : null}>
        <Table columns={["Department", "In stock", "On packing lists", "Free to pack", "Batches"]}>
          {data.stock.map((row) => <tr key={row.departmentId ?? "none"}><th scope="row" className="py-1.5 text-left font-medium">{row.departmentName ?? "No department"}<span className="block text-xs font-normal text-muted-foreground">{formatCount(row.products)} {row.products === 1 ? "product" : "products"}</span></th>
            <td className={`${right} font-medium`}><Count value={row.onHand} split={row} /></td><td className={right}>{formatCount(row.reserved)}</td><td className={right}>{formatCount(row.available)}</td><td className={right}>{formatCount(row.batches)}</td></tr>)}
        </Table>
      </DashboardCard>
    </DashboardState>
  </article>;
}
