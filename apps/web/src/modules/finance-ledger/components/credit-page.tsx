import { useMemo, useState } from "react";
import { Gauge, HandCoins, Unlock } from "lucide-react";
import { useNavigate } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { TableMenu } from "@/shared/actions";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { formatMoney } from "@/shared/procurement/price";
import { usePageSearch } from "@/shared/search/page-search";
import { useCreditCustomersQuery } from "../api/credit-api";
import { collectionsAccess } from "../lib/access";
import { creditCustomerSchema, customerPath, type CreditCustomer } from "../lib/credit";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { BookTabs } from "./book-tabs";
import { LimitDialog, ReleaseDialog } from "./credit-dialogs";
import { ChecksTable, LimitsTable, ReleasesTable } from "./credit-tables";
import { LedgerFrame } from "./ledger-frame";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";

const column = dataTableColumns<CreditCustomer>();

function Customers({ company }: { company: LedgerCompany }) {
  const navigate = useNavigate(); const search = usePageSearch("customers").trim(); const [onHold, setOnHold] = useState(false); const [step, setStep] = useState<{ kind: "limit" | "release"; row: CreditCustomer } | null>(null);
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${search}|${String(onHold)}` });
  const query = useCreditCustomersQuery({ ...ledgerAudit.credit, companyId: company.id, page: table.page, pageSize: table.pageSize, onHold, ...(search ? { searchQuery: search } : {}) }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => {
    const money = (row: CreditCustomer, value: number) => rightCell(value === 0 ? "–" : formatMoney(value, row.exposure.currency.symbol));
    return column.columns([
      column.accessor("name", { header: "Customer", size: 175, cell: ({ row: { original: row } }) => twoLines(<span className="font-medium">{row.name}</span>, row.exposure.daysLate > 0 ? `Oldest invoice ${row.exposure.daysLate} days late` : null) }),
      column.accessor((row) => row.exposure.onHold, { id: "state", header: "State", size: 205, cell: ({ row: { original: row } }) => twoLines(<Badge variant={row.exposure.onHold ? "destructive" : "secondary"}>{row.exposure.onHold ? "On hold" : row.exposure.releasedUntil ? "Released" : "Free"}</Badge>,
        [...row.exposure.reasons, ...(row.exposure.releasedUntil ? [`Released until ${ledgerDate(row.exposure.releasedUntil)}`] : [])].join(" ") || null) }),
      column.accessor((row) => row.exposure.total, { id: "total", header: rightHead("In all"), size: 120, cell: ({ row }) => money(row.original, row.original.exposure.total) }),
      column.accessor((row) => row.exposure.limit ?? 0, { id: "limit", header: rightHead("Limit"), size: 120, cell: ({ row: { original: row } }) => rightCell(twoLines(row.exposure.limit === null ? "No limit" : formatMoney(row.exposure.limit, row.exposure.currency.symbol), row.limitWaits ? "A new one waits" : null)) }),
      column.display({ id: "parts", header: "Made up of", size: 210, cell: ({ row: { original: { exposure } } }) => <div className="grid gap-0.5 py-1 text-xs text-muted-foreground tabular-nums">{([["Open items", exposure.openItems], ["Not invoiced yet", exposure.delivered], ["Orders", exposure.orders]] as const).filter(([, value]) => value !== 0).map(([name, value]) =>
        <span key={name} className="flex justify-between gap-2"><span>{name}</span><span>{formatMoney(value, exposure.currency.symbol)}</span></span>)}</div> }),
      column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: row } }) => <TableMenu label={`Actions for ${row.name}`} items={[
        { id: "limit", label: "Change the limit", icon: Gauge, require: ledgerKeys.createLimit, onSelect: () => setStep({ kind: "limit", row }) },
        ...(row.partyId ? [{ id: "release", label: "Release until a day", icon: Unlock, require: ledgerKeys.createRelease, onSelect: () => setStep({ kind: "release", row }) }, { id: "collections", label: "Notes, promises and reminders", icon: HandCoins, require: collectionsAccess, onSelect: () => void navigate(customerPath(row.partyId ?? "", company.id)) }] : []),
      ]} /> }),
    ]);
  }, [company.id, navigate]);
  return <><div className="flex items-center gap-2"><Checkbox id="on-hold" checked={onHold} onCheckedChange={(checked) => setOnHold(checked === true)} /><Label htmlFor="on-hold">Only customers on hold</Label></div>
    <PagedTable label="Customers and their credit" query={query} schema={creditCustomerSchema} table={table} columns={columns} unread="The customers could not be read." empty={search ? "Nothing matches this search" : onHold ? "No customer is on hold" : "No customers yet"} />
    {step?.kind === "limit" ? <LimitDialog company={company} customer={step.row} onClose={() => setStep(null)} /> : null}
    {step?.kind === "release" && step.row.partyId ? <ReleaseDialog company={company} partyId={step.row.partyId} name={step.row.name} currency={step.row.exposure.currency} onClose={() => setStep(null)} /> : null}</>;
}

/** What each customer may owe, what it owes now, and who may still get goods. */
export function CreditPage() {
  return <LedgerFrame title="Credit limits" description="What each customer owes in all against its limit. The credit rule says what counts and what happens when goods leave." keepView>
    {(company) => <BookTabs key={company.id} label="Credit" tabs={[
      { value: "customers", label: "Customers", content: () => <Customers company={company} /> }, { value: "limits", label: "Limits", content: () => <LimitsTable company={company} /> },
      { value: "releases", label: "Releases", content: () => <ReleasesTable company={company} /> }, { value: "deliveries", label: "Deliveries checked", content: () => <ChecksTable company={company} /> }]} />}
  </LedgerFrame>;
}
