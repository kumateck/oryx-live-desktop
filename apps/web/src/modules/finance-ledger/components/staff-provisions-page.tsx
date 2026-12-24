import { useMemo, useState } from "react";
import { FileText, Plus, ThumbsDown, ThumbsUp } from "lucide-react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { useApproveStaffProvisionMutation, useRejectStaffProvisionMutation, useStaffProvisionsQuery } from "../api/ledger-api";
import { entriesAccess } from "../lib/access";
import { decision, entryPath, ledgerAudit, ledgerDate, ledgerKeys, rateStatusLabel, type LedgerCompany } from "../lib/ledger";
import { provisionKindLabel, provisionSchema, type StaffProvision } from "../lib/payroll";
import { LedgerFrame, StatusBadge } from "./ledger-frame";
import { StaffProvisionDialog } from "./staff-provision-dialog";

const column = dataTableColumns<StaffProvision>();
const title = (item: StaffProvision) => `${provisionKindLabel(item.kind)} on ${ledgerDate(item.date)}`;

function Decision({ company, item, approving, onClose }: { company: LedgerCompany; item: StaffProvision; approving: boolean; onClose: () => void }) {
  const [approve] = useApproveStaffProvisionMutation(); const [reject] = useRejectStaffProvisionMutation(); const base = { ...ledgerAudit.provisions, companyId: company.id, id: item.id };
  if (approving) return <ConfirmActionDialog title="Approve this amount?" description={`${title(item)}: ${formatMoney(item.amount, item.currency.symbol)} owed in all. ORYX posts the change since the last amount.`} confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={ledgerKeys.approveProvision} onClose={onClose} onConfirm={async () => {
    const result = await approve({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: {} }); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Amount approved. ORYX is posting it."); return null;
  }} />;
  return <ReasonDialog title="Reject this amount?" description={`${title(item)}. It changes no balance.`} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectProvision} onClose={onClose} onConfirm={async (reason) => {
    const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Amount rejected"); return null;
  }} />;
}

function ProvisionsTable({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser(); const navigate = useNavigate(); const table = useServerTable({ pageSize: 20, resetKey: company.id });
  const [deciding, setDeciding] = useState<{ item: StaffProvision; approving: boolean } | null>(null); const [posting, setPosting] = useState(false);
  const query = useStaffProvisionsQuery({ ...ledgerAudit.provisions, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true, pollingInterval: posting ? 3000 : 0, skipPollingIfUnfocused: true });
  const parsed = useMemo(() => query.currentData ? provisionSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const moving = rows.some((item) => item.status === decision.approved && !item.entry && !item.waitReason);
  if (moving !== posting) setPosting(moving);
  const columns = useMemo(() => {
    const right = (value: string) => <div className="text-right tabular-nums">{value}</div>;
    const state = (item: StaffProvision) => item.decisionReason ?? (item.status === decision.waiting ? item.createdById === me?.id ? "Another person must approve it" : `Entered by ${item.createdBy ?? "–"}` : item.status !== decision.approved ? null : item.entry ? `Entry ${item.entry.number ?? ""}` : item.waitReason ?? "ORYX is posting it now");
    return column.columns([
      column.accessor("date", { header: "Owed on", size: 100, cell: ({ row }) => ledgerDate(row.original.date) }),
      column.accessor("kind", { header: "For", size: 115, cell: ({ row }) => provisionKindLabel(row.original.kind) }),
      column.accessor("amount", { header: () => right("Owed in all"), size: 140, cell: ({ row: { original: item } }) => right(formatMoney(item.amount, item.currency.symbol)) }),
      column.accessor("people", { header: () => right("People"), size: 75, cell: ({ row }) => right(row.original.people.toLocaleString("en-US")) }),
      column.accessor("basis", { header: "How it was worked out", size: 220, cell: ({ row }) => <div className="whitespace-normal break-words">{row.original.basis}</div> }),
      column.accessor("status", { header: "Status", size: 180, cell: ({ row: { original: item } }) => <div><StatusBadge status={item.status} label={rateStatusLabel(item.status)} /><div className="whitespace-normal break-words text-xs text-muted-foreground">{state(item)}</div></div> }),
      column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: item } }) => item.status === decision.rejected || (item.status === decision.approved && !item.entry) ? null : <TableMenu label={`Actions for ${title(item)}`} items={[
        ...(item.status === decision.waiting && item.createdById !== me?.id ? [{ id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveProvision, onSelect: () => setDeciding({ item, approving: true }) }] : []),
        ...(item.status === decision.waiting ? [{ id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectProvision, onSelect: () => setDeciding({ item, approving: false }) }] : []),
        ...(item.entry ? [{ id: "entry", label: "Open the entry", icon: FileText, require: entriesAccess, onSelect: () => { if (item.entry) void navigate(entryPath(item.entry.id, company.id)); } }] : []),
      ]} /> }),
    ]);
  }, [company.id, me?.id, navigate]);
  return <><ServerDataTable label="Leave and end of service" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading && !posting} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The amounts could not be read." : null} emptyTitle="Nothing is set aside yet" />
    {deciding ? <Decision company={company} item={deciding.item} approving={deciding.approving} onClose={() => setDeciding(null)} /> : null}</>;
}

/** What staff are owed for leave and for the end of their service, as totals. */
export function StaffProvisionsPage() {
  const [adding, setAdding] = useState(false);
  return <LedgerFrame title="Leave and end of service" description="What staff are owed in all on a day, as one total. One person enters it and another approves it; ORYX posts the change since the last amount."
    action={() => <PermissionGuard require={ledgerKeys.createProvision}><Button size="sm" onClick={() => setAdding(true)}><Plus />New amount</Button></PermissionGuard>}>
    {(company) => <><ProvisionsTable company={company} />{adding ? <StaffProvisionDialog company={company} onClose={() => setAdding(false)} /> : null}</>}
  </LedgerFrame>;
}
