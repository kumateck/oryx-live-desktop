import { useMemo } from "react";
import { Eraser, FileText, History, Link2, MessageSquareWarning } from "lucide-react";
import { useNavigate } from "react-router";
import { TableMenu } from "@/shared/actions";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { useItems } from "../hooks/use-open-items";
import { entriesAccess } from "../lib/access";
import { entryPath, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { itemName, notNamed, openItemSchema, type ItemChoice, type OpenItem } from "../lib/open-items";
import type { ItemStep } from "./open-items-page";

const column = dataTableColumns<OpenItem>();

/** The items of one name as they stood on a day, the oldest due first. */
export function ItemsTable({ company, choice, party, onStep }: { company: LedgerCompany; choice: ItemChoice; party: string; onStep: (step: ItemStep) => void }) {
  const navigate = useNavigate();
  const { view, asOf, settledToo } = choice;
  const table = useServerTable({ pageSize: 20, resetKey: `${view.view}|${asOf}|${party}|${String(settledToo)}` });
  const query = useItems(company, view, { asOf, settledToo, page: table.page, pageSize: table.pageSize, ...(party === notNamed ? { unnamed: true } : { partyId: party }) });
  const parsed = useMemo(() => query.currentData ? openItemSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => {
    const ledger = company.ledgerCurrency;
    const both = (item: OpenItem, own: number, amount: number) => <div className="text-right tabular-nums"><div>{formatMoney(own, item.currency.symbol)}</div>{item.currency.id === ledger.id ? null : <div className="text-xs text-muted-foreground">{formatMoney(amount, ledger.symbol)}</div>}</div>;
    const right = (label: string) => <div className="text-right">{label}</div>;
    return column.columns([
      column.accessor("date", { header: "Date", size: 95, cell: ({ row }) => ledgerDate(row.original.date) }),
      column.accessor((item) => itemName(item), { id: "document", header: "Document", size: 240, cell: ({ row: { original: item } }) => <div className="whitespace-normal break-words"><div className="font-medium">{item.isDocument ? view.document : "Payment or credit"} {itemName(item)}</div><div className="text-xs text-muted-foreground">{item.description}{view.view === "suppliers" ? ` · ${item.accountName}` : ""}</div></div> }),
      column.accessor((item) => item.dueDate ?? "", { id: "due", header: "Due", size: 120, cell: ({ row: { original: item } }) => item.dueDate ? <div><div>{ledgerDate(item.dueDate)}</div>{item.daysLate > 0 ? <div className="text-xs text-destructive">{item.daysLate} {item.daysLate === 1 ? "day" : "days"} late</div> : null}</div> : "–" }),
      column.accessor("amount", { header: () => right("Amount"), size: 125, cell: ({ row: { original: item } }) => both(item, item.currencyAmount, item.amount) }),
      column.accessor("open", { header: () => right("Still open"), size: 125, cell: ({ row: { original: item } }) => item.open === 0 ? <div className="text-right text-muted-foreground">Settled</div> : both(item, item.currencyOpen, item.open) }),
      column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: item } }) => <TableMenu label={`Actions for ${itemName(item)}`} items={[
        ...(item.open === 0 ? [] : [{ id: "match", label: item.isDocument ? "Match with a payment or credit" : `Match with ${view.documents}`, icon: Link2, require: ledgerKeys.matchItems, onSelect: () => onStep({ kind: "match", item }) }]),
        ...(view.view === "customers" && item.isDocument && item.open !== 0 ? [{ id: "dispute", label: "The customer disputes it", icon: MessageSquareWarning, require: ledgerKeys.createDispute, onSelect: () => onStep({ kind: "dispute", item }) }, { id: "write-off", label: "Ask to write it off", icon: Eraser, require: ledgerKeys.createWriteOff, onSelect: () => onStep({ kind: "write-off", item }) }] : []),
        { id: "history", label: "See what it was matched with", icon: History, require: view.key, onSelect: () => onStep({ kind: "history", item }) },
        { id: "entry", label: "Open the entry", icon: FileText, require: entriesAccess, onSelect: () => void navigate(entryPath(item.entryId, company.id)) },
      ]} /> }),
    ]);
  }, [company, view, onStep, navigate]);
  // The name comes with the items; until they arrive the heading waits.
  const name = party === notNamed ? "Not named" : rows[0]?.party;
  return <>{name ? <h2 className="text-lg font-semibold break-words">{name}</h2> : null}
    <ServerDataTable label="Items" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The items could not be read." : null}
      emptyTitle={settledToo ? "No items up to this day" : "Nothing is open on this day"} /></>;
}
