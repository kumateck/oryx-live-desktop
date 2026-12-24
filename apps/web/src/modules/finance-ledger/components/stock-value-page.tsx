import { useMemo } from "react";
import { Link, useNavigate } from "react-router";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { DatePicker } from "@/shared/date-pickers/date-picker";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { usePageSearch } from "@/shared/search/page-search";
import { useStockBatchesQuery } from "../api/ledger-api";
import { useStockChoice } from "../hooks/use-stock-choice";
import { dateText, ledgerAudit, localDay, type LedgerCompany } from "../lib/ledger";
import { amountOf, batchPath, placeLabel, stockBatchSchema, stockPlaces, type StockBatch, type StockChoice } from "../lib/stock";
import { LedgerFrame } from "./ledger-frame";
import { StockPlaces } from "./stock-places";

const column = dataTableColumns<StockBatch>();

/** The batches behind the value, as they stood at the end of the day. */
function BatchesTable({ company, choice }: { company: LedgerCompany; choice: StockChoice }) {
  const navigate = useNavigate(); const search = usePageSearch("batches or items"); const symbol = company.ledgerCurrency.symbol;
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${choice.asOf}|${String(choice.place)}|${search}` });
  const query = useStockBatchesQuery({ ...ledgerAudit.stock, companyId: company.id, asOf: choice.asOf, ...(isPlace(choice.place) ? { place: choice.place } : {}), ...(search ? { searchQuery: search } : {}), page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? stockBatchSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => {
    const right = (value: string) => <div className="text-right tabular-nums">{value}</div>;
    return column.columns([
      column.accessor("number", { header: "Batch", size: 140, cell: ({ row: { original: batch } }) => <Link className="break-words whitespace-normal underline" to={batchPath(batch.id, company.id)}>{batch.number}</Link> }),
      column.accessor("item", { header: "Item", size: 215, cell: ({ row }) => <div className="whitespace-normal break-words">{row.original.item}</div> }),
      column.accessor("place", { header: "Place", size: 110, cell: ({ row }) => placeLabel(row.original.place) }),
      column.accessor("quantity", { header: () => right("Quantity"), size: 135, cell: ({ row: { original: batch } }) => right(batch.quantity ? amountOf(batch.quantity, batch.unit) : "–") }),
      column.accessor("value", { header: () => right("Value"), size: 120, cell: ({ row }) => right(formatMoney(row.original.value, symbol)) }),
      column.accessor("actualCost", { header: () => right("Actual cost"), size: 120, cell: ({ row }) => right(formatMoney(row.original.actualCost, symbol)) }),
    ]);
  }, [company.id, symbol]);
  return <ServerDataTable label="Batches" columns={columns} rows={rows} getRowId={(row) => `${row.id}:${row.place}`} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The batches could not be read." : null}
    onRowOpen={(row) => void navigate(batchPath(row.id, company.id))} emptyTitle={search ? "No batch or item has this name on this day" : "No batches here on this day"} />;
}
const isPlace = (place: number | null): place is (typeof stockPlaces)[number]["place"] => stockPlaces.some((item) => item.place === place);

function Stock({ company }: { company: LedgerCompany }) {
  const { choice, change } = useStockChoice(company);
  return <>
    <div className="flex items-center justify-end gap-2 text-sm"><span aria-hidden="true">At the end of</span><div className="w-44"><DatePicker id="stock-as-of" label="At the end of" value={localDay(choice.asOf)} minDate={localDay(company.firstDate)} maxDate={localDay(company.lastDate)} onChange={(day) => { if (day) change({ asOf: dateText(day) }); }} /></div></div>
    <StockPlaces company={company} asOf={choice.asOf} place={choice.place} onChoose={(place) => change({ place })} />
    <BatchesTable company={company} choice={choice} />
  </>;
}

/** What stock is worth on any day, from the same posted entries as the trial balance. */
export function StockValuePage() {
  return <LedgerFrame title="Stock value" description="What goods are worth in the books on a day, and the batches behind it. A batch in production has a cost but no quantity yet.">
    {(company) => <Stock key={company.id} company={company} />}
  </LedgerFrame>;
}
