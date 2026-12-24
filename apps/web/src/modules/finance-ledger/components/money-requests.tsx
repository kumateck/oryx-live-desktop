import { useMemo, useState } from "react";
import { TableMenu } from "@/shared/actions";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { formatMoney } from "@/shared/procurement/price";
import { useApproveWaitingReceiptMutation, useApproveWaitingTransferMutation, useRejectWaitingReceiptMutation, useRejectWaitingTransferMutation, useWaitingReceiptsQuery, useWaitingTransfersQuery } from "../api/bank-api";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { moneyRequestSchema, type MoneyRequest } from "../lib/payment-setup";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";
import { DecisionDialog, DecisionState, decisionItems, type Step } from "./setup-decision";

const column = dataTableColumns<MoneyRequest>();
const receiptKeys = { approve: ledgerKeys.approveReceipt, reject: ledgerKeys.rejectReceipt }; const transferKeys = { approve: ledgerKeys.approveTransfer, reject: ledgerKeys.rejectTransfer };
const place = (row: MoneyRequest) => row.party ?? row.bankAccount;
const summary = (row: MoneyRequest) => `${formatMoney(row.amount, row.currency.symbol)} ${row.toBankAccount ? `from ${row.bankAccount} to ${row.toBankAccount}, where ${formatMoney(row.receivedAmount, row.toCurrency?.symbol ?? null)} arrived` : `from ${row.party ?? "a customer"} into ${row.bankAccount}`}, ${ledgerDate(row.date)}. Everything is checked again and then posted.`;

function useMoneyColumns(keys: { approve: string; reject: string }, onStep: (row: MoneyRequest, step: Step) => void) {
  const me = useCurrentUser();
  return useMemo(() => column.columns([
    column.accessor("date", { header: "Date", size: 105, cell: ({ row }) => ledgerDate(row.original.date) }),
    column.accessor((row) => place(row), { id: "from", header: "From", size: 175, cell: ({ row: { original: row } }) => twoLines(<span className="font-medium">{place(row)}</span>, row.reference) }),
    column.accessor((row) => row.toBankAccount ?? row.bankAccount, { id: "into", header: "Into", size: 155, cell: ({ row: { original: row } }) => twoLines(row.toBankAccount ?? row.bankAccount) }),
    column.accessor("amount", { header: rightHead("Amount"), size: 130, cell: ({ row: { original: row } }) => rightCell(<><div>{formatMoney(row.amount, row.currency.symbol)}</div>{row.toCurrency && row.toCurrency.id !== row.currency.id ? <div className="text-xs text-muted-foreground">{formatMoney(row.receivedAmount, row.toCurrency.symbol)} arrived</div> : null}</>) }),
    column.accessor((row) => row.createdBy ?? "", { id: "by", header: "Recorded by", size: 135, cell: ({ row: { original: row } }) => twoLines(row.createdBy ?? "–", formatDateTime(row.createdAt)) }),
    column.accessor("status", { header: "Status", size: 120, cell: ({ row }) => <DecisionState row={row.original} me={me?.id} /> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: row } }) => <TableMenu label={`Actions for the money from ${place(row)}, ${row.reference ?? ledgerDate(row.date)}`} items={decisionItems(row, me?.id, keys, (step) => onStep(row, step))} /> }),
  ]), [keys, me?.id, onStep]);
}

type Deciding = { row: MoneyRequest; step: Step } | null;
/** Receipts that wait for a second person, in a company that asks for one. */
export function WaitingReceipts({ company }: { company: LedgerCompany }) {
  const [deciding, setDeciding] = useState<Deciding>(null); const table = useServerTable({ pageSize: 20 }); const [approve] = useApproveWaitingReceiptMutation(); const [reject] = useRejectWaitingReceiptMutation();
  const query = useWaitingReceiptsQuery({ ...ledgerAudit.receipts, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const [onStep] = useState(() => (row: MoneyRequest, step: Step) => setDeciding({ row, step })); const columns = useMoneyColumns(receiptKeys, onStep);
  return <><PagedTable label="Receipts for a second person" query={query} schema={moneyRequestSchema} table={table} columns={columns} unread="The waiting receipts could not be read." empty="Nothing waits for approval" />
    {deciding ? <DecisionDialog step={deciding.step} title="this receipt" what={summary(deciding.row)} rejected="Nothing is posted. The receipt can be recorded again." keys={receiptKeys} onClose={() => setDeciding(null)} save={async (reason) => {
      const base = { ...ledgerAudit.receipts, companyId: company.id, id: deciding.row.id }; const result = reason === null ? await approve(base) : await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); return "error" in result ? apiErrorMessage(result.error) : null;
    }} /> : null}</>;
}

/** Transfers that wait for a second person, in a company that asks for one. */
export function WaitingTransfers({ company }: { company: LedgerCompany }) {
  const [deciding, setDeciding] = useState<Deciding>(null); const table = useServerTable({ pageSize: 20 }); const [approve] = useApproveWaitingTransferMutation(); const [reject] = useRejectWaitingTransferMutation();
  const query = useWaitingTransfersQuery({ ...ledgerAudit.transfers, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const [onStep] = useState(() => (row: MoneyRequest, step: Step) => setDeciding({ row, step })); const columns = useMoneyColumns(transferKeys, onStep);
  return <><PagedTable label="Transfers for a second person" query={query} schema={moneyRequestSchema} table={table} columns={columns} unread="The waiting transfers could not be read." empty="Nothing waits for approval" />
    {deciding ? <DecisionDialog step={deciding.step} title="this transfer" what={summary(deciding.row)} rejected="Nothing is posted. The transfer can be recorded again." keys={transferKeys} onClose={() => setDeciding(null)} save={async (reason) => {
      const base = { ...ledgerAudit.transfers, companyId: company.id, id: deciding.row.id }; const result = reason === null ? await approve(base) : await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); return "error" in result ? apiErrorMessage(result.error) : null;
    }} /> : null}</>;
}
