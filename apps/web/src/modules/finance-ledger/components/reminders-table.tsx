import { useMemo, useState } from "react";
import { Ban, Eye, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { ReasonDialog, TableMenu } from "@/shared/actions";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { useCancelReminderMutation, useRemindersQuery } from "../api/credit-api";
import { reminderSchema, reminderStatus, reminderStatusLabel, type Reminder } from "../lib/credit";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { SentDialog } from "./collection-dialogs";
import { refusal } from "./credit-form";
import { PagedTable, twoLines } from "./paged-table";

const column = dataTableColumns<Reminder>();
type Step = "print" | "sent" | "cancel";

/** A reminder as the customer will read it, to print or save as PDF. */
function ReminderPrint({ company, reminder, onClose }: { company: LedgerCompany; reminder: Reminder; onClose: () => void }) {
  return <PrintPreviewDialog title={reminder.levelName} note="Printing sends nothing. Send it yourself, then record that it was sent." onClose={onClose}>
    <header className="print-header"><div className="print-company"><div><strong>{company.legalName}</strong></div></div><div className="print-title"><p>{ledgerDate(reminder.date)}</p></div></header>
    <h2 style={{ margin: "12pt 0", fontWeight: 700 }}>{reminder.subject}</h2><p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{reminder.body}</p>
  </PrintPreviewDialog>;
}

/** Reminders that people prepared, for one customer or for all. */
export function RemindersTable({ company, partyId }: { company: LedgerCompany; partyId?: string }) {
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${partyId ?? ""}` }); const [acting, setActing] = useState<{ row: Reminder; step: Step } | null>(null); const [cancel] = useCancelReminderMutation();
  const query = useRemindersQuery({ ...ledgerAudit.collections, companyId: company.id, page: table.page, pageSize: table.pageSize, ...(partyId ? { partyId } : {}) }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => column.columns([
    column.accessor("date", { header: "Prepared", size: 150, cell: ({ row: { original: row } }) => twoLines(ledgerDate(row.date), row.createdBy) }),
    column.accessor("customer", { header: "Reminder", size: 300, cell: ({ row: { original: row } }) => twoLines(<span className="font-medium">{partyId ? row.levelName : row.customer}</span>, partyId ? row.subject : `${row.levelName}: ${row.subject}`) }),
    column.accessor((row) => row.items.length, { id: "invoices", header: "Invoices", size: 90 }),
    column.accessor("status", { header: "Status", size: 260, cell: ({ row: { original: row } }) => twoLines(<Badge variant={row.status === reminderStatus.sent ? "default" : "secondary"}>{reminderStatusLabel(row.status)}</Badge>, row.status === reminderStatus.sent && row.sentOn ? `${ledgerDate(row.sentOn)}, ${row.sentHow ?? ""}` : row.cancelReason) }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: row } }) => <TableMenu label={`Actions for the ${row.levelName} of ${ledgerDate(row.date)}`} items={[
      { id: "print", label: "Read and print", icon: Eye, require: ledgerKeys.viewCollections, onSelect: () => setActing({ row, step: "print" }) },
      ...(row.status === reminderStatus.prepared ? [{ id: "sent", label: "Record as sent", icon: MailCheck, require: ledgerKeys.confirmReminder, onSelect: () => setActing({ row, step: "sent" }) }, { id: "cancel", label: "Cancel it", icon: Ban, destructive: true, require: ledgerKeys.cancelReminder, onSelect: () => setActing({ row, step: "cancel" }) }] : []),
    ]} /> }),
  ]), [partyId]);
  const close = () => setActing(null);
  return <><PagedTable label="Reminders" query={query} schema={reminderSchema} table={table} columns={columns} unread="The reminders could not be read." empty="No reminders yet" />
    {acting?.step === "print" ? <ReminderPrint company={company} reminder={acting.row} onClose={close} /> : null}{acting?.step === "sent" ? <SentDialog company={company} reminder={acting.row} onClose={close} /> : null}
    {acting?.step === "cancel" ? <ReasonDialog title={`Cancel the ${acting.row.levelName.toLowerCase()} to ${acting.row.customer}?`} description="It stays on record as cancelled, and does not count as sent." label="Reason" confirmLabel="Cancel the reminder" busyLabel="Cancelling…" maxLength={500} require={ledgerKeys.cancelReminder} onClose={close}
      onConfirm={async (reason) => { const refused = refusal(await cancel({ ...ledgerAudit.collections, companyId: company.id, id: acting.row.id, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } })); if (!refused) toast.success("Reminder cancelled"); return refused; }} /> : null}</>;
}
