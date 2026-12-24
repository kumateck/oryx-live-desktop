import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useAccess } from "@/shared/auth/use-access";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { formatMoney } from "@/shared/procurement/price";
import { useBankTransfersQuery } from "../api/bank-api";
import { bankAccountsAccess } from "../lib/access";
import { entryPath, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { transferSchema, type Transfer } from "../lib/payments";
import { LedgerFrame } from "./ledger-frame";
import { WaitingTransfers } from "./money-requests";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";
import { TransferDialog } from "./receipt-dialogs";
import { ViewButtons } from "./view-buttons";

const column = dataTableColumns<Transfer>();

function TransfersTable({ company }: { company: LedgerCompany }) {
  const { has } = useAccess(); const entries = has(ledgerKeys.viewEntries); const table = useServerTable({ pageSize: 20 });
  const query = useBankTransfersQuery({ ...ledgerAudit.transfers, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => { const day = (id: string, value: string) => entries ? <Link className="underline" to={entryPath(id, company.id)}>{ledgerDate(value)}</Link> : ledgerDate(value); return column.columns([
    column.accessor("from", { header: "From", size: 160, cell: ({ row: { original: transfer } }) => twoLines(<span className="font-medium">{transfer.from}</span>, day(transfer.sentEntryId, transfer.sentOn)) }),
    column.accessor("sentAmount", { header: rightHead("Left"), size: 130, cell: ({ row: { original: transfer } }) => rightCell(formatMoney(transfer.sentAmount, transfer.sentCurrency.symbol)) }),
    column.accessor("to", { header: "To", size: 160, cell: ({ row: { original: transfer } }) => twoLines(<span className="font-medium">{transfer.to}</span>, day(transfer.receivedEntryId, transfer.receivedOn)) }),
    column.accessor("receivedAmount", { header: rightHead("Arrived"), size: 130, cell: ({ row: { original: transfer } }) => rightCell(formatMoney(transfer.receivedAmount, transfer.receivedCurrency.symbol)) }),
    column.accessor((transfer) => transfer.reference ?? "", { id: "reference", header: "Reference", size: 150, cell: ({ row }) => twoLines(row.original.reference ?? "–") }),
    column.accessor((transfer) => transfer.createdBy ?? "", { id: "by", header: "Recorded by", size: 135, cell: ({ row }) => twoLines(row.original.createdBy ?? "–") }),
  ]); }, [company.id, entries]);
  return <PagedTable label="Transfers" query={query} schema={transferSchema} table={table} columns={columns} unread="The transfers could not be read." empty="No transfers yet" />;
}

const views = [{ view: "posted", label: "Transfers", key: ledgerKeys.viewTransfers }, { view: "waiting", label: "For a second person", key: ledgerKeys.viewWaitingTransfers }] as const;
function Transfers({ company }: { company: LedgerCompany }) {
  const { has } = useAccess(); const [params] = useSearchParams(); const allowed = views.filter((item) => has(item.key)); const view = allowed.find((item) => item.view === params.get("view")) ?? allowed[0]; if (!view) return null;
  return <>{allowed.length > 1 ? <ViewButtons label="Show" views={allowed} current={view.view} /> : null}{view.view === "waiting" ? <WaitingTransfers company={company} /> : <TransfersTable company={company} />}</>;
}

export function TransfersPage() {
  const [adding, setAdding] = useState(false); const { can } = useAccess(); const accounts = can(bankAccountsAccess);
  return <LedgerFrame title="Bank transfers" description="Money moved between the company's own bank accounts, with the days it left and arrived." keepView
    action={() => accounts ? <PermissionGuard require={ledgerKeys.recordTransfer}><Button size="sm" onClick={() => setAdding(true)}><Plus />New transfer</Button></PermissionGuard> : null}>
    {(company) => <><Transfers key={company.id} company={company} />{adding ? <TransferDialog company={company} onClose={() => setAdding(false)} /> : null}</>}
  </LedgerFrame>;
}
