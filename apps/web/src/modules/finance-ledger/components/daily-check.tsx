import { useMemo, useState } from "react";
import { Import, SearchCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmActionDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ListDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { useDailyCheckQuery, useRecordMissingFactMutation, useRunDailyCheckMutation } from "../api/daily-api";
import { useRead } from "../hooks/use-read";
import { areaLabel, canBringIn, dailyCheckSchema, hasRun, kindLabel, kindNumber, problemLabel, type DailyFinding } from "../lib/daily";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { twoLines } from "./paged-table";

const column = dataTableColumns<DailyFinding>();
const name = (item: DailyFinding) => `${kindLabel(item.kind)}${item.reference ? `, ${item.reference}` : ""}`;

function BringIn({ company, item, onClose }: { company: LedgerCompany; item: DailyFinding; onClose: () => void }) {
  const [record] = useRecordMissingFactMutation();
  return <ConfirmActionDialog title="Bring this record into the books?" description={`${name(item)}. ORYX reads it as if it had just been saved. If its month is closed, it is posted today.`} confirmLabel="Bring in" busyLabel="Bringing in…" destructive={false} require={ledgerKeys.recordMissing} onClose={onClose} onConfirm={async () => {
    const kind = kindNumber(item.kind); if (kind === undefined) return "This kind of record is not known here.";
    const result = await record({ ...ledgerAudit.daily, companyId: company.id, domainEntitiesFinanceLedgerRecordMissingFinanceFactRequest: { kind, sourceId: item.sourceId } }); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("The record is on its way to the books"); return null;
  }} />;
}

function RunCheck({ company }: { company: LedgerCompany }) {
  const permission = usePermissionAction(ledgerKeys.runDailyCheck); const [run, running] = useRunDailyCheckMutation();
  const start = async () => {
    const denied = permission.check(); if (denied) { toast.error(denied); return; }
    const result = await run({ ...ledgerAudit.daily, companyId: company.id });
    if ("error" in result) toast.error(apiErrorMessage(result.error)); else toast.success("Daily work compared with the books");
  };
  return <PermissionGuard require={ledgerKeys.runDailyCheck}><Button size="sm" variant="outline" disabled={running.isLoading} onClick={() => void start()}>{running.isLoading ? <Spinner /> : <SearchCheck />}Compare now</Button></PermissionGuard>;
}

/** What the nightly comparison of daily work with the books found. */
export function DailyCheckResult({ company }: { company: LedgerCompany }) {
  const [bringing, setBringing] = useState<DailyFinding | null>(null);
  const query = useDailyCheckQuery({ ...ledgerAudit.daily, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const { data, problem } = useRead(query, dailyCheckSchema, "The result of the check could not be read."); const loading = !problem && !data; const check = data && hasRun(data) ? data : null;
  const columns = useMemo(() => column.columns([
    column.accessor("date", { header: "Date", size: 105, cell: ({ row }) => ledgerDate(row.original.date) }),
    column.accessor("problem", { header: "Problem", size: 150, cell: ({ row }) => <Badge variant="secondary">{problemLabel(row.original.problem)}</Badge> }),
    column.accessor("kind", { header: "Record", size: 215, cell: ({ row: { original: item } }) => twoLines(<span className="font-medium">{item.reference ?? kindLabel(item.kind)}</span>, item.reference ? `${kindLabel(item.kind)}, ${areaLabel(item.area).toLowerCase()}` : areaLabel(item.area)) }),
    column.accessor("explanation", { header: "What to know", size: 350, cell: ({ row }) => <div className="whitespace-normal break-words">{row.original.explanation}</div> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: item } }) => canBringIn(item) ? <TableMenu label={`Actions for ${name(item)}`} items={[{ id: "bring", label: "Bring into the books", icon: Import, require: ledgerKeys.recordMissing, onSelect: () => setBringing(item) }]} /> : null }),
  ]), []);
  return <><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-muted-foreground">{loading || problem ? "" : check ? `Compared ${check.compared.toLocaleString("en-US")} records on ${formatDateTime(check.ranAt)}, ${check.ranBy ? `started by ${check.ranBy}` : "by ORYX at night"}.${check.more ? " More was found than is listed here." : ""}` : "Not compared yet. ORYX does it every night while an area is connected."}</p>
    <RunCheck company={company} /></div>
    <ListDataTable label="Differences" columns={columns} rows={check?.findings ?? []} getRowId={(row) => `${row.problem}:${row.kind}:${row.sourceId}`} loading={loading} error={problem} onRetry={() => void query.refetch()} emptyTitle={check ? "Daily work and the books agree" : "Nothing to show yet"} />
    {bringing ? <BringIn company={company} item={bringing} onClose={() => setBringing(null)} /> : null}</>;
}
