import { useMemo, useState } from "react";
import { Plus, ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useApproveLedgerRateMutation, useLedgerRatesQuery, useRejectLedgerRateMutation } from "../api/ledger-api";
import { currencyName, decision, ledgerAudit, ledgerDate, ledgerKeys, rateSchema, rateStatusLabel, rateText, type LedgerCompany, type LedgerRate, needsAnother } from "../lib/ledger";
import { LedgerFrame, StatusBadge } from "./ledger-frame";
import { RateDialog } from "./rate-dialog";

const column = dataTableColumns<LedgerRate>();
const sentence = (rate: LedgerRate) => `1 ${currencyName(rate.baseCurrency)} = ${rateText(rate.rate)} ${currencyName(rate.quoteCurrency)}`;

function RateDecision({ company, rate, approving, onClose }: { company: LedgerCompany; rate: LedgerRate; approving: boolean; onClose: () => void }) {
  const [approve] = useApproveLedgerRateMutation(); const [reject] = useRejectLedgerRateMutation();
  const base = { ...ledgerAudit.rates, companyId: company.id, id: rate.id };
  if (approving) return <ConfirmActionDialog title="Approve rate?" description={`${sentence(rate)} from ${ledgerDate(rate.date)}. Entries can use it straight away, and it cannot change afterwards.`} confirmLabel="Approve" busyLabel="Approving…"
    destructive={false} require={ledgerKeys.approveRate} onClose={onClose} onConfirm={async () => {
      const result = await approve(base); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Rate approved"); return null;
    }} />;
  return <ReasonDialog title="Reject rate?" description={`${sentence(rate)} from ${ledgerDate(rate.date)}. Another rate can then be entered for that day.`} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500}
    require={ledgerKeys.rejectRate} onClose={onClose} onConfirm={async (reason) => {
      const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Rate rejected"); return null;
    }} />;
}

function RatesTable({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser();
  const table = useServerTable({ pageSize: 20, resetKey: company.id });
  const [deciding, setDeciding] = useState<{ rate: LedgerRate; approving: boolean } | null>(null);
  const query = useLedgerRatesQuery({ ...ledgerAudit.rates, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? rateSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : [];
  const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => column.columns([
    column.accessor("date", { header: "From", size: 100, cell: ({ row }) => ledgerDate(row.original.date) }),
    column.accessor("rate", { header: "Rate", size: 270, cell: ({ row }) => sentence(row.original) }),
    column.accessor((row) => row.source ?? "", { id: "source", header: "Source", size: 150 }),
    column.accessor((row) => row.createdBy ?? "", { id: "by", header: "Entered by", size: 130 }),
    column.accessor("status", { header: "Status", size: 190, cell: ({ row: { original: rate } }) => <div><StatusBadge status={rate.status} label={rateStatusLabel(rate.status)} />
      {rate.decisionReason ? <div className="break-words text-xs text-muted-foreground">{rate.decisionReason}</div> : rate.status === decision.waiting && needsAnother(rate, me?.id) ? <div className="text-xs text-muted-foreground">Another person must approve it</div> : null}</div> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: rate } }) => rate.status === decision.waiting ? <TableMenu label={`Actions for the rate of ${ledgerDate(rate.date)}`} items={[
      ...(needsAnother(rate, me?.id) ? [] : [{ id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveRate, onSelect: () => setDeciding({ rate, approving: true }) }]),
      { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectRate, onSelect: () => setDeciding({ rate, approving: false }) },
    ]} /> : null }),
  ]), [me?.id]);
  return <><ServerDataTable label="Exchange rates" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The rates could not be read." : null} emptyTitle="No exchange rates yet" />
    {deciding ? <RateDecision company={company} rate={deciding.rate} approving={deciding.approving} onClose={() => setDeciding(null)} /> : null}</>;
}

export function RatesPage() {
  const [adding, setAdding] = useState(false);
  return <LedgerFrame title="Exchange rates" description="An entry uses the newest approved rate on or before its date. Without a recent one, the entry is refused."
    action={() => <PermissionGuard require={ledgerKeys.createRate}><Button size="sm" onClick={() => setAdding(true)}><Plus />New rate</Button></PermissionGuard>}>
    {(company) => <><RatesTable company={company} />{adding ? <RateDialog company={company} onClose={() => setAdding(false)} /> : null}</>}
  </LedgerFrame>;
}
