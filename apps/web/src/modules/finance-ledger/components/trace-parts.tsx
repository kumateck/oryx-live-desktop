import { factTypeLabel } from "../lib/facts";
import { ledgerDate, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { amountOf } from "../lib/stock";
import type { Trace, TraceBatch, TraceBill, TraceEntry, TraceSale } from "../lib/trace";
import { EntryLink, Owed, PlainTable, Small, TraceLink } from "./trace-tables";

interface Part { trace: Trace; company: LedgerCompany }

/** The invoices with these goods. Also used for the customers of a recall. */
export function InvoiceTable({ title, sales, company, empty, note }: { title: string; sales: readonly TraceSale[]; company: LedgerCompany; empty: string; note?: string }) {
  const symbol = company.ledgerCurrency.symbol; const shared = sales.some((sale) => sale.shared);
  const notes = [note, shared ? "An invoice that does not say what each batch was sold for is marked: ORYX shared its amount, by quantity, or by cost for different items." : null].filter(Boolean).join(" ");
  return <PlainTable title={title} {...(notes ? { note: notes } : {})} rows={sales} rowKey={(sale: TraceSale) => sale.entry.id} empty={empty} columns={[
    { header: "Invoice", width: "18%", cell: (sale) => <><TraceLink id={sale.entry.id} label={sale.document ?? "No number"} company={company} /><Small>{ledgerDate(sale.date)} · <EntryLink entry={sale.entry} company={company} /></Small></> },
    { header: "Customer", width: "15%", cell: (sale) => <>{sale.party ?? "Not named"}{sale.dueDate ? <Small>Due {ledgerDate(sale.dueDate)}</Small> : null}</> },
    { header: "Goods", width: "17%", cell: (sale) => sale.goods.map((item) => <div key={item.batchId}><TraceLink id={item.batchId} label={item.batch} company={company} /> {amountOf(item.quantity, item.unit)}</div>) },
    { header: "Sales", right: true, cell: (sale) => <>{statementAmount(sale.sales, symbol)}{sale.shared ? <Small>Shared</Small> : null}{sale.amount === sale.sales ? null : <Small>Whole invoice {statementAmount(sale.amount, null)}</Small>}</> },
    { header: "Actual cost", right: true, cell: (sale) => statementAmount(sale.cost, symbol) },
    { header: "Still owed", width: "18%", right: true, cell: (sale) => <Owed document={sale} company={company} /> },
  ]} />;
}
export function Sales({ trace, company }: Part) { return <InvoiceTable title="Sold to" sales={trace.sales} company={company} empty="None of these goods are sold." />; }

export function Batches({ trace, company }: Part) {
  const symbol = company.ledgerCurrency.symbol;
  const columns = (used: boolean) => [
    { header: "Batch", width: "32%", cell: (batch: TraceBatch) => <><TraceLink id={batch.id} label={batch.number} company={company} /><Small>{batch.item}{batch.inProgress ? " · in production" : ""}</Small></> },
    { header: used ? "Received" : "Made", right: true, cell: (batch: TraceBatch) => batch.quantity ? amountOf(batch.quantity, batch.unit) : "–" },
    { header: "Actual cost", right: true, cell: (batch: TraceBatch) => statementAmount(batch.cost, symbol) },
    ...(used ? [{ header: "Used here", width: "26%", right: true, cell: (batch: TraceBatch) => batch.usedIn.length ? batch.usedIn.map((item) => <div key={item.id}>{amountOf(item.quantity, item.unit)}<Small>{statementAmount(item.cost, symbol)} in {item.number}</Small></div>) : "–" }] : []),
  ];
  return <div className="grid items-start gap-4 2xl:grid-cols-2">
    <PlainTable title="Production batches" rows={trace.batches} rowKey={(batch: TraceBatch) => batch.id} empty="No production batch is in this chain." columns={columns(false)} />
    <PlainTable title="Materials and goods bought" rows={trace.materials} rowKey={(batch: TraceBatch) => batch.id} empty="No bought batch is in this chain." columns={columns(true)} />
  </div>;
}

export function Bills({ trace, company }: Part) {
  const symbol = company.ledgerCurrency.symbol; const billed = trace.bills.some((bill) => bill.source === 2);
  return <PlainTable title="Bought from" {...(trace.materials.length && !billed ? { note: "No supplier's invoice in the books names these batches." } : {})} rows={trace.bills} rowKey={(bill: TraceBill) => bill.entry.id} empty="Nothing was bought for these goods." columns={[
    { header: "Document", width: "21%", cell: (bill) => <>{bill.document ?? "No number"}<Small>{bill.source === null ? "Entry by hand" : factTypeLabel(bill.source)} · {ledgerDate(bill.date)} · <EntryLink entry={bill.entry} company={company} /></Small></> },
    { header: "Supplier", width: "16%", cell: (bill) => bill.party ?? "Not named" },
    { header: "Batches", width: "13%", cell: (bill) => bill.batches.join(", ") },
    { header: "Amount", right: true, cell: (bill) => statementAmount(bill.amount, symbol) },
    { header: "For these goods", right: true, cell: (bill) => bill.forTheseGoods === null ? <>–<Small>The bill does not say</Small></> : statementAmount(bill.forTheseGoods, symbol) },
    { header: "Still owed", width: "18%", right: true, cell: (bill) => <Owed document={bill} company={company} /> },
  ]} />;
}

export function Entries({ trace, company }: Part) {
  return <PlainTable title="Entries" note="Every entry behind this page, oldest first." rows={trace.entries} rowKey={(row: TraceEntry) => row.entry.id} empty="No entries." columns={[
    { header: "Date", width: "12%", cell: (row) => ledgerDate(row.date) }, { header: "Entry", width: "11%", cell: (row) => <EntryLink entry={row.entry} company={company} /> },
    { header: "What happened", width: "22%", cell: (row) => <>{row.source === null ? "Entry by hand or reversal" : factTypeLabel(row.source)}<Small>{row.reference}</Small></> },
    { header: "Description", cell: (row) => row.description }, { header: "Total", width: "16%", right: true, cell: (row) => statementAmount(row.total, company.ledgerCurrency.symbol) },
  ]} />;
}
