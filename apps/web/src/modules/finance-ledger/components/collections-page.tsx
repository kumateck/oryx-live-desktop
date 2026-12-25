import { useMemo, useState } from "react";
import { FileText, HandCoins, Pencil, Plus } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { usePageSearch } from "@/shared/search/page-search";
import { useAddUsualLevelsMutation, useCollectionsQuery, useReminderLevelsQuery } from "../api/credit-api";
import { useRead } from "../hooks/use-read";
import { collectionsAccess, customerStatementAccess } from "../lib/access";
import { collectionsSchema, customerPath, customerStatementPath, promiseLabel, promiseState, reminderLevelSchema, type CollectionRow, type ReminderLevel } from "../lib/credit";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { ageingColumns } from "../lib/open-items";
import { statementAmount } from "../lib/statements";
import { BookTabs } from "./book-tabs";
import { LevelDialog } from "./collection-dialogs";
import { refusal } from "./credit-form";
import { RowsSkeleton } from "./figures";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { rightCell, rightHead, twoLines } from "./paged-table";
import { RemindersTable } from "./reminders-table";

const column = dataTableColumns<CollectionRow>(); const levelColumn = dataTableColumns<ReminderLevel>();
const levels = reminderLevelSchema.array();

/** What a customer owes in all comes before its ages, so it is seen on a small screen too. */
const agesTotalFirst = [...ageingColumns.filter(([name]) => name === "total"), ...ageingColumns.filter(([name]) => name !== "total")];

/** Every customer that owes, the oldest debt first, with what was last said and what comes next. */
function Worklist({ company }: { company: LedgerCompany }) {
  const navigate = useNavigate(); const search = usePageSearch("customers").trim().toLowerCase();
  const query = useCollectionsQuery({ ...ledgerAudit.collections, companyId: company.id }, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, collectionsSchema, "The list could not be read.");
  const rows = useMemo(() => (data?.rows ?? []).filter((row) => row.name.toLowerCase().includes(search)), [data, search]);
  const columns = useMemo(() => column.columns([
      column.accessor("name", { header: "Customer", size: 170, cell: ({ row: { original: row } }) => twoLines(<Link className="font-medium underline" to={customerPath(row.partyId, company.id)}>{row.name}</Link>, row.daysLate > 0 ? `${row.daysLate} days late` : "Nothing late") }),
      column.accessor((row) => row.nextOn ?? "", { id: "next", header: "Next step", size: 175, cell: ({ row: { original: row } }) => <div className="space-y-0.5 whitespace-normal break-words text-xs">
        {row.reminderWaits ? <div><Badge variant="outline">Reminder not sent yet</Badge></div> : row.nextLevel ? <div><Badge>Reminder {row.nextLevel} is due</Badge></div> : null}
        {row.promise !== null && row.promise !== promiseState.cancelled ? <div className={row.promise === promiseState.broken ? "text-destructive" : ""}>Promise {promiseLabel(row.promise).toLowerCase()}{row.promisedOn ? `, by ${ledgerDate(row.promisedOn)}` : ""}</div> : null}
        {row.nextOn ? <div>Follow up on {ledgerDate(row.nextOn)}</div> : null}{row.lastReminderOn ? <div className="text-muted-foreground">Reminder {row.lastReminderLevel ?? ""} sent {ledgerDate(row.lastReminderOn)}</div> : null}
        {row.disputed > 0 ? <div>{statementAmount(row.disputed, null)} disputed</div> : null}</div> }),
      ...agesTotalFirst.map(([name, label]) => column.accessor(name, { header: rightHead(label), size: name === "unmatched" || name === "total" ? 112 : 96, cell: ({ row }) => rightCell(row.original[name] === 0 ? "–" : statementAmount(row.original[name], null)) })),
      column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: row } }) => <TableMenu label={`Actions for ${row.name}`} items={[
        { id: "open", label: "Notes, promises and reminders", icon: HandCoins, require: collectionsAccess, onSelect: () => void navigate(customerPath(row.partyId, company.id)) },
        { id: "statement", label: "Customer statement", icon: FileText, require: customerStatementAccess, onSelect: () => void navigate(customerStatementPath(row.partyId, row.name, company.id)) },
      ]} /> }),
    ]), [company.id, navigate]);
  if (problem) return <ProblemNote message={problem} onRetry={() => void query.refetch()} />;
  if (!data) return <RowsSkeleton label="Loading customers" />;
  return <><p className="text-sm text-muted-foreground">Owed in all: <span className="font-medium text-foreground tabular-nums">{statementAmount(data.total.total, data.currency.symbol)}</span> on {ledgerDate(data.asOf)}. An amount in brackets is money not matched yet.</p>
    <ClientDataTable label="Customers to follow up" columns={columns} rows={rows} getRowId={(row) => row.partyId} refreshing={query.isFetching} emptyTitle={search ? "Nothing matches this search" : "No customer owes anything"} /></>;
}

