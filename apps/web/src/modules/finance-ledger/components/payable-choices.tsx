import { createContext, useContext, useMemo, useState } from "react";
import { Hand } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { TableMenu } from "@/shared/actions";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { formatMoney } from "@/shared/procurement/price";
import { usePageSearch } from "@/shared/search/page-search";
import { usePaymentChoicesQuery } from "../api/bank-api";
import type { usePaymentChoice } from "../hooks/use-payment-choice";
import { methodNumber } from "../lib/bank";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { choiceName, choiceSchema, type PayableChoice } from "../lib/payments";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";
import { HoldBillDialog } from "./payment-holds";

const column = dataTableColumns<PayableChoice>();
type Choice = Pick<ReturnType<typeof usePaymentChoice>, "parts" | "toggle" | "setAmount" | "remove">;
/** The amounts live here and not in the columns: new columns would build the boxes again and lose the cursor after every key. */
const Choosing = createContext<Choice>({ parts: [], toggle: () => {}, setAmount: () => {}, remove: () => {} });

function ChooseCell({ bill }: { bill: PayableChoice }) {
  const { parts, toggle } = useContext(Choosing); const ticked = parts.some((part) => part.choice.id === bill.id);
  return <Checkbox aria-label={`Pay ${choiceName(bill)} of ${bill.party ?? "no name"}`} checked={ticked} disabled={!ticked && (bill.blocked !== null || bill.available <= 0)} onCheckedChange={() => toggle(bill)} />;
}
function AmountCell({ bill }: { bill: PayableChoice }) {
  const { parts, setAmount } = useContext(Choosing); const part = parts.find((now) => now.choice.id === bill.id);
  return part ? <Input type="number" min={0} step="any" className="h-8 text-right" aria-label={`Amount for ${choiceName(bill)}`} value={part.amount || ""} onChange={(event) => setAmount(bill.id, event.target.value === "" ? 0 : Number(event.target.value))} /> : null;
}

/** Bills that are due, with everything that speaks against paying one shown beside it. */
export function PayableChoices({ company, choice, method, payDate, dueTo }: { company: LedgerCompany; choice: Choice; method: string; payDate: string; dueTo: string }) {
  const search = usePageSearch("bills").trim(); const [holding, setHolding] = useState<PayableChoice | null>(null);
  const table = useServerTable({ pageSize: 20, resetKey: `${method}|${payDate}|${dueTo}|${search}` });
  const query = usePaymentChoicesQuery({ ...ledgerAudit.payments, companyId: company.id, dueTo, payDate, method: methodNumber(method) ?? 0, page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}) }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => column.columns([
    column.display({ id: "choose", header: "", size: 40, cell: ({ row }) => <ChooseCell bill={row.original} /> }),
    column.accessor((bill) => bill.party ?? "", { id: "party", header: "Supplier", size: 200, cell: ({ row: { original: bill } }) => twoLines(<span className="font-medium">{bill.party ?? "Not named"}</span>, bill.notMatched || bill.claims ? [bill.notMatched ? `${formatMoney(bill.notMatched, bill.currency.symbol)} paid or credited is not matched yet` : null, bill.claims ? `${formatMoney(bill.claims, bill.currency.symbol)} claimed from them` : null].filter(Boolean).join(". ") : null) }),
    column.accessor((bill) => choiceName(bill), { id: "document", header: "Bill", size: 190, cell: ({ row: { original: bill } }) => <div className="whitespace-normal break-words"><div>{choiceName(bill)}</div><div className="text-xs text-muted-foreground">{bill.accountName}</div>{bill.blocked ? <div className="text-xs text-destructive">{bill.blocked}</div> : null}</div> }),
    column.accessor("dueDate", { header: "Due", size: 115, cell: ({ row: { original: bill } }) => twoLines(ledgerDate(bill.dueDate), bill.daysLate > 0 ? <span className="text-destructive">{bill.daysLate} days late</span> : null) }),
    column.accessor("available", { header: rightHead("Can be paid"), size: 140, cell: ({ row: { original: bill } }) => rightCell(<><div>{formatMoney(bill.available, bill.currency.symbol)}</div>{bill.inPayments ? <div className="text-xs text-muted-foreground">{formatMoney(bill.inPayments, bill.currency.symbol)} is in other payments</div> : null}</>) }),
    column.display({ id: "take", header: rightHead("Pay"), size: 130, cell: ({ row }) => <AmountCell bill={row.original} /> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: bill } }) => <TableMenu label={`Actions for ${choiceName(bill)}`} items={bill.holdId || !bill.partyId ? [] : [{ id: "hold", label: "Hold this bill", icon: Hand, require: ledgerKeys.holdPayment, onSelect: () => setHolding(bill) }]} /> }),
  ]), []);
  return <><Choosing.Provider value={choice}><PagedTable label="Bills to pay" query={query} schema={choiceSchema} table={table} columns={columns} unread="The bills could not be read." empty={search ? "No bill matches" : "No bill is due by this day"} /></Choosing.Provider>
    {holding ? <HoldBillDialog company={company} choice={holding} onClose={() => { choice.remove(holding.id); setHolding(null); }} /> : null}</>;
}
