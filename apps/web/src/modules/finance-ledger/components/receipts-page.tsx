import { useMemo, useState } from "react";
import { Plus, Undo2 } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useAccess } from "@/shared/auth/use-access";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { formatMoney } from "@/shared/procurement/price";
import { usePageSearch } from "@/shared/search/page-search";
import { useLedgerReceiptsQuery } from "../api/bank-api";
import { bankAccountsAccess } from "../lib/access";
import { methodLabel } from "../lib/bank";
import { decision, entryPath, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { receiptSchema, type Receipt } from "../lib/payments";
import { LedgerFrame, StatusBadge } from "./ledger-frame";
import { WaitingReceipts } from "./money-requests";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";
import { ReceiptDialog, ReturnedReceiptDialog } from "./receipt-dialogs";
import { ViewButtons } from "./view-buttons";

const column = dataTableColumns<Receipt>();

function ReceiptsTable({ company }: { company: LedgerCompany }) {
  const { has } = useAccess(); const entries = has(ledgerKeys.viewEntries); const search = usePageSearch("money received").trim(); const [returning, setReturning] = useState<Receipt | null>(null);
  const table = useServerTable({ pageSize: 20, resetKey: search });
  const query = useLedgerReceiptsQuery({ ...ledgerAudit.receipts, companyId: company.id, page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}) }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => column.columns([
    column.accessor("date", { header: "Date", size: 105, cell: ({ row }) => ledgerDate(row.original.date) }),
    column.accessor("party", { header: "From", size: 200, cell: ({ row: { original: receipt } }) => twoLines(<span className="font-medium">{receipt.party}</span>, receipt.reference) }),
    column.accessor("bankAccount", { header: "Into", size: 155, cell: ({ row: { original: receipt } }) => twoLines(receipt.bankAccount, methodLabel(receipt.method)) }),
    column.accessor("amount", { header: rightHead("Amount"), size: 130, cell: ({ row: { original: receipt } }) => rightCell(formatMoney(receipt.amount, receipt.currency.symbol)) }),
    column.accessor("entryNumber", { header: "Entry", size: 75, cell: ({ row: { original: receipt } }) => entries ? <Link className="underline" to={entryPath(receipt.entryId, company.id)}>{receipt.entryNumber}</Link> : receipt.entryNumber }),
    column.accessor((receipt) => receipt.returnedOn ?? "", { id: "state", header: "Status", size: 155, cell: ({ row: { original: receipt } }) => <div className="whitespace-normal"><StatusBadge status={receipt.returnedOn ? decision.rejected : decision.approved} label={receipt.returnedOn ? "Went back" : "Received"} />{receipt.returnedOn ? <div className="break-words text-xs text-muted-foreground">{ledgerDate(receipt.returnedOn)}: {receipt.returnReason}</div> : null}</div> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: receipt } }) => <TableMenu label={`Actions for the money from ${receipt.party}, ${receipt.reference ?? ledgerDate(receipt.date)}`} items={receipt.returnedOn ? [] : [{ id: "return", label: "The money went back", icon: Undo2, destructive: true, require: ledgerKeys.returnReceipt, onSelect: () => setReturning(receipt) }]} /> }),
  ]), [company.id, entries]);
  return <><PagedTable label="Money received" query={query} schema={receiptSchema} table={table} columns={columns} unread="The money received could not be read." empty={search ? "Nothing matches" : "No money received yet"} />
    {returning ? <ReturnedReceiptDialog company={company} receipt={returning} onClose={() => setReturning(null)} /> : null}</>;
}

const views = [{ view: "received", label: "Received", key: ledgerKeys.viewReceipts }, { view: "waiting", label: "For a second person", key: ledgerKeys.viewWaitingReceipts }] as const;
function Receipts({ company }: { company: LedgerCompany }) {
  const { has } = useAccess(); const [params] = useSearchParams(); const allowed = views.filter((item) => has(item.key)); const view = allowed.find((item) => item.view === params.get("view")) ?? allowed[0]; if (!view) return null;
  return <>{allowed.length > 1 ? <ViewButtons label="Show" views={allowed} current={view.view} /> : null}{view.view === "waiting" ? <WaitingReceipts company={company} /> : <ReceiptsTable company={company} />}</>;
}

export function ReceiptsPage() {
  const [adding, setAdding] = useState(false); const { can } = useAccess(); const accounts = can(bankAccountsAccess);
  return <LedgerFrame title="Money received" description="What customers paid into the company's bank accounts. Match it with their invoices under Open items." keepView
    action={() => accounts ? <PermissionGuard require={ledgerKeys.recordReceipt}><Button size="sm" onClick={() => setAdding(true)}><Plus />Money received</Button></PermissionGuard> : null}>
    {(company) => <><Receipts key={company.id} company={company} />{adding ? <ReceiptDialog company={company} onClose={() => setAdding(false)} /> : null}</>}
  </LedgerFrame>;
}
