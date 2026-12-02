import { useMemo, useState } from "react";
import { Printer, Rows3, Package } from "lucide-react";
import { DropdownButton } from "@/shared/actions";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { useAccess } from "@/shared/auth/use-access";
import { ServerDataTable, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePageSearch } from "@/shared/search/page-search";
import { useListIssuedBmrRecordsQuery } from "../api/issued-bmr-api";
import { issuedBmrAudit, issuedBmrPermissions } from "../lib/access";
import { issuedBmrPageSchema } from "../schemas/issued-bmr";
import { IssuedBmrActionDialog } from "./issued-bmr-action-dialog";
import { IssuedFiltersBar } from "./issued-filters";
import { IssuedRegisterPrint, type RegisterLayout } from "./issued-register-print";
import { useProductionDepartments } from "@/shared/reference-data/use-production-departments";
import { filterArgs, filterProblem, noFilters, type IssuedFilters } from "../lib/filters";

import { issuedBmrColumns, type IssuedBmrAction } from "./issued-bmr-columns";

export function IssuedBmrPage() {
  const [action, setAction] = useState<IssuedBmrAction | null>(null);
  const [filters, setFilters] = useState<IssuedFilters>(noFilters);
  const [printing, setPrinting] = useState<RegisterLayout | null>(null);
  const departments = useProductionDepartments();
  const user = useCurrentUser();
  const { has } = useAccess();
  const ownDepartment = user?.departmentType === 0 && !has(issuedBmrPermissions.viewAcrossDepartments)
    ? user.department : null;
  const writeDepartment = user?.departmentType === 0 ? user.department : null;
  const search = usePageSearch("issued BMRs");
  const problem = filterProblem(filters);
  const table = useServerTable({ pageSize: 50, resetKey: `${search}|${filters.departmentId}|${filters.from}|${filters.to}` });
  const query = useListIssuedBmrRecordsQuery({ ...issuedBmrAudit, page: table.page, pageSize: table.pageSize, searchQuery: search, ...filterArgs(filters) }, { skip: Boolean(problem) });
  const parsed = useMemo(() => query.currentData ? issuedBmrPageSchema.safeParse(query.currentData) : null, [query.currentData]);
  const rows = useMemo(() => parsed?.success ? parsed.data.data : [], [parsed]);
  const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => issuedBmrColumns(writeDepartment, setAction), [writeDepartment]);
  const close = () => setAction(null);
  return <section className="page-fill">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="space-y-1"><h1 className="text-xl font-semibold">Issued BMR records</h1>
        <p className="text-sm text-muted-foreground">Already-issued product batches. Correct batch-number typos or request an approved date revision.</p></div>
      <DropdownButton label="Print" icon={Printer} disabled={Boolean(problem)} items={[
        { id: "register", label: "Issued BMR & BPR register", icon: Rows3, require: issuedBmrPermissions.print, onSelect: () => setPrinting("register") },
        { id: "by-product", label: "Issued by product", icon: Package, require: issuedBmrPermissions.print, onSelect: () => setPrinting("byProduct") },
      ]} />
    </div>
    <IssuedFiltersBar filters={filters} departments={departments} ownDepartment={ownDepartment} onChange={setFilters} />
    <ServerDataTable label="Issued BMR records" columns={columns} rows={rows} getRowId={row => row.id}
      page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={!query.currentData && query.isFetching} refreshing={Boolean(query.currentData) && query.isFetching} onRetry={() => void query.refetch()}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned issued BMR records the app could not read." : null}
      emptyTitle="No issued BMRs found" emptyDescription={search.trim() ? "Search by batch number, product code or name." : "BMRs appear here after issue to production."} />
    {action ? <IssuedBmrActionDialog action={action} writeDepartment={writeDepartment} onClose={close} /> : null}
    {printing ? <IssuedRegisterPrint layout={printing} filters={filters} search={search} onClose={() => setPrinting(null)}
      department={ownDepartment ?? departments.find((item) => item.value === filters.departmentId)?.label ?? null} /> : null}
  </section>;
}