function Levels({ company }: { company: LedgerCompany }) {
  const [editing, setEditing] = useState<ReminderLevel | "new" | null>(null); const [adding, setAdding] = useState(false); const [addUsual] = useAddUsualLevelsMutation();
  const query = useReminderLevelsQuery({ ...ledgerAudit.collections, companyId: company.id }, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, levels, "The reminder levels could not be read.");
  const columns = useMemo(() => levelColumn.columns([
    levelColumn.accessor("level", { header: "Level", size: 85 }), levelColumn.accessor("name", { header: "Name", size: 190, cell: ({ row }) => twoLines(<span className="font-medium">{row.original.name}</span>, row.original.subject) }),
    levelColumn.accessor("daysLate", { header: "Late by", size: 95, cell: ({ row }) => `${row.original.daysLate} days` }), levelColumn.accessor("body", { header: "Text", size: 360, cell: ({ row }) => <div className="line-clamp-3 whitespace-pre-line break-words text-xs text-muted-foreground">{row.original.body}</div> }),
    levelColumn.accessor("inUse", { header: "Status", size: 100, cell: ({ row }) => <Badge variant={row.original.inUse ? "default" : "secondary"}>{row.original.inUse ? "In use" : "Not used"}</Badge> }),
    levelColumn.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: row } }) => <TableMenu label={`Actions for ${row.name}`} items={[{ id: "edit", label: "Change", icon: Pencil, require: ledgerKeys.editLevels, onSelect: () => setEditing(row) }]} /> }),
  ]), []);
  if (problem) return <ProblemNote message={problem} onRetry={() => void query.refetch()} />;
  if (!data) return <RowsSkeleton label="Loading reminder levels" />;
  return <><PermissionGuard require={ledgerKeys.editLevels}><div className="flex flex-wrap justify-end gap-2">{data.length ? null : <Button size="sm" variant="outline" onClick={() => setAdding(true)}>Add the usual three</Button>}<Button size="sm" onClick={() => setEditing("new")}><Plus />New level</Button></div></PermissionGuard>
    <ClientDataTable label="Reminder levels" columns={columns} rows={data} getRowId={(row) => row.id} refreshing={query.isFetching} emptyTitle="No reminder levels yet" emptyDescription="Add the usual three, or write your own." />
    {editing ? <LevelDialog company={company} level={editing === "new" ? null : editing} next={Math.min(9, Math.max(0, ...data.map((item) => item.level)) + 1)} onClose={() => setEditing(null)} /> : null}
    {adding ? <ConfirmActionDialog title="Add the usual reminder levels?" description="A friendly reminder after 7 days, a second after 30 and a final one after 60. You can change every text." confirmLabel="Add them" busyLabel="Adding…" destructive={false} require={ledgerKeys.editLevels} onClose={() => setAdding(false)}
      onConfirm={async () => { const refused = refusal(await addUsual({ ...ledgerAudit.collections, companyId: company.id })); if (!refused) toast.success("Reminder levels added"); return refused; }} /> : null}</>;
}

/** Who owes, for how long, and what to do next. ORYX prepares and people send. */
export function CollectionsPage() {
  return <LedgerFrame title="Collections" description="Customers that owe, by how late they are. ORYX prepares reminders and statements; a person sends them." keepView>
    {(company) => <BookTabs key={company.id} label="Collections" tabs={[{ value: "customers", label: "Customers", content: () => <Worklist company={company} /> }, { value: "reminders", label: "Reminders", content: () => <RemindersTable company={company} /> }, { value: "levels", label: "Reminder levels", content: () => <Levels company={company} /> }]} />}
  </LedgerFrame>;
}
