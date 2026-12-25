import { useMemo, useState } from "react";
import { ArrowLeft, Ban, FileText, ListChecks, NotebookPen, HandCoins, Mail } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownButton, ReasonDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { formatMoney } from "@/shared/procurement/price";
import { useCancelPromiseMutation, useCollectionNotesQuery, useCollectionsQuery, useReminderLevelsQuery } from "../api/credit-api";
import { useRead } from "../hooks/use-read";
import { customerStatementAccess } from "../lib/access";
import { collectionsSchema, customerStatementPath, noteSchema, promiseLabel, promiseState, reminderLevelSchema, type CollectionNote } from "../lib/credit";
import { dateText, ledgerAudit, ledgerDate, ledgerKeys, ledgerRoot, type LedgerCompany } from "../lib/ledger";
import { itemParams, itemViews } from "../lib/open-items";
import { statementAmount } from "../lib/statements";
import { BookTabs } from "./book-tabs";
import { NoteDialog, ReminderDialog } from "./collection-dialogs";
import { refusal } from "./credit-form";
import { Figure } from "./figures";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { PagedTable, twoLines } from "./paged-table";
import { RemindersTable } from "./reminders-table";

const column = dataTableColumns<CollectionNote>(); const levelsSchema = reminderLevelSchema.array(); const customersView = itemViews[0];

