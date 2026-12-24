import { useMemo, useState } from "react";
import { Plus, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ClientDataTable, dataTableColumns, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMonthYear } from "@/shared/format/dates";
import { useSearchParams } from "react-router";
import { useApproveGroupRateMutation, useGroupInflationQuery, useGroupRatesQuery, useRejectGroupRateMutation } from "../api/group-api";
import { useRead } from "../hooks/use-read";
import { groupRateSchema, groupRateText, inflationSchema, type FinanceGroup, type GroupRate, type Inflation } from "../lib/groups";
import { currencyName, decision, ledgerAudit, ledgerDate, ledgerKeys } from "../lib/ledger";
import { GroupFrame } from "./group-frame";
import { GroupRateDialog, InflationDialog } from "./group-rate-dialogs";
import { PagedTable, twoLines } from "./paged-table";
import { DecisionDialog, DecisionState, decisionItems, type Step } from "./setup-decision";
import { ViewButtons } from "./view-buttons";

const views = [{ view: "rates", label: "Rates" }, { view: "inflation", label: "Very high inflation" }] as const;
const column = dataTableColumns<GroupRate>(); const answer = dataTableColumns<Inflation & { id: string }>();
const keys = { approve: ledgerKeys.approveGroupRate, reject: ledgerKeys.rejectGroupRate };
const when = (rate: GroupRate) => rate.kind === 0 ? ledgerDate(rate.date) : `Average of ${formatMonthYear(rate.date) ?? rate.date}`;

function Rates({ group }: { group: FinanceGroup }) {
  const me = useCurrentUser(); const table = useServerTable({ pageSize: 20, resetKey: group.id }); const [deciding, setDeciding] = useState<{ rate: GroupRate; step: Step } | null>(null);
  const query = useGroupRatesQuery({ ...ledgerAudit.groupRates, groupId: group.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const [approve] = useApproveGroupRateMutation(); const [reject] = useRejectGroupRateMutation();
  const columns = useMemo(() => column.columns([
    column.accessor("date", { header: "For", size: 170, cell: ({ row }) => when(row.original) }), column.accessor("rate", { header: "Rate", size: 270, cell: ({ row }) => twoLines(groupRateText(row.original)) }),
    column.accessor((rate) => rate.source ?? "", { id: "source", header: "Source", size: 190, cell: ({ row: { original: rate } }) => twoLines(rate.source ?? "–", rate.createdBy ? `Entered by ${rate.createdBy}` : null) }),
    column.accessor("status", { header: "Status", size: 190, cell: ({ row }) => <DecisionState row={row.original} me={me?.id} /> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: rate } }) => rate.status === decision.waiting ? <TableMenu label={`Actions for ${when(rate)}, ${groupRateText(rate)}`} items={decisionItems(rate, me?.id, keys, (step) => setDeciding({ rate, step }))} /> : null }),
  ]), [me?.id]);
  const save = async (rate: GroupRate, reason: string | null) => {
    const base = { ...ledgerAudit.groupRates, groupId: group.id, id: rate.id }; const result = reason === null ? await approve(base) : await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } });
    return "error" in result && result.error ? apiErrorMessage(result.error) : null;
  };
  return <><PagedTable label="Group rates" query={query} schema={groupRateSchema} table={table} columns={columns} unread="The group rates could not be read." empty="No group rates yet" />
    {deciding ? <DecisionDialog step={deciding.step} title={`${when(deciding.rate)}: ${groupRateText(deciding.rate)}`} what="Combined statements use it at once, and it cannot change afterwards." rejected="Another rate can then be entered." keys={keys} save={(reason) => save(deciding.rate, reason)} onClose={() => setDeciding(null)} /> : null}</>;
}

function Answers({ group }: { group: FinanceGroup }) {
  const query = useGroupInflationQuery({ ...ledgerAudit.groupRates, groupId: group.id }, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, inflationSchema.array(), "The answers could not be read.");
  const columns = useMemo(() => answer.columns([
    answer.accessor("year", { header: "Year", size: 80 }), answer.accessor((item) => currencyName(item.currency), { id: "currency", header: "Currency", size: 200 }), answer.accessor("veryHigh", { header: "Very high inflation", size: 150, cell: ({ row }) => row.original.veryHigh ? "Yes" : "No" }),
    answer.accessor((item) => item.reason ?? "", { id: "reason", header: "Reason", size: 330, cell: ({ row: { original: item } }) => twoLines(item.reason ?? "–", `${item.decidedBy ?? "–"}, ${ledgerDate(item.decidedAt)}`) }),
  ]), []);
  return <ClientDataTable label="Very high inflation" columns={columns} rows={(data ?? []).map((item) => ({ ...item, id: `${item.currency.id}:${item.year}` }))} getRowId={(row) => row.id} loading={query.isLoading} error={problem} onRetry={() => void query.refetch()} emptyTitle="No answers yet" emptyDescription="Combined statements can be published once every other currency has an answer for the year." />;
}

/** The rates books in another currency are translated with. The companies' own rates are not used. */
export function GroupRatesPage() {
  const [open, setOpen] = useState<"rate" | "inflation" | null>(null); const [params] = useSearchParams(); const view = params.get("view") === "inflation" ? "inflation" : "rates"; const close = () => setOpen(null);
  return <GroupFrame title="Group rates" description="Balances use the rate of the last day, income and costs the average of their month, and a bought share the rate of its day."
    action={() => view === "rates" ? <PermissionGuard require={ledgerKeys.createGroupRate}><Button size="sm" onClick={() => setOpen("rate")}><Plus />New rate</Button></PermissionGuard>
      : <PermissionGuard require={ledgerKeys.decideInflation}><Button size="sm" onClick={() => setOpen("inflation")}><Scale />Answer for a year</Button></PermissionGuard>}>
    {(group) => <><ViewButtons label="Show" views={views} current={view} />{view === "rates" ? <Rates group={group} /> : <Answers group={group} />}
      {open === "rate" ? <GroupRateDialog group={group} onClose={close} /> : open === "inflation" ? <InflationDialog group={group} onClose={close} /> : null}</>}
  </GroupFrame>;
}
