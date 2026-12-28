import { useMemo, useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { useCostCentresQuery } from "../api/budget-api";
import { useRead } from "../hooks/use-read";
import { costCentreSchema, type CostCentre } from "../lib/budgets";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { CostCentreDialog } from "./cost-centre-dialog";
import { LedgerFrame } from "./ledger-frame";
import { twoLines } from "./paged-table";

const column = dataTableColumns<CostCentre>(); const schema = costCentreSchema.array();

function CentresTable({ company }: { company: LedgerCompany }) {
  const [editing, setEditing] = useState<CostCentre | null>(null);
  const query = useCostCentresQuery({ ...ledgerAudit.costCentres, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const { data, problem } = useRead(query, schema, "The cost centres could not be read.");
  const columns = useMemo(() => column.columns([
    column.accessor("code", { header: "Code", size: 110 }),
    column.accessor("name", { header: "Name", size: 240, cell: ({ row }) => twoLines(row.original.name) }),
    column.accessor((row) => row.department ?? "", { id: "department", header: "Department", size: 210, cell: ({ row }) => twoLines(row.original.department ?? "–") }),
    column.accessor((row) => row.manager ?? "", { id: "manager", header: "Manager", size: 180, cell: ({ row }) => twoLines(row.original.manager ?? "–") }),
    column.accessor((row) => row.isClosed ? "Closed" : "Open", { id: "state", header: "State", size: 90, cell: ({ row }) => <Badge variant={row.original.isClosed ? "outline" : "default"}>{row.original.isClosed ? "Closed" : "Open"}</Badge> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: centre } }) => <TableMenu label={`Actions for ${centre.code}`} items={[{ id: "edit", label: "Edit", icon: Pencil, require: ledgerKeys.editCostCentre, onSelect: () => setEditing(centre) }]} /> }),
  ]), []);
  return <><ClientDataTable label="Cost centres" columns={columns} rows={data ?? []} getRowId={(row) => row.id} loading={query.isLoading} error={problem} onRetry={() => void query.refetch()} emptyTitle="No cost centres yet" emptyDescription="They are optional. Entries post without them." />
    {editing ? <CostCentreDialog company={company} centre={editing} onClose={() => setEditing(null)} /> : null}</>;
}

export function CostCentresPage() {
  const [adding, setAdding] = useState(false);
  return <LedgerFrame title="Cost centres" description="Parts of the company that income and costs are counted for. Entry lines, expenses and pay can name one, and a budget can be set for each."
    action={() => <PermissionGuard require={ledgerKeys.createCostCentre}><Button size="sm" onClick={() => setAdding(true)}><Plus />New cost centre</Button></PermissionGuard>}>
    {(company) => <><CentresTable key={company.id} company={company} />{adding ? <CostCentreDialog company={company} centre={null} onClose={() => setAdding(false)} /> : null}</>}
  </LedgerFrame>;
}
