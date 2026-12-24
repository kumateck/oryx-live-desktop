import { createContext, useContext, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { DatePicker } from "@/shared/date-pickers/date-picker";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { useMatch } from "../hooks/use-match";
import { useItems } from "../hooks/use-open-items";
import { ledgerDate, localDay, type LedgerCompany } from "../lib/ledger";
import { itemName, openItemSchema, type ItemView, type OpenItem } from "../lib/open-items";

const column = dataTableColumns<OpenItem>();
const amountOf = (value: string) => value === "" ? 0 : Number(value);

/** The amounts live here and not in the columns: new columns would build the boxes again and lose the cursor after every key. */
const Choosing = createContext<Pick<ReturnType<typeof useMatch>, "parts" | "toggle" | "setAmount">>({ parts: [], toggle: () => {}, setAmount: () => {} });

function ChooseCell({ item }: { item: OpenItem }) {
  const { parts, toggle } = useContext(Choosing);
  return <Checkbox aria-label={`Match with ${itemName(item)}`} checked={parts.some((part) => part.item.id === item.id)} onCheckedChange={() => toggle(item)} />;
}

function AmountCell({ item }: { item: OpenItem }) {
  const { parts, setAmount } = useContext(Choosing);
  const part = parts.find((now) => now.item.id === item.id);
  return part ? <Input type="number" min={0} step="any" className="h-8 text-right" aria-label={`Amount of ${itemName(item)}`} value={part.amount || ""} onChange={(event) => setAmount(item.id, amountOf(event.target.value))} /> : null;
}

const columns = column.columns([
  column.display({ id: "choose", header: "", size: 40, cell: ({ row }) => <ChooseCell item={row.original} /> }),
  column.accessor((other) => itemName(other), { id: "document", header: "Document", size: 200, cell: ({ row: { original: other } }) => <div className="whitespace-normal break-words"><div className="font-medium">{itemName(other)}</div><div className="text-xs text-muted-foreground">{ledgerDate(other.date)}{other.dueDate ? ` · due ${ledgerDate(other.dueDate)}` : ""}</div></div> }),
  column.accessor("currencyOpen", { header: () => <div className="text-right">Still open</div>, size: 120, cell: ({ row: { original: other } }) => <div className="text-right tabular-nums">{formatMoney(other.currencyOpen, other.currency.symbol)}</div> }),
  column.display({ id: "take", header: () => <div className="text-right">Match</div>, size: 130, cell: ({ row }) => <AmountCell item={row.original} /> }),
]);

/** Sets one item against others of the same name. A difference between exchange rates is shown first and posted only when accepted. */
export function MatchDialog({ company, view, item, onClose }: { company: LedgerCompany; view: ItemView; item: OpenItem; onClose: () => void }) {
  const match = useMatch(company, item, onClose);
  const table = useServerTable({ pageSize: 10, resetKey: item.id });
  // What is open now, not on the day of the list behind this dialog.
  const query = useItems(company, view, { asOf: company.lastDate.slice(0, 10), matchWith: item.id, page: table.page, pageSize: table.pageSize });
  const parsed = useMemo(() => query.currentData ? openItemSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const symbol = item.currency.symbol; const name = itemName(item);
  return <Dialog open onOpenChange={(open) => { if (!open && !match.busy) onClose(); }}><DialogContent className="sm:max-w-3xl">
    <DialogHeader><DialogTitle>Match {name}</DialogTitle><DialogDescription>{item.party ?? "Not named"} · {formatMoney(item.currencyOpen, symbol)} still open. Choose the {item.isDocument ? "payments or credits" : view.documents} to set against it, all or a part of each.</DialogDescription></DialogHeader>
    <form noValidate className="flex min-h-0 min-w-0 flex-1 flex-col gap-4" onSubmit={(event) => { event.preventDefault(); event.stopPropagation(); void match.submit(); }}>
      <DialogBody className="space-y-3">
        <Choosing.Provider value={match}><ServerDataTable label="Can be matched" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
          loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The items could not be read." : null} emptyTitle="Nothing open to match it with" /></Choosing.Provider>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-1 text-sm"><span aria-hidden="true">Date of the match</span><DatePicker id="match-date" label="Date of the match" value={match.date} minDate={localDay(item.date)} maxDate={localDay(company.lastDate)} onChange={(day) => { if (day) match.setDate(day); }} /></div>
          {match.total === null ? <div className="space-y-1"><Label htmlFor="own-amount">How much of {name}{symbol ? ` (${symbol})` : ""}</Label><Input id="own-amount" type="number" min={0} step="any" value={match.ownAmount ?? ""} onChange={(event) => match.setOwnAmount(event.target.value === "" ? null : event.target.valueAsNumber)} /></div>
            : <p role="status" className="self-end text-sm">Matching {formatMoney(match.total, symbol)} of {formatMoney(item.currencyOpen, symbol)}</p>}
        </div>
        {match.gain !== null ? <p role="status" className="rounded-md bg-muted p-3 text-sm">The exchange rates differ. This leaves an exchange <strong>{match.gain < 0 ? "loss" : "gain"} of {formatMoney(Math.abs(match.gain), company.ledgerCurrency.symbol)}</strong>, which ORYX posts to exchange differences on the date of the match.</p> : null}
        {match.message ? <p role="alert" className="text-sm text-destructive">{match.message}</p> : null}
      </DialogBody>
      <DialogFooter><Button type="button" variant="outline" disabled={match.busy} onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={match.busy || !match.allowed}>{match.busy ? <><Spinner />Matching…</> : match.gain === null ? "Match" : `Match and post the ${match.gain < 0 ? "loss" : "gain"}`}</Button></DialogFooter>
    </form>
  </DialogContent></Dialog>;
}
