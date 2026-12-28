import { useMemo } from "react";
import { Plus } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { usePageSearch } from "@/shared/search/page-search";
import { formatMoney } from "@/shared/procurement/price";
import { useDealingsQuery } from "../api/group-api";
import { newDealingAccess } from "../lib/access";
import { dealingName, dealingPath, dealingState, dealingStatus, dealingSummarySchema, directionLabel, kindLabel, settles, type DealingSummary } from "../lib/dealings";
import { ledgerAudit, ledgerDate, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { DealingBadge } from "./dealing-parts";
import { LedgerFrame } from "./ledger-frame";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";
import { ViewButtons } from "./view-buttons";

const views = [{ view: "all", label: "All", filter: {} }, { view: "sent", label: "Sent", filter: { status: dealingStatus.sent } }, { view: "open", label: "Not paid yet", filter: { open: true } }, { view: "disputed", label: "Disputed", filter: { status: dealingStatus.disputed } }, { view: "waiting", label: "Awaiting approval", filter: { status: dealingStatus.waiting } }] as const;
const column = dataTableColumns<DealingSummary>();
const columns = column.columns([
  column.accessor("number", { header: "Number", size: 75, cell: ({ row }) => <span className="font-medium">{dealingName(row.original.number)}</span> }), column.accessor("date", { header: "Date", size: 100, cell: ({ row }) => ledgerDate(row.original.date) }),
  column.accessor("description", { header: "What it is", size: 175, cell: ({ row: { original: item } }) => twoLines(item.description, [kindLabel(item.kind), item.document].filter(Boolean).join(" · ")) }),
  column.accessor("otherCompany", { header: "Other company", size: 165, cell: ({ row: { original: item } }) => twoLines(item.otherCompany, directionLabel(item)) }),
  column.accessor("amount", { header: rightHead("Amount"), size: 110, cell: ({ row: { original: item } }) => rightCell(formatMoney(item.amount, item.currency.symbol)) }),
  column.accessor("open", { header: rightHead("Open"), size: 105, cell: ({ row: { original: item } }) => rightCell(settles(item.kind) || item.status !== dealingStatus.accepted ? "–" : formatMoney(item.open, item.currency.symbol)) }),
  column.accessor((item) => dealingState(item), { id: "state", header: "Status", size: 140, cell: ({ row }) => <DealingBadge item={row.original} /> }),
]);

function Dealings({ company }: { company: LedgerCompany }) {
  const navigate = useNavigate(); const [params] = useSearchParams(); const view = views.find((item) => item.view === params.get("view")) ?? views[0]; const search = usePageSearch("dealings");
  const table = useServerTable({ pageSize: 20, resetKey: `${view.view}:${search}` }); const filter = useMemo(() => ({ ...view.filter, ...(search ? { searchQuery: search } : {}) }), [search, view]);
  const query = useDealingsQuery({ ...ledgerAudit.dealings, companyId: company.id, page: table.page, pageSize: table.pageSize, ...filter }, { refetchOnMountOrArgChange: true });
  return <><ViewButtons label="Show" views={views} current={view.view} /><PagedTable label="Dealings with group companies" query={query} schema={dealingSummarySchema} table={table} columns={columns} unread="The dealings could not be read." empty="No dealings here" onRowOpen={(item) => void navigate(dealingPath(company.id, item.id))} /></>;
}

/** What a company does with others of its group. Both books take their side together, once both companies agree. */
export function DealingsPage() {
  return <LedgerFrame title="Group dealings" description="One document for both companies. It is posted in both books at once, when the other company accepts, so what one is owed is always what the other owes." keepView
    action={(company) => <PermissionGuard require={newDealingAccess}><Button size="sm" asChild><Link to={ledgerPath("group-dealings/new", company.id)}><Plus />New dealing</Link></Button></PermissionGuard>}>{(company) => <Dealings key={company.id} company={company} />}</LedgerFrame>;
}
