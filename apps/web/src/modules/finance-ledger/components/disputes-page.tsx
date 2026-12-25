import { useMemo, useState } from "react";
import { CheckCheck, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { TableMenu } from "@/shared/actions";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { formatMoney } from "@/shared/procurement/price";
import { usePageSearch } from "@/shared/search/page-search";
import { useDisputesQuery } from "../api/credit-api";
import { useRead } from "../hooks/use-read";
import { disputeOutcomeLabel, disputesSchema, type Dispute } from "../lib/credit";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { OwnerDialog, SettleDialog } from "./dispute-dialogs";
import { RowsSkeleton } from "./figures";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { rightCell, rightHead, twoLines } from "./paged-table";

const column = dataTableColumns<Dispute>();

function Disputes({ company }: { company: LedgerCompany }) {
  const search = usePageSearch("disputes").trim().toLowerCase(); const [settledToo, setSettledToo] = useState(false); const [acting, setActing] = useState<{ row: Dispute; step: "owner" | "settle" } | null>(null);
  const query = useDisputesQuery({ ...ledgerAudit.disputes, companyId: company.id }, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, disputesSchema, "The disputes could not be read.");
  const rows = useMemo(() => (data?.rows ?? []).filter((row) => (settledToo || row.status === 0) && [row.customer, row.document ?? "", row.owner ?? ""].some((value) => value.toLowerCase().includes(search))), [data, settledToo, search]);
  const columns = useMemo(() => column.columns([
    column.accessor("customer", { header: "Invoice", size: 170, cell: ({ row: { original: row } }) => twoLines(<span className="font-medium">{row.document ?? "–"}</span>, row.customer) }),
    column.accessor("amount", { header: rightHead("Disputed"), size: 120, cell: ({ row: { original: row } }) => rightCell(twoLines(formatMoney(row.amount, row.currency.symbol), `${formatMoney(row.open, row.currency.symbol)} open`)) }),
    column.accessor("openedOn", { header: "Since", size: 95, cell: ({ row }) => ledgerDate(row.original.openedOn) }), column.accessor("reason", { header: "What the customer says", size: 200, cell: ({ row }) => twoLines(row.original.reason) }),
    column.accessor((row) => row.owner ?? "", { id: "owner", header: "Looked after by", size: 110, cell: ({ row }) => twoLines(row.original.owner ?? "–") }),
    column.accessor("status", { header: "Status", size: 140, cell: ({ row: { original: row } }) => row.status === 0 ? <Badge variant="secondary">Open</Badge> : twoLines(<Badge>{disputeOutcomeLabel(row.outcome)}</Badge>, `${row.settledOn ? `${ledgerDate(row.settledOn)}. ` : ""}${row.outcomeText ?? ""}`) }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: row } }) => <TableMenu label={`Actions for the dispute on ${row.document ?? "an invoice"}`} items={row.status === 0 ? [{ id: "settle", label: "Settle", icon: CheckCheck, require: ledgerKeys.settleDispute, onSelect: () => setActing({ row, step: "settle" }) }, { id: "owner", label: "Give to someone else", icon: UserRound, require: ledgerKeys.assignDispute, onSelect: () => setActing({ row, step: "owner" }) }] : []} /> }),
  ]), []);
  if (problem) return <ProblemNote message={problem} onRetry={() => void query.refetch()} />;
  if (!data) return <RowsSkeleton label="Loading disputes" />;
  return <><div className="flex items-center gap-2"><Checkbox id="settled-disputes" checked={settledToo} onCheckedChange={(checked) => setSettledToo(checked === true)} /><Label htmlFor="settled-disputes">Show settled disputes too</Label></div>
    <ClientDataTable label="Disputes" columns={columns} rows={rows} getRowId={(row) => row.id} refreshing={query.isFetching} emptyTitle={search ? "Nothing matches this search" : "No open disputes"} emptyDescription="Open one from an invoice under Open Items." />
    {acting?.step === "settle" ? <SettleDialog company={company} dispute={acting.row} onClose={() => setActing(null)} /> : null}{acting?.step === "owner" ? <OwnerDialog company={company} dispute={acting.row} people={data.people} onClose={() => setActing(null)} /> : null}</>;
}

/** Invoices a customer disagrees with, who looks after each, and how it ended. */
export function DisputesPage() {
  return <LedgerFrame title="Disputes" description="Invoices that customers disagree with. Open one from an invoice under Open Items.">{(company) => <Disputes key={company.id} company={company} />}</LedgerFrame>;
}
