import { useMemo, useState } from "react";
import { Eye } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { usePageSearch } from "@/shared/search/page-search";
import { AttentionBadge, attentionText } from "./attention";
import { contractKinds, contractPermissions as keys, contractsApi, contractsSchema, type ContractRow } from "@/shared/hr/contracts-api";

export const contractsRoot = "/hr/employment-contracts";
const column = dataTableColumns<ContractRow>();
const none: ContractRow[] = [];
const columns = column.columns([
  column.accessor("employeeName", { header: "Employee", enableSorting: false, cell: ({ row }) => <span className="break-words"><span className="font-medium">{row.original.employeeName}</span>{row.original.staffNumber ? <span className="block text-muted-foreground">{row.original.staffNumber}</span> : null}</span> }),
  column.accessor((row) => [row.designation, row.department].filter(Boolean).join(", "), { id: "post", header: "Position and department", enableSorting: false }),
  column.accessor((row) => row.kind === null ? "" : contractKinds[row.kind] ?? "Unknown", { id: "kind", header: "Contract", size: 150, enableSorting: false }),
  column.accessor((row) => formatDate(row.startDate) ?? "", { id: "start", header: "From", size: 120, enableSorting: false }),
  column.accessor((row) => row.kind === null ? "" : formatDate(row.endDate) ?? "No end date", { id: "end", header: "To", size: 120, enableSorting: false }),
  column.accessor((row) => row.confirmedOn ? `Confirmed ${formatDate(row.confirmedOn) ?? ""}` : row.probationEndDate ? `Until ${formatDate(row.probationEndDate) ?? ""}` : "", { id: "probation", header: "Probation", size: 170, enableSorting: false }),
  column.accessor(attentionText, { id: "attention", header: "Needs attention", enableSorting: false, cell: ({ row }) => <AttentionBadge row={row.original} /> }),
  column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.employeeName}`}
    items={[{ id: "open", label: "Open", icon: Eye, to: `${contractsRoot}/${encodeURIComponent(row.original.employeeId)}`, require: keys.view }]} /> }),
]);

/** Everyone who works here, the contract they are on and what is about to end. */
export function EmploymentContractsPage() {
  const navigate = useNavigate();
  const search = usePageSearch("employment contracts");
  const [filter, setFilter] = useState("Needs attention");
  const attention = filter === "Needs attention";
  const table = useServerTable({ resetKey: `${search}|${filter}` });
  const query = contractsApi.useEmploymentContractsQuery({ page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}), ...(attention ? { attentionOnly: true } : filter === "Everyone" ? {} : { hasContract: filter === "With contract" }) });
  const parsed = useMemo(() => query.currentData ? contractsSchema.safeParse(query.currentData.data) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : none;
  return <section className="page-fill">
    <PageHeader title="Employment contracts" crumbs={[{ label: "Human resources" }, { label: "Employment contracts" }]} actions={<div role="group" aria-label="People shown" className="flex gap-1">
      {["Needs attention", "Everyone", "With contract", "Without contract"].map((label) =>
        <Button key={label} size="sm" variant={filter === label ? "secondary" : "ghost"} aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</Button>)}</div>} />
    <ServerDataTable label="Employment contracts" columns={columns} rows={rows} getRowId={(row) => row.employeeId} {...pageMeta(query.currentData, table, rows.length)} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned contracts the app could not read." : null} onRetry={() => { void query.refetch(); }}
      onRowOpen={(row) => { void navigate(`${contractsRoot}/${encodeURIComponent(row.employeeId)}`); }}
      emptyTitle={attention ? "Nothing needs attention" : "No employees"} emptyDescription={attention ? "Contracts and probations that end soon are listed here." : "People who work here appear with their contract."} />
  </section>;
}
