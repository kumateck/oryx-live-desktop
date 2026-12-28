import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ReasonDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes as S } from "@/shared/forms/input-types";
import { useConfirmCovenantMutation, useCovenantOptionsQuery, useCreateCovenantMutation, useEndCovenantMutation } from "../api/ledger-api";
import { covenantOptionsSchema, covenantState, measures, type Covenant } from "../lib/funding";
import { covenantFormSchema, dayFormSchema, picked, type CovenantFormValues, type DayFormValues } from "../lib/funding-forms";
import { dateText, dayInBooks, ledgerAudit, ledgerDate, ledgerKeys as k, type LedgerCompany } from "../lib/ledger";

const sides = [{ value: "least", label: "At least the limit" }, { value: "most", label: "At most the limit" }];
interface StepProps { company: LedgerCompany; covenant: Covenant; onClose: () => void }

export function CovenantDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(k.createCovenant); const [create, creating] = useCreateCovenantMutation(); const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const query = useCovenantOptionsQuery({ ...ledgerAudit.fundingControl, companyId: company.id }, { skip: !permission.allowed, refetchOnMountOrArgChange: true });
  const lists = useMemo(() => { const parsed = covenantOptionsSchema.safeParse(query.data ?? {}); return parsed.success ? parsed.data : null; }, [query.data]);
  const form = useForm<CovenantFormValues>({ resolver: zodResolver(covenantFormSchema), defaultValues: { name: "", about: null, measure: null, side: null, limit: Number.NaN, warnWithinPercent: 10, firstTestOn: null, everyMonths: 3, owner: null } });
  const fields: WizardField<CovenantFormValues>[] = [
    { type: S.TEXT, name: "name", label: "Name", required: true, placeholder: "For example, Debt to equity of the import line" },
    { type: S.SELECT, name: "about", label: "Facility or loan", mode: "single", source: "sync", searchable: true, options: [...(lists?.facilities ?? []).map((item) => ({ value: `facility:${item.id}`, label: `Facility ${item.name}` })), ...(lists?.loans ?? []).map((item) => ({ value: `loan:${item.id}`, label: `Loan ${item.name}` }))], required: true },
    { type: S.SELECT, name: "measure", label: "Figure", mode: "single", source: "sync", options: [...measures], required: true }, { type: S.SELECT, name: "side", label: "The figure must be", mode: "single", source: "sync", options: sides, required: true },
    { type: S.NUMBER, name: "limit", label: "Limit", step: 0.0001, required: true }, { type: S.NUMBER, name: "warnWithinPercent", label: "Warn this close to the limit, in percent", min: 0, max: 100, required: true },
    { type: S.DATE, name: "firstTestOn", label: "First test day", required: true }, { type: S.NUMBER, name: "everyMonths", label: "Months between tests", min: 0, max: 60, required: true, description: "Zero when it is tested once." },
    { type: S.SELECT, name: "owner", label: "Looked after by", mode: "single", source: "sync", searchable: true, options: (lists?.people ?? []).map((item) => ({ value: item.id, label: item.name })), required: true },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } if (!values.about || !values.firstTestOn || !values.owner) return;
    const [kind, id] = values.about.value.split(":"); if (!id) return;
    setMessage(""); const result = await create({ ...ledgerAudit.fundingControl, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceCovenantRequest: { requestId, name: values.name, facilityId: kind === "facility" ? id : null, fundingId: kind === "loan" ? id : null, measure: picked(values.measure?.value, [0, 1, 2, 3, 4], 0), atLeast: values.side?.value === "least",
      limit: values.limit, warnWithinPercent: values.warnWithinPercent, firstTestOn: dateText(values.firstTestOn), everyMonths: values.everyMonths, ownerId: values.owner.value } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Promise added"); onClose();
  });
  return <FormDialog wide allowed={permission.allowed} title="New promise to a bank" description="ORYX works the figure out from the posted entries. Check that the bank's agreement means the same figure." form={form} fields={fields} submitLabel="Add" busy={creating.isLoading} message={message || (query.error ? apiErrorMessage(query.error) : "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function ConfirmCovenantDialog({ company, covenant, onClose }: StepProps) {
  const [confirm] = useConfirmCovenantMutation(); const good = covenant.state === covenantState.met || covenant.state === covenantState.close;
  return <ReasonDialog title={`Confirm the test of ${ledgerDate(covenant.nextTestOn ?? "")}?`} description={`${covenant.name}. The figure of that day is kept with your name.${good ? "" : " It is not kept now, so say what was agreed with the bank."}`} label="What was agreed or checked" confirmLabel="Confirm" busyLabel="Confirming…" maxLength={500} require={k.confirmCovenant} onClose={onClose} onConfirm={async (note) => {
    if (!covenant.nextTestOn) return "This promise has no next test.";
    const result = await confirm({ ...ledgerAudit.fundingControl, companyId: company.id, id: covenant.id, domainEntitiesFinanceLedgerConfirmFinanceCovenantRequest: { testedOn: covenant.nextTestOn.slice(0, 10), note } }); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Test confirmed"); return null;
  }} />;
}

export function EndCovenantDialog({ company, covenant, onClose }: StepProps) {
  const permission = usePermissionAction(k.endCovenant); const [end, ending] = useEndCovenantMutation(); const [message, setMessage] = useState("");
  const form = useForm<DayFormValues>({ resolver: zodResolver(dayFormSchema), defaultValues: { date: dayInBooks(company) } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } if (!values.date) return;
    setMessage(""); const result = await end({ ...ledgerAudit.fundingControl, companyId: company.id, id: covenant.id, domainEntitiesFinanceLedgerCloseFinanceFacilityRequest: { date: dateText(values.date) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Promise ended"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`End ${covenant.name}?`} description="It is not tested any more. The confirmed tests stay on record." form={form} fields={[{ type: S.DATE, name: "date", label: "Ended on", required: true }]} columns="" submitLabel="End" busy={ending.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
