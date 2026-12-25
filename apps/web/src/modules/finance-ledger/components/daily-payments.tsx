import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { TableMenu } from "@/shared/actions";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatMoney } from "@/shared/procurement/price";
import { useConfirmDailyPaymentMutation, useDailyBankAccountsQuery, useDailyPaymentsQuery } from "../api/daily-api";
import { useRead } from "../hooks/use-read";
import { confirmFormSchema, dailyBankSchema, dailyPaymentSchema, otherCurrency, type ConfirmFormValues, type DailyBank, type DailyPayment } from "../lib/daily";
import { dateText, dayInBooks, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { ProblemNote } from "./ledger-frame";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";

const column = dataTableColumns<DailyPayment>();

function ConfirmDialog({ company, payment, banks, onClose }: { company: LedgerCompany; payment: DailyPayment; banks: DailyBank[]; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.confirmPayment); const [confirm, confirming] = useConfirmDailyPaymentMutation(); const [message, setMessage] = useState("");
  const [today] = useState(() => dayInBooks(company)); const options = banks.map((item) => ({ value: item.id, label: item.currency ? `${item.name} (${item.currency})` : item.name }));
  const form = useForm<ConfirmFormValues>({ resolver: zodResolver(confirmFormSchema(banks, payment.currencyId)), defaultValues: { paidOn: today, bank: options.length === 1 ? options[0] ?? null : null, bankAmount: null } });
  const chosen = form.watch("bank")?.value; const other = otherCurrency(banks, chosen, payment.currencyId); const currency = banks.find((item) => item.id === chosen)?.currency;
  const fields: WizardField<ConfirmFormValues>[] = [
    { type: InputTypes.DATE, name: "paidOn", label: "Day the money moved", required: true, maxDate: today ?? undefined },
    ...(banks.length ? [{ type: InputTypes.SELECT, name: "bank", label: payment.received ? "Into bank account" : "From bank account", mode: "single", source: "sync", options, required: true, placeholder: "Choose the account" } as const] : []),
    ...(other ? [{ type: InputTypes.NUMBER, name: "bankAmount", label: `What moved on the account${currency ? `, in ${currency}` : ""}`, min: 0, required: true, description: "Without charges of the bank. Those are posted apart." } as const] : []),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.paidOn) return;
    setMessage("");
    const result = await confirm({ ...ledgerAudit.daily, companyId: company.id, id: payment.factId, domainEntitiesFinanceLedgerConfirmFinancePaymentRequest: { paidOn: dateText(values.paidOn), bankAccountId: values.bank?.value ?? null, bankAmount: other ? values.bankAmount : null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Payment confirmed and posted"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={payment.received ? "Did the money come in?" : "Did the money leave?"} description={`${formatMoney(payment.amount, payment.currency)} ${payment.received ? "from" : "to"} ${payment.paidTo ?? "an unknown name"}${payment.for ? ` for ${payment.for}` : ""}. Confirm it only once the bank shows it. This posts it and settles the document.`}
    form={form} fields={fields} submitLabel="Confirm" busy={confirming.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

/** Loads the bank accounts first, so the form asks for one from the start. */
function Confirming({ company, payment, onClose }: { company: LedgerCompany; payment: DailyPayment; onClose: () => void }) {
  const query = useDailyBankAccountsQuery({ ...ledgerAudit.daily, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const { data, problem } = useRead(query, dailyBankSchema.array(), "The bank accounts could not be read.");
  if (problem) return <ProblemNote message={problem} onRetry={() => void query.refetch()} />;
  return data ? <ConfirmDialog company={company} payment={payment} banks={data} onClose={onClose} /> : null;
}

/** Payments approved in daily work. They reach the books once a person saw the money move. */
export function DailyPayments({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser(); const [confirming, setConfirming] = useState<DailyPayment | null>(null); const table = useServerTable({ pageSize: 20, resetKey: company.id });
  const query = useDailyPaymentsQuery({ ...ledgerAudit.daily, companyId: company.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => column.columns([
    column.accessor("paymentDate", { header: "Date", size: 105, cell: ({ row }) => ledgerDate(row.original.paymentDate) }),
    column.accessor("paidTo", { header: "Name", size: 230, cell: ({ row: { original: payment } }) => twoLines(<span className="font-medium">{payment.paidTo ?? "Unknown"}</span>, payment.received ? "Money received" : "Money paid") }),
    column.accessor("for", { header: "For", size: 170, cell: ({ row: { original: payment } }) => twoLines(payment.for ?? "–", payment.reference) }),
    column.accessor("amount", { header: rightHead("Amount"), size: 140, cell: ({ row: { original: payment } }) => rightCell(formatMoney(payment.amount, payment.currency)) }),
    column.accessor("recordedBy", { header: "Recorded by", size: 175, cell: ({ row: { original: payment } }) => twoLines(payment.recordedBy ?? "–", payment.recordedById === me?.id ? "Another person must confirm it" : null) }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: payment } }) => payment.recordedById === me?.id ? null : <TableMenu label={`Actions for payment ${payment.reference ?? payment.paidTo ?? ""}`} items={[
      { id: "confirm", label: "Confirm", icon: Check, require: ledgerKeys.confirmPayment, onSelect: () => setConfirming(payment) }]} /> }),
  ]), [me?.id]);
  return <><PagedTable label="Payments to confirm" query={query} schema={dailyPaymentSchema} table={table} columns={columns} unread="The payments could not be read." empty="No payment waits for confirmation" />
    {confirming ? <Confirming key={confirming.id} company={company} payment={confirming} onClose={() => setConfirming(null)} /> : null}</>;
}
