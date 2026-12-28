import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, ThumbsDown, ThumbsUp } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useApproveTravelAllowanceMutation, useCreateTravelAllowanceMutation, useRejectTravelAllowanceMutation, useTravelAllowancesQuery } from "../api/ledger-api";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { allowanceFormSchema, type AllowanceFormValues } from "../lib/expense-forms";
import { allowanceSchema, chosenLevel, levelLabel, moneyText, staffLevels, type Allowance } from "../lib/expenses";
import { currencyName, dateText, decision, ledgerAudit, ledgerDate, ledgerKeys, rateStatusLabel, type LedgerCompany } from "../lib/ledger";
import { StatusBadge } from "./ledger-frame";

const column = dataTableColumns<Allowance>();

function AllowanceDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createAllowance); const currencies = useLedgerCurrencies(); const [create, creating] = useCreateTravelAllowanceMutation(); const [message, setMessage] = useState("");
  const form = useForm<AllowanceFormValues>({ resolver: zodResolver(allowanceFormSchema), defaultValues: { place: "", currency: { value: company.ledgerCurrency.id, label: currencyName(company.ledgerCurrency) }, dailyAmount: null, level: null, fromDate: new Date(), isTaxed: false } });
  const fields: WizardField<AllowanceFormValues>[] = [
    { type: InputTypes.TEXT, name: "place", label: "Place", required: true, placeholder: "Such as Kumasi, or Europe" },
    { type: InputTypes.SELECT, name: "level", label: "For", mode: "single", source: "sync", options: staffLevels.map((label, value) => ({ value: String(value), label })), placeholder: "Everybody", description: "A level without its own amount gets the one for everybody." },
    { type: InputTypes.DATE, name: "fromDate", label: "From", required: true },
    { type: InputTypes.NUMBER, name: "dailyAmount", label: "Amount for a day", required: true, min: 0, step: 0.01 },
    { type: InputTypes.SELECT, name: "currency", label: "Currency", required: true, mode: "single", source: "sync", searchable: true, options: currencies.options, placeholder: "Choose a currency" },
    { type: InputTypes.SWITCH, name: "isTaxed", label: "Taxed as pay", className: "md:col-span-2", description: "The approver of a claim is told that payroll must tax it. Off when the allowance only covers costs. Confirm it with your accountant." },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.fromDate) return;
    setMessage(""); const level = chosenLevel(values.level?.value);
    const result = await create({ ...ledgerAudit.expenseSetup, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceTravelAllowanceRequest: { place: values.place, ...(level === null ? {} : { level }), currencyId: values.currency?.value ?? "", dailyAmount: values.dailyAmount ?? 0, fromDate: dateText(values.fromDate), isTaxed: values.isTaxed } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Allowance sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="New travel allowance" description="A fixed amount for each day of a trip, paid without receipts. A new amount for the same place and staff replaces the old one from its day on." form={form} fields={fields} submitLabel="Send for approval" busy={creating.isLoading}
    message={message || (currencies.error ?? "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

/** Fixed amounts a day by place. Another person approves each before it can be claimed. */
export function TravelAllowances({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser(); const [step, setStep] = useState<{ kind: "new" } | { kind: "approve" | "reject"; item: Allowance } | null>(null); const close = () => setStep(null);
  const [approve] = useApproveTravelAllowanceMutation(); const [reject] = useRejectTravelAllowanceMutation(); const ask = { ...ledgerAudit.expenseSetup, companyId: company.id };
  const table = useServerTable({ pageSize: 20, resetKey: company.id });
  const query = useTravelAllowancesQuery({ ...ask, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? allowanceSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => column.columns([
    column.accessor("place", { header: "Place", size: 130 }),
    column.accessor((row) => levelLabel(row.level), { id: "level", header: "For", size: 125 }),
    column.accessor("dailyAmount", { header: "For a day", size: 125, cell: ({ row }) => moneyText(row.original.dailyAmount, row.original.currency) }),
    column.accessor("isTaxed", { header: "Taxed as pay", size: 100, cell: ({ row }) => row.original.isTaxed ? "Yes" : "No" }),
    column.accessor("fromDate", { header: "From", size: 105, cell: ({ row }) => ledgerDate(row.original.fromDate) }),
    column.accessor("status", { header: "Status", size: 130, cell: ({ row: { original: item } }) => <div className="whitespace-normal"><StatusBadge status={item.status} label={rateStatusLabel(item.status)} />{item.decisionReason ? <div className="text-xs text-muted-foreground">{item.decisionReason}</div> : null}</div> }),
    column.accessor((row) => row.createdBy ?? "", { id: "by", header: "Prepared by", size: 120 }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: item } }) => item.status !== decision.waiting ? null : <TableMenu label={`Actions for ${item.place}`} items={[
      ...(item.createdById === me?.id ? [] : [{ id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveAllowance, onSelect: () => setStep({ kind: "approve", item }) }]),
      { id: "reject", label: "Reject", icon: ThumbsDown, require: ledgerKeys.rejectAllowance, onSelect: () => setStep({ kind: "reject", item }) }]} /> }),
  ]), [me?.id]);
  return <>
    <PermissionGuard require={ledgerKeys.createAllowance}><div className="flex justify-end"><Button size="sm" onClick={() => setStep({ kind: "new" })}><Plus />New allowance</Button></div></PermissionGuard>
    <ServerDataTable label="Travel allowances" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
      onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The allowances could not be read." : null} emptyTitle="No travel allowances yet" />
    {step?.kind === "new" ? <AllowanceDialog company={company} onClose={close} /> : null}
    {step?.kind === "approve" ? <ConfirmActionDialog title={`Approve the allowance for ${step.item.place}?`} description={`${moneyText(step.item.dailyAmount, step.item.currency)} for each day from ${ledgerDate(step.item.fromDate)}${step.item.isTaxed ? ", taxed as pay" : ""}.`} confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={ledgerKeys.approveAllowance} onClose={close} onConfirm={async () => {
      const result = await approve({ ...ask, id: step.item.id }); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Allowance approved"); return null;
    }} /> : null}
    {step?.kind === "reject" ? <ReasonDialog title={`Reject the allowance for ${step.item.place}?`} description={`${moneyText(step.item.dailyAmount, step.item.currency)} for a day.`} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectAllowance} onClose={close} onConfirm={async (reason) => {
      const result = await reject({ ...ask, id: step.item.id, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Allowance rejected"); return null;
    }} /> : null}
  </>;
}
