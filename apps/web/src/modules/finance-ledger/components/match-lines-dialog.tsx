import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useBankLedgerLinesQuery, useMatchBankLinesMutation } from "../api/bank-api";
import { ledgerLineSchema, lineName, sumOf, type BankAccount, type BankLine, type LedgerLine } from "../lib/bank";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";
import { statementAmount } from "../lib/statements";

const column = dataTableColumns<LedgerLine>();

/** Finds the entries one bank line stands for. Several entries can be one amount at the bank, as for a deposit of many cheques. */
export function MatchLinesDialog({ company, account, line, onClose }: { company: LedgerCompany; account: BankAccount; line: BankLine; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.matchBankLine); const [match, matching] = useMatchBankLinesMutation(); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const [search, setSearch] = useState(""); const [picked, setPicked] = useState<LedgerLine[]>([]); const table = useServerTable({ pageSize: 10, resetKey: search });
  const query = useBankLedgerLinesQuery({ ...ledgerAudit.bank, companyId: company.id, id: account.id, page: table.page, pageSize: table.pageSize, ...(search.trim() ? { searchQuery: search.trim() } : {}) }, { refetchOnMountOrArgChange: true });
  const rows = useMemo(() => { const read = ledgerLineSchema.array().safeParse(query.currentData?.data ?? []); return read.success ? read.data : []; }, [query.currentData]);
  const symbol = account.currency.symbol; const total = sumOf(picked); const agrees = picked.length > 0 && total === line.amount;
  const columns = useMemo(() => column.columns([
    column.accessor("date", { header: "Date", size: 105, cell: ({ row }) => ledgerDate(row.original.date) }),
    column.accessor("description", { header: "In the books", size: 300, cell: ({ row: { original } }) => twoLines(original.description, `Entry ${original.entryNumber}${original.reference ? `, ${original.reference}` : ""}`) }),
    column.accessor("amount", { header: rightHead("Amount"), size: 140, cell: ({ row }) => rightCell(statementAmount(row.original.amount, symbol)) }),
  ]), [symbol]);
  // Ticks from other pages stay: only what this page shows can be added or taken away here.
  const choose = (selected: ReadonlySet<string>) => { setMessage(""); setPicked((now) => [...now.filter((item) => selected.has(item.id)), ...rows.filter((item) => selected.has(item.id) && !now.some((old) => old.id === item.id))]); };
  const submit = async () => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!agrees) { setMessage("The chosen entries must add up to exactly what the bank shows."); return; }
    setMessage("");
    const result = await match({ ...ledgerAudit.bank, companyId: company.id, id: account.id, domainEntitiesFinanceLedgerMatchFinanceBankLinesRequest: { requestId, statementLineIds: [line.id], entryLineIds: picked.map((item) => item.id) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Matched"); onClose();
  };
  return <Dialog open onOpenChange={(open) => { if (!open && !matching.isLoading) onClose(); }}><DialogContent className="sm:max-w-3xl">
    <DialogHeader><DialogTitle>Find in the books</DialogTitle><DialogDescription>The bank: {ledgerDate(line.date)}, {statementAmount(line.amount, symbol)}, {lineName(line)}. Tick the entries that make up this amount.</DialogDescription></DialogHeader>
    <DialogBody className="space-y-3"><Input type="search" aria-label="Search the books" placeholder="Name, reference or entry" value={search} onChange={(event) => setSearch(event.target.value)} />
      <PagedTable label="Entries not at the bank yet" query={query} schema={ledgerLineSchema} table={table} columns={columns} unread="The entries could not be read." empty="Nothing in the books waits for the bank" selection={{ selected: new Set(picked.map((item) => item.id)), onChange: choose }} />
      <p role="status" className="text-sm">{picked.length ? <>Chosen {statementAmount(total, symbol)} of {statementAmount(line.amount, symbol)}{agrees ? "" : `, ${statementAmount(sumOf([{ amount: line.amount }, { amount: -total }]), symbol)} to go`}</> : "Nothing chosen yet"}</p>
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}</DialogBody>
    <DialogFooter><Button variant="outline" disabled={matching.isLoading} onClick={onClose}>Cancel</Button><Button disabled={matching.isLoading || !agrees || !permission.allowed} onClick={() => void submit()}>{matching.isLoading ? <><Spinner />Matching…</> : "Match"}</Button></DialogFooter>
  </DialogContent></Dialog>;
}
