import { useMemo, useState } from "react";
import { Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ReasonDialog, TableMenu } from "@/shared/actions";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { useBankMatchesQuery, useUndoBankMatchMutation } from "../api/bank-api";
import { bankMatchSchema, lineName, type BankAccount, type BankMatch } from "../lib/bank";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";
import { statementAmount } from "../lib/statements";

const column = dataTableColumns<BankMatch>();

export function BankMatches({ company, account }: { company: LedgerCompany; account: BankAccount }) {
  const [undoneToo, setUndoneToo] = useState(false); const [undoing, setUndoing] = useState<BankMatch | null>(null); const [undo] = useUndoBankMatchMutation(); const table = useServerTable({ pageSize: 20, resetKey: String(undoneToo) });
  const query = useBankMatchesQuery({ ...ledgerAudit.bank, companyId: company.id, id: account.id, undoneToo, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => column.columns([
    column.display({ id: "bank", header: "At the bank", size: 230, cell: ({ row: { original: match } }) => <div className="space-y-1 whitespace-normal break-words">{match.statementLines.map((line) => <div key={line.id}>{lineName(line)} <span className="text-xs text-muted-foreground">{ledgerDate(line.date)}</span></div>)}</div> }),
    column.display({ id: "books", header: "In the books", size: 250, cell: ({ row: { original: match } }) => <div className="space-y-1 whitespace-normal break-words">{match.ledgerLines.map((line) => <div key={line.id}>{line.description} <span className="text-xs text-muted-foreground">entry {line.entryNumber}, {ledgerDate(line.date)}</span></div>)}</div> }),
    column.accessor("amount", { header: rightHead("Amount"), size: 130, cell: ({ row }) => rightCell(statementAmount(row.original.amount, account.currency.symbol)) }),
    column.accessor("createdAt", { header: "Matched by", size: 210, cell: ({ row: { original: match } }) => twoLines(match.createdBy ?? "–", <>{formatDateTime(match.createdAt)}{match.why ? `, ${match.why.toLowerCase()}` : ""}{match.undoneAt ? <div className="text-destructive">Undone by {match.undoneBy ?? "–"}: {match.undoReason}</div> : null}</>) }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: match } }) => <TableMenu label={`Actions for the match of ${match.statementLines[0] ? lineName(match.statementLines[0]) : "entries"}`} items={match.undoneAt ? [] : [{ id: "undo", label: "Undo the match", icon: Undo2, destructive: true, require: ledgerKeys.undoBankMatch, onSelect: () => setUndoing(match) }]} /> }),
  ]), [account.currency.symbol]);
  return <><div className="flex h-9 items-center justify-end gap-2"><Checkbox id="undone-too" checked={undoneToo} onCheckedChange={(checked) => setUndoneToo(checked === true)} /><Label htmlFor="undone-too">Show undone matches too</Label></div>
    <PagedTable label="Matches" query={query} schema={bankMatchSchema} table={table} columns={columns} unread="The matches could not be read." empty="Nothing is matched yet" />
    {undoing ? <ReasonDialog title="Undo this match?" description="Both sides wait to be matched again. What was posted to the ledger stays." label="Reason" confirmLabel="Undo" busyLabel="Undoing…" maxLength={500} require={ledgerKeys.undoBankMatch} onClose={() => setUndoing(null)}
      onConfirm={async (reason) => { const result = await undo({ ...ledgerAudit.bank, companyId: company.id, id: undoing.id, domainEntitiesFinanceLedgerFinanceReasonRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Match undone"); return null; }} /> : null}</>;
}