function Notes({ company, partyId }: { company: LedgerCompany; partyId: string }) {
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${partyId}` }); const [cancelling, setCancelling] = useState<CollectionNote | null>(null); const [cancel] = useCancelPromiseMutation();
  const query = useCollectionNotesQuery({ ...ledgerAudit.collections, companyId: company.id, partyId, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => column.columns([
    column.accessor("date", { header: "Day", size: 140, cell: ({ row: { original: row } }) => twoLines(ledgerDate(row.date), row.createdBy) }),
    column.accessor("text", { header: "What was said", size: 350, cell: ({ row: { original: row } }) => twoLines(<span className="whitespace-pre-line">{row.text}</span>, row.contact ? `With ${row.contact}` : null) }),
    column.accessor((row) => row.promisedAmount ?? 0, { id: "promise", header: "Promise", size: 210, cell: ({ row: { original: row } }) => row.promisedAmount === null || row.state === null ? "–"
      : twoLines(<span className="flex flex-wrap items-center gap-2"><span className="tabular-nums">{formatMoney(row.promisedAmount, row.currency?.symbol ?? null)}</span><Badge variant={row.state === promiseState.kept ? "default" : row.state === promiseState.broken ? "destructive" : "secondary"}>{promiseLabel(row.state)}</Badge></span>,
        row.state === promiseState.cancelled ? row.cancelReason : `${row.promisedOn ? `By ${ledgerDate(row.promisedOn)}. ` : ""}Received ${formatMoney(row.received, row.currency?.symbol ?? null)}`) }),
    column.accessor((row) => row.nextOn ?? "", { id: "next", header: "Follow up", size: 115, cell: ({ row }) => row.original.nextOn ? ledgerDate(row.original.nextOn) : "–" }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: row } }) => <TableMenu label={`Actions for the note of ${ledgerDate(row.date)}`} items={row.state === promiseState.open ? [{ id: "cancel", label: "Cancel the promise", icon: Ban, destructive: true, require: ledgerKeys.cancelPromise, onSelect: () => setCancelling(row) }] : []} /> }),
  ]), []);
  return <><PagedTable label="Notes and promises" query={query} schema={noteSchema} table={table} columns={columns} unread="The notes could not be read." empty="Nothing is written down yet" />
    {cancelling ? <ReasonDialog title="Cancel this promise?" description="It stays on record as cancelled. A new promise can be written down after it." label="Reason" confirmLabel="Cancel the promise" busyLabel="Cancelling…" maxLength={500} require={ledgerKeys.cancelPromise} onClose={() => setCancelling(null)}
      onConfirm={async (reason) => { const refused = refusal(await cancel({ ...ledgerAudit.collections, companyId: company.id, id: cancelling.id, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } })); if (!refused) toast.success("Promise cancelled"); return refused; }} /> : null}</>;
}

function Customer({ company, partyId }: { company: LedgerCompany; partyId: string }) {
  const navigate = useNavigate(); const [writing, setWriting] = useState<"note" | "promise" | null>(null); const [level, setLevel] = useState<number | null>(null); const base = { ...ledgerAudit.collections, companyId: company.id };
  const list = useCollectionsQuery(base, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(list, collectionsSchema, "The list could not be read.");
  const levels = useRead(useReminderLevelsQuery(base), levelsSchema, "The reminder levels could not be read.").data ?? [];
  const row = data?.rows.find((item) => item.partyId === partyId); const name = row?.name ?? "This customer"; const symbol = company.ledgerCurrency.symbol;
  const items = itemParams({ view: customersView, asOf: dateText(new Date()), party: partyId, settledToo: false }, company.id);
  return <>
    <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex min-w-0 flex-wrap items-center gap-3"><Button size="sm" variant="outline" asChild><Link to={`${ledgerRoot}/collections?company=${encodeURIComponent(company.id)}`}><ArrowLeft />All customers</Link></Button><h2 className="min-w-0 break-words text-lg font-semibold">{name}</h2></div>
      <div className="flex flex-wrap gap-2">
        <PermissionGuard require={ledgerKeys.viewReceivables}><Button size="sm" variant="outline" asChild><Link to={`${ledgerRoot}/open-items?${items.toString()}`}><ListChecks />Open invoices</Link></Button></PermissionGuard>
        <PermissionGuard require={customerStatementAccess}><Button size="sm" variant="outline" onClick={() => void navigate(customerStatementPath(partyId, name, company.id))}><FileText />Statement</Button></PermissionGuard>
        {levels.some((item) => item.inUse) ? <DropdownButton label="Prepare a reminder" icon={Mail} items={levels.filter((item) => item.inUse).map((item) => ({ id: item.id, label: `${item.level}. ${item.name}${item.level === row?.nextLevel ? " (due)" : ""}`, require: ledgerKeys.createReminder, onSelect: () => setLevel(item.level) }))} /> : null}
        <PermissionGuard require={ledgerKeys.createNote}><Button size="sm" variant="outline" onClick={() => setWriting("note")}><NotebookPen />Note</Button></PermissionGuard><PermissionGuard require={ledgerKeys.createPromise}><Button size="sm" onClick={() => setWriting("promise")}><HandCoins />Promise to pay</Button></PermissionGuard></div></div>
    {problem ? <ProblemNote message={problem} onRetry={() => void list.refetch()} /> : row ? <dl className="grid grid-cols-2 gap-2 lg:grid-cols-4"><Figure label="Owed in all" value={statementAmount(row.total, symbol)} /><Figure label="Late" value={statementAmount(row.late, symbol)} /><Figure label="Oldest invoice" value={row.daysLate > 0 ? `${row.daysLate} days late` : "Not late"} /><Figure label="Disputed" value={statementAmount(row.disputed, symbol)} /></dl>
      : data ? <p className="text-sm text-muted-foreground">This customer owes nothing now.</p> : null}
    <BookTabs label="Follow-up" tabs={[{ value: "notes", label: "Notes and promises", content: () => <Notes company={company} partyId={partyId} /> }, { value: "reminders", label: "Reminders", content: () => <RemindersTable company={company} partyId={partyId} /> }]} />
    {writing ? <NoteDialog company={company} partyId={partyId} name={name} promise={writing === "promise"} onClose={() => setWriting(null)} /> : null}
    {level !== null ? <ReminderDialog company={company} partyId={partyId} name={name} level={level} onClose={() => setLevel(null)} /> : null}
  </>;
}

/** Everything said to and promised by one customer. */
export function CollectionCustomerPage() {
  const { id = "" } = useParams();
  return <LedgerFrame title="Follow-up of a customer" description="Notes, promises to pay and reminders. ORYX sends nothing to the customer.">{(company) => <Customer key={`${company.id}|${id}`} company={company} partyId={id} />}</LedgerFrame>;
}
