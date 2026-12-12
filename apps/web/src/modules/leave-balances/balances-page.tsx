import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { departmentApi, departmentAudit } from "@/modules/departments/departments";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { useAccess } from "@/shared/auth/use-access";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { balancesSchema, leaveBalanceApi, leaveBalancePermissions as keys, leaveRulesPermissions, type LeaveBalance } from "@/shared/leave/leave-balance-api";
import { PageHeader } from "@/shared/navigation/page-header";
import { usePageSearch } from "@/shared/search/page-search";

const schema = z.object({ department: z.object({ value: z.string(), label: z.string() }).nullable(), unconfirmed: z.boolean() });
type Filters = z.infer<typeof schema>;
const column = dataTableColumns<LeaveBalance>();
const none: LeaveBalance[] = [];
const root = "/hr/leave-balances";
const number = (name: "daysPerYear" | "allowed" | "used" | "waiting" | "balance", header: string) =>
  column.accessor(name, { header, size: 110, enableSorting: false, cell: ({ row }) => <span className={`tabular-nums ${name === "balance" ? "font-semibold" : ""} ${name === "balance" && row.original.balance < 0 ? "text-destructive" : ""}`}>{row.original[name]}</span> });
const columns = column.columns([
  column.accessor("employeeName", { header: "Employee", enableSorting: false, cell: ({ row }) => <span className="break-words"><span className="font-medium">{row.original.employeeName}</span>{row.original.staffNumber ? <span className="block text-muted-foreground">{row.original.staffNumber}</span> : null}</span> }),
  column.accessor((row) => row.department ?? "", { id: "department", header: "Department", enableSorting: false }),
  number("daysPerYear", "Days a year"), number("allowed", "Added so far"), number("used", "Approved"), number("waiting", "Waiting"), number("balance", "Days left"),
  column.accessor((row) => row.confirmed ? "" : "Not confirmed", { id: "confirmed", header: "", size: 120, enableSorting: false, cell: ({ row }) => row.original.confirmed ? null : <Badge variant="outline">Not confirmed</Badge> }),
  column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.employeeName}`}
    items={[{ id: "open", label: "View leave record", icon: Eye, to: `${root}/${encodeURIComponent(row.original.employeeId)}`, require: keys.view }]} /> }),
]);

/** This leave year's balance of every active employee. */
export function LeaveBalancesPage() {
  const navigate = useNavigate();
  const access = useAccess();
  const search = usePageSearch("leave balances");
  const form = useForm<Filters>({ resolver: zodResolver(schema), defaultValues: { department: null, unconfirmed: false } });
  const [department, unconfirmed] = useWatch({ control: form.control, name: ["department", "unconfirmed"] });
  const table = useServerTable({ resetKey: `${search}|${department?.value ?? ""}|${unconfirmed}` });
  const departments = departmentApi.useGetApiV1DepartmentQuery({ ...departmentAudit, page: 1, pageSize: 500 });
  const query = leaveBalanceApi.useLeaveBalancesQuery({ page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}), ...(department ? { departmentId: department.value } : {}), ...(unconfirmed ? { unconfirmedOnly: true } : {}) });
  const parsed = useMemo(() => query.currentData ? balancesSchema.safeParse(query.currentData.data) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : none;
  const fields: WizardField<Filters>[] = [
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "department", label: "Department", placeholder: "All departments", options: (departments.data?.data ?? []).flatMap((row) => row.id && row.name ? [{ value: row.id, label: row.name }] : []) },
    { type: InputTypes.SWITCH, name: "unconfirmed", label: "Only starting balances HR has not confirmed" },
  ];
  return <section className="page-fill">
    <PageHeader title="Leave balances" crumbs={[{ label: "Human resources" }, { label: "Leave balances" }]} actions={access.has(keys.open) ? <Button asChild size="sm"><Link to={`${root}/opening`}>Enter starting balances</Link></Button> : undefined} />
    <RulesNote allowed={access.has(leaveRulesPermissions.view)} />
    <FormWizard form={form} fields={fields} className="sm:grid-cols-2" />
    <ServerDataTable label="Leave balances" columns={columns} rows={rows} getRowId={(row) => row.employeeId} {...pageMeta(query.currentData, table, rows.length)}
      onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned balances the app could not read." : null} onRetry={() => { void query.refetch(); }}
      onRowOpen={(row) => { void navigate(`${root}/${encodeURIComponent(row.employeeId)}`); }}
      emptyTitle="No matching staff" emptyDescription="Change the filters or the search." />
  </section>;
}

/** Days are only given once the rules are saved. People who may see the rules are told when that has not happened. */
function RulesNote({ allowed }: { allowed: boolean }) {
  const query = leaveBalanceApi.useLeaveRulesQuery(undefined, { skip: !allowed });
  if (!query.data || query.data.saved) return null;
  return <p role="status" className="rounded-md border p-3 text-sm">No leave days are given yet, because the leave rules have not been saved. <Link to="/settings/leave-rules" className="underline">Open leave rules</Link></p>;
}
