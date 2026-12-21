import { useMemo } from "react";
import { Eye } from "lucide-react";
import { useNavigate } from "react-router";
import { PackSize } from "@/modules/finished-goods-notes/components/note-columns";
import { divisions, useGetApiV1ProductionScheduleApprovedProductsQuery, type DivisionId } from "@/modules/finished-goods-notes/notes";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { NonBetaDepartmentFilter, useNonBetaDepartment } from "@/shared/departments/non-beta-department-filter";
import { Tabs, useTabParam } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePageSearch } from "@/shared/search/page-search";
import { approvedProductPath, approvedRowsSchema, audit, viewPermission, type ApprovedProduct, type Quantity } from "../approved-products";
import { PackTotalCell } from "./pack-total";

const column = dataTableColumns<ApprovedProduct>();
const quantity = (id: Quantity, header: string) => column.display({ id, header, size: 150, cell: ({ row }) => <PackTotalCell total={row.original[id]} /> });
const columns = column.columns([
  column.accessor("name", { header: "Product", cell: ({ row }) => <div className="min-w-0"><div className="break-words font-medium">{row.original.name}</div><div className="text-xs text-muted-foreground">{row.original.code ?? "No code"}</div></div> }),
  column.accessor((row) => row.packing ?? "", { id: "packing", header: "Pack Size", size: 150, cell: ({ row }) => <PackSize packing={row.original.packing} perShipper={row.original.perShipper} /> }),
  quantity("sent", "Total Transferred to date"), quantity("received", "Total Received to date"), quantity("physical", "Onsite"), quantity("reserved", "Reserved"), quantity("available", "Available"),
  column.display({ id: "actions", header: TableMenuHeader, size: 56, enableHiding: false, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.name}${row.original.packing ? `, ${row.original.packing}` : ""}`} items={[
    { id: "view", label: "View Details", icon: Eye, require: viewPermission, to: approvedProductPath(row.original.id) },
  ]} /> }),
]);

/** Finished products the store holds, per packing style, by division. */
export function ApprovedProductsPage() {
  const navigate = useNavigate();
  const search = usePageSearch("approved products");
  const [active, select] = useTabParam<DivisionId>(divisions, "beta", "division");
  const division = divisions.find((item) => item.id === active) ?? divisions[0];
  const [department, setDepartment] = useNonBetaDepartment(division.value);
  const query = useGetApiV1ProductionScheduleApprovedProductsQuery({ ...audit });
  const parsed = useMemo(() => query.data ? approvedRowsSchema.safeParse(query.data) : null, [query.data]);
  // The server sends every product at once, so the division, the department and the search narrow them here.
  const rows = useMemo(() => { const needle = search.trim().toLowerCase(); return (parsed?.success ? parsed.data : []).filter((row) => (row.division === null || row.division === division.value) && (!department || row.departmentId === department)
    && (!needle || `${row.name} ${row.code ?? ""} ${row.packing ?? ""}`.toLowerCase().includes(needle))); }, [parsed, division.value, department, search]);
  return <section className="page-fill">
    <div><p className="eyebrow">FG WAREHOUSE</p><h1 className="text-xl font-semibold">Approved Products</h1></div>
    <Tabs label="Division" tabs={divisions} active={active} onSelect={select}>
      <div className="space-y-3">
      <NonBetaDepartmentFilter division={division.value} value={department} onChange={setDepartment} />
      <ClientDataTable label={`${division.label} approved products`} columns={columns} rows={rows} getRowId={(row) => row.key} fill loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()}
        onRowOpen={(row) => void navigate(approvedProductPath(row.id))} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned products the app could not read." : null}
        emptyTitle={search.trim() ? "No products match this search" : `No approved ${division.label} products`} emptyDescription={search.trim() ? "Search by product, code or packing style." : "A product appears here once the store confirms receipt of its transfer."} />
      </div>
    </Tabs>
  </section>;
}
