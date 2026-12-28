import { useMemo, useState } from "react";
import { Plus, ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { useApproveProductionRateMutation, useProductionRatesQuery, useRejectProductionRateMutation } from "../api/ledger-api";
import { decision, ledgerAudit, ledgerDate, ledgerKeys, rateStatusLabel, rateText, type LedgerCompany, needsAnother } from "../lib/ledger";
import { productionKindLabel, productionRateSchema, type ProductionRate } from "../lib/stock";
import { LedgerFrame, StatusBadge } from "./ledger-frame";
import { ProductionRateDialog } from "./production-rate-dialog";

const column = dataTableColumns<ProductionRate>();
const title = (rate: ProductionRate) => `${productionKindLabel(rate.kind)} of ${rate.workCentre} from ${ledgerDate(rate.fromDate)}`;

function RateDecision({ company, rate, approving, onClose }: { company: LedgerCompany; rate: ProductionRate; approving: boolean; onClose: () => void }) {
  const [approve] = useApproveProductionRateMutation(); const [reject] = useRejectProductionRateMutation();
  const base = { ...ledgerAudit.productionRates, companyId: company.id, id: rate.id };
  if (approving) return <ConfirmActionDialog title="Approve production rate?" description={`${title(rate)}: ${formatMoney(rate.monthlyCost, company.ledgerCurrency.symbol)} a month over ${rateText(rate.normalHours)} hours. Batches use it from that day, and it cannot change afterwards.`} confirmLabel="Approve" busyLabel="Approving…"
    destructive={false} require={ledgerKeys.approveProductionRate} onClose={onClose} onConfirm={async () => {
      const result = await approve(base); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Rate approved"); return null;
    }} />;
  return <ReasonDialog title="Reject production rate?" description={`${title(rate)}. Another rate can then be entered for that day.`} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500}
    require={ledgerKeys.rejectProductionRate} onClose={onClose} onConfirm={async (reason) => {
      const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Rate rejected"); return null;
    }} />;
}

function RatesTable({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser(); const symbol = company.ledgerCurrency.symbol;
  const table = useServerTable({ pageSize: 20, resetKey: company.id });
  const [deciding, setDeciding] = useState<{ rate: ProductionRate; approving: boolean } | null>(null);
  const query = useProductionRatesQuery({ ...ledgerAudit.productionRates, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? productionRateSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => {
    const right = (value: string) => <div className="text-right tabular-nums">{value}</div>;
    return column.columns([
      column.accessor("fromDate", { header: "From", size: 95, cell: ({ row }) => ledgerDate(row.original.fromDate) }),
      column.accessor("workCentre", { header: "Work centre", size: 185, cell: ({ row: { original: rate } }) => <div className="whitespace-normal break-words"><div>{rate.workCentre}</div><div className="text-xs text-muted-foreground">{productionKindLabel(rate.kind)}</div></div> }),
      column.accessor("monthlyCost", { header: () => right("Cost of a month"), size: 130, cell: ({ row }) => right(formatMoney(row.original.monthlyCost, symbol)) }),
      column.accessor("normalHours", { header: () => right("Normal hours"), size: 105, cell: ({ row }) => right(rateText(row.original.normalHours)) }),
      column.accessor("hourlyRate", { header: () => right("For one hour"), size: 110, cell: ({ row }) => right(`${symbol ?? ""} ${rateText(row.original.hourlyRate)}`.trim()) }),
      column.accessor("status", { header: "Status", size: 185, cell: ({ row: { original: rate } }) => <div><StatusBadge status={rate.status} label={rateStatusLabel(rate.status)} />
        {rate.decisionReason ? <div className="break-words text-xs text-muted-foreground">{rate.decisionReason}</div> : rate.status === decision.waiting && needsAnother(rate, me?.id) ? <div className="text-xs text-muted-foreground">Another person must approve it</div> : null}</div> }),
      column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: rate } }) => rate.status === decision.waiting ? <TableMenu label={`Actions for ${title(rate)}`} items={[
        ...(needsAnother(rate, me?.id) ? [] : [{ id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveProductionRate, onSelect: () => setDeciding({ rate, approving: true }) }]),
        { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectProductionRate, onSelect: () => setDeciding({ rate, approving: false }) },
      ]} /> : null }),
    ]);
  }, [me?.id, symbol]);
  return <><ServerDataTable label="Production rates" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The production rates could not be read." : null} emptyTitle="No production rates yet" />
    {deciding ? <RateDecision company={company} rate={deciding.rate} approving={deciding.approving} onClose={() => setDeciding(null)} /> : null}</>;
}

export function ProductionRatesPage() {
  const [adding, setAdding] = useState(false);
  return <LedgerFrame title="Production rates" description="What an hour of labour or overhead costs a batch: the cost of a month, shared over the hours of a normal month. What batches do not take is an expense."
    action={() => <PermissionGuard require={ledgerKeys.createProductionRate}><Button size="sm" onClick={() => setAdding(true)}><Plus />New rate</Button></PermissionGuard>}>
    {(company) => <><RatesTable company={company} />{adding ? <ProductionRateDialog company={company} onClose={() => setAdding(false)} /> : null}</>}
  </LedgerFrame>;
}
