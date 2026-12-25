import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes as S } from "@/shared/forms/input-types";
import { formatMoney } from "@/shared/procurement/price";
import { useApproveFacilityLimitMutation, useChangeFacilityLimitMutation, useCloseFacilityMutation, useCreateFacilityMutation, useFacilityOptionsQuery, useRejectFacilityLimitMutation } from "../api/ledger-api";
import { fundingOptionsSchema, type Facility, type FacilityLimit } from "../lib/funding";
import { amountOf, dayFormSchema, facilityFormSchema, limitFormSchema, type DayFormValues, type FacilityFormValues, type LimitFormValues } from "../lib/funding-forms";
import { currencyName, dateText, dayInBooks, ledgerAudit, ledgerDate, ledgerKeys as k, localDay, type LedgerCompany } from "../lib/ledger";

interface StepProps { company: LedgerCompany; facility: Facility; onClose: () => void }

export function FacilityDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(k.createFacility); const [create, creating] = useCreateFacilityMutation(); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const query = useFacilityOptionsQuery({ ...ledgerAudit.facilities, companyId: company.id }, { skip: !permission.allowed, refetchOnMountOrArgChange: true });
  const lists = useMemo(() => { const parsed = fundingOptionsSchema.safeParse(query.data ?? {}); return parsed.success ? parsed.data : null; }, [query.data]);
  const form = useForm<FacilityFormValues>({ resolver: zodResolver(facilityFormSchema), defaultValues: { name: "", reference: "", bank: null, currency: { value: company.ledgerCurrency.id, label: currencyName(company.ledgerCurrency) }, warnAtPercent: 80, security: "", limit: null, fromDate: dayInBooks(company), expiresOn: null } });
  const fields: WizardField<FacilityFormValues>[] = [
    { type: S.TEXT, name: "name", label: "Name", required: true, placeholder: "For example, Import line 2026" }, { type: S.TEXT, name: "reference", label: "The bank's number" },
    { type: S.SELECT, name: "bank", label: "Bank or lender", mode: "single", source: "sync", searchable: true, options: (lists?.names ?? []).map((item) => ({ value: item.id, label: item.name })), required: true, description: "Not in the list? Add it to the customers and suppliers first." },
    { type: S.SELECT, name: "currency", label: "Currency", mode: "single", source: "sync", searchable: true, options: (lists?.currencies ?? []).map((item) => ({ value: item.id, label: currencyName(item) })), required: true },
    { type: S.NUMBER, name: "limit", label: "Limit", min: 0, step: 0.01, required: true }, { type: S.NUMBER, name: "warnAtPercent", label: "Warn when this much is used, in percent", min: 1, max: 100, required: true },
    { type: S.DATE, name: "fromDate", label: "From", required: true }, { type: S.DATE, name: "expiresOn", label: "Last day", required: true }, { type: S.TEXTAREA, name: "security", label: "Security and conditions" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } if (!values.fromDate || !values.expiresOn || !values.bank || !values.currency) return;
    setMessage(""); const result = await create({ ...ledgerAudit.facilities, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceFacilityRequest: { requestId, name: values.name, reference: values.reference || null, bankId: values.bank.value, currencyId: values.currency.value, limit: amountOf(values.limit),
      fromDate: dateText(values.fromDate), expiresOn: dateText(values.expiresOn), warnAtPercent: values.warnAtPercent, security: values.security || null } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Facility sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="New facility" description="The most a bank lends or stands for. Another person approves the limit before anything can use it." form={form} fields={fields} submitLabel="Send for approval" busy={creating.isLoading} message={message || (query.error ? apiErrorMessage(query.error) : "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function LimitDialog({ company, facility, onClose }: StepProps) {
  const permission = usePermissionAction(k.editFacilityLimit); const [change, changing] = useChangeFacilityLimitMutation(); const [message, setMessage] = useState("");
  const form = useForm<LimitFormValues>({ resolver: zodResolver(limitFormSchema), defaultValues: { limit: facility.limit, fromDate: dayInBooks(company), expiresOn: facility.expiresOn ? localDay(facility.expiresOn) : null, reason: "" } });
  const fields: WizardField<LimitFormValues>[] = [{ type: S.NUMBER, name: "limit", label: `Limit, in ${currencyName(facility.currency)}`, min: 0, step: 0.01, required: true }, { type: S.DATE, name: "fromDate", label: "From", required: true }, { type: S.DATE, name: "expiresOn", label: "Last day", required: true }, { type: S.TEXTAREA, name: "reason", label: "Reason", required: true }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } if (!values.fromDate || !values.expiresOn) return;
    setMessage(""); const result = await change({ ...ledgerAudit.facilities, companyId: company.id, id: facility.id, domainEntitiesFinanceLedgerChangeFinanceFacilityLimitRequest: { limit: amountOf(values.limit), fromDate: dateText(values.fromDate), expiresOn: dateText(values.expiresOn), reason: values.reason } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("New limit sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Change the limit of ${facility.name}`} description="Another person approves it. The old limit counts until the new one starts." form={form} fields={fields} submitLabel="Send for approval" busy={changing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function CloseFacilityDialog({ company, facility, onClose }: StepProps) {
  const permission = usePermissionAction(k.closeFacility); const [close, closing] = useCloseFacilityMutation(); const [message, setMessage] = useState("");
  const form = useForm<DayFormValues>({ resolver: zodResolver(dayFormSchema), defaultValues: { date: dayInBooks(company) } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } if (!values.date) return;
    setMessage(""); const result = await close({ ...ledgerAudit.facilities, companyId: company.id, id: facility.id, domainEntitiesFinanceLedgerCloseFinanceFacilityRequest: { date: dateText(values.date) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Facility closed"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`Close ${facility.name}?`} description="Nothing can use it any more. Every loan, credit and guarantee under it must be closed first." form={form} fields={[{ type: S.DATE, name: "date", label: "Closed on", required: true }]} columns="" submitLabel="Close" busy={closing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function DecideLimitDialog({ company, facility, limit, approving, onClose }: StepProps & { limit: FacilityLimit; approving: boolean }) {
  const [approve] = useApproveFacilityLimitMutation(); const [reject] = useRejectFacilityLimitMutation(); const base = { ...ledgerAudit.facilities, companyId: company.id, id: limit.id };
  const about = `${facility.name}: ${formatMoney(limit.limit, facility.currency.symbol)} from ${ledgerDate(limit.fromDate)} to ${ledgerDate(limit.expiresOn)}.`;
  if (approving) return <ConfirmActionDialog title="Approve the limit?" description={about} confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={k.approveFacilityLimit} onClose={onClose} onConfirm={async () => { const result = await approve(base); if ("error" in result) return apiErrorMessage(result.error); toast.success("Limit approved"); return null; }} />;
  return <ReasonDialog title="Reject the limit?" description={about} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={k.rejectFacilityLimit} onClose={onClose} onConfirm={async (reason) => { const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Limit rejected"); return null; }} />;
}
