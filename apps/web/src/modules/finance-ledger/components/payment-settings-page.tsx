import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Settings2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { formatDateTime } from "@/shared/format/dates";
import { PageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useApprovePaymentSettingsMutation, useAskPaymentSettingsMutation, usePaymentSettingsQuery, useRejectPaymentSettingsMutation } from "../api/bank-api";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { paymentSettingsFormSchema, paymentSettingsSchema, settingChanges, settingNumbers, settingRows, type PaymentChoices, type PaymentSettingsFormValues, type PaymentSettingsVersion } from "../lib/payment-setup";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { twoLines } from "./paged-table";
import { DecisionDialog, DecisionState, decisionItems, type Step } from "./setup-decision";

const keys = { approve: ledgerKeys.approvePaymentSettings, reject: ledgerKeys.rejectPaymentSettings };
const column = dataTableColumns<PaymentSettingsVersion>();
const lines = (value: PaymentChoices) => <ul className="space-y-1 text-sm">{settingRows(value).map((row) => <li key={row.label}>{row.label}: <span className="font-medium">{row.value}</span></li>)}</ul>;

function ChangeDialog({ company, now, onClose }: { company: LedgerCompany; now: PaymentChoices; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editPaymentSettings); const [ask, asking] = useAskPaymentSettingsMutation(); const [message, setMessage] = useState("");
  const form = useForm<PaymentSettingsFormValues>({ resolver: zodResolver(paymentSettingsFormSchema), defaultValues: paymentSettingsFormSchema.parse(now) });
  const fields: WizardField<PaymentSettingsFormValues>[] = [
    ...settingNumbers.map((item) => ({ type: InputTypes.NUMBER, name: item.name, label: item.label, min: item.least, max: item.most, required: true, description: item.description }) as const),
    { type: InputTypes.SWITCH, name: "receiptsNeedApproval", label: "Money received needs a second person", description: "A receipt waits, and is posted when another person approves it." },
    { type: InputTypes.SWITCH, name: "transfersNeedApproval", label: "Transfers need a second person", description: "The same for money moved between the company's own accounts." },
    { type: InputTypes.SWITCH, name: "approverMayConfirm", label: "The approver may record payments as paid", description: "Switch it off when the person who approves payments must not record what the bank did." },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await ask({ ...ledgerAudit.paymentSettings, companyId: company.id, domainEntitiesFinanceLedgerAskFinancePaymentSettingsRequest: values });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("New settings sent for approval"); onClose();
  });
  return <FormDialog wide allowed={permission.allowed} title="Change the payment settings" description="The current settings stay until another person approves the new ones." form={form} fields={fields} submitLabel="Send for approval" busy={asking.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

function Settings({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser(); const [changing, setChanging] = useState(false); const [deciding, setDeciding] = useState<{ row: PaymentSettingsVersion; step: Step } | null>(null);
  const [approve] = useApprovePaymentSettingsMutation(); const [reject] = useRejectPaymentSettingsMutation();
  const query = usePaymentSettingsQuery({ ...ledgerAudit.paymentSettings, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? paymentSettingsSchema.safeParse(query.currentData) : null, [query.currentData]);
  const now = parsed?.success ? parsed.data : undefined;
  const columns = useMemo(() => column.columns([
    column.accessor((row) => settingChanges(row), { id: "settings", header: "Change", size: 400, cell: ({ row }) => twoLines(settingChanges(row.original)) }),
    column.accessor((row) => row.createdBy ?? "", { id: "by", header: "Asked by", size: 150, cell: ({ row }) => twoLines(row.original.createdBy ?? "–", formatDateTime(row.original.createdAt)) }),
    column.accessor((row) => row.decidedBy ?? "", { id: "decided", header: "Decided by", size: 150, cell: ({ row }) => twoLines(row.original.decidedBy ?? "–", row.original.decidedAt ? formatDateTime(row.original.decidedAt) : null) }),
    column.accessor("status", { header: "Status", size: 120, cell: ({ row }) => <DecisionState row={row.original} me={me?.id} /> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: row } }) => <TableMenu label={`Actions for the settings of ${formatDateTime(row.createdAt)}`} items={decisionItems(row, me?.id, keys, (step) => setDeciding({ row, step }))} /> }),
  ]), [me?.id]);
  if (query.isLoading) return <PageSkeleton label="Loading payment settings" />;
  if (query.error || (parsed && !parsed.success)) return <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The payment settings could not be read."} onRetry={() => void query.refetch()} />;
  if (!parsed || !now) return <PageSkeleton label="Loading payment settings" />;
  return <><section aria-label="In use now" className="rounded-md border p-4"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="font-medium">In use now</h2><PermissionGuard require={ledgerKeys.editPaymentSettings}><Button size="sm" onClick={() => setChanging(true)}><Settings2 />Change the settings</Button></PermissionGuard></div>
    <dl className="grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-3">{settingRows(now).map((row) => <div key={row.label}><dt className="text-muted-foreground">{row.label}</dt><dd className="font-medium">{row.value}</dd></div>)}</dl></section>
    <ClientDataTable label="Changes of the payment settings" columns={columns} rows={now.versions} getRowId={(row) => row.id} refreshing={query.isFetching} emptyTitle="No changes yet" emptyDescription="The company uses the usual settings." />
    {changing ? <ChangeDialog company={company} now={now} onClose={() => setChanging(false)} /> : null}
    {deciding ? <DecisionDialog step={deciding.step} title="these payment settings" what="They count as soon as you approve, also for bank details approved before." rejected="The current settings stay." keys={keys} onClose={() => setDeciding(null)} save={async (reason) => {
      const base = { ...ledgerAudit.paymentSettings, companyId: company.id, id: deciding.row.id }; const result = reason === null ? await approve(base) : await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); return "error" in result ? apiErrorMessage(result.error) : null;
    }}>{lines(deciding.row)}</DecisionDialog> : null}</>;
}

/** The safeguards of payments a company chooses for itself. */
export function PaymentSettingsPage() {
  return <LedgerFrame title="Payment settings" description="What this company chooses about its payments and its bank: safeguards, warnings and how far to look. Limits are on each bank account.">{(company) => <Settings key={company.id} company={company} />}</LedgerFrame>;
}
