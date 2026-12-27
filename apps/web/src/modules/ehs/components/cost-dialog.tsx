import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useRecordActionsQuery } from "../api/action-api";
import { reportAudit, useAddCostMutation, useEditCostMutation } from "../api/report-api";
import { openChoices, optionOf, useEhsOptions, withKept } from "../hooks/use-choices";
import { useDiscard } from "../hooks/use-discard";
import { dayDate, dayValue } from "../lib/actions";
import { costTotal, showMoney } from "../lib/costs";
import { ofReport } from "../lib/records";
import { costKeys } from "../lib/reports";
import { actionLinesSchema } from "../schemas/action-schema";
import { costFormSchema, type CostValues, type IncidentCost } from "../schemas/cost-schema";
import type { Report } from "../schemas/report-schema";

const wide = "md:col-span-2";
const valuesOf = (cost: IncidentCost | null): CostValues => ({
  title: cost?.title ?? "", type: cost ? optionOf(cost.type) : null, currency: cost ? optionOf(cost.currency) : null, date: cost ? dayDate(cost.date) : null, rate: cost?.rate ?? null, quantity: cost?.quantity ?? null,
  action: cost?.actionId ? { value: cost.actionId, label: cost.action ?? "Unnamed" } : null, notes: cost?.notes ?? "",
});

/** Adds a cost to an incident, or changes one. It is a part of the incident, so the version of that guards it. */
export function CostDialog({ report, cost, onClose }: { report: Report; cost: IncidentCost | null; onClose: () => void }) {
  const [version] = useState(report.version);
  const { options } = useEhsOptions();
  const [add] = useAddCostMutation(), [edit] = useEditCostMutation();
  const permission = usePermissionAction({ kind: "all", permissions: [costKeys.view, cost ? costKeys.edit : costKeys.add] });
  const given = useRecordActionsQuery(ofReport(report)), actions = useMemo(() => { const parsed = actionLinesSchema.safeParse(given.data); return parsed.success ? parsed.data.map((action) => ({ value: action.id, label: `${action.number} · ${action.title}` })) : []; }, [given.data]);
  const form = useForm<CostValues>({ resolver: zodResolver(costFormSchema), defaultValues: valuesOf(cost) });
  const [rate, quantity, chosen] = useWatch({ control: form.control, name: ["rate", "quantity", "currency"] });
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty, onClose);
  const currencies = [...(cost ? [cost.currency] : []), ...(options?.currencies ?? [])], currency = currencies.find((item) => item.id === chosen?.value);
  const fields: WizardField<CostValues>[] = [
    { type: InputTypes.TEXT, name: "title", label: "What the cost is for", required: true, className: wide, description: "Do not write the names of people who were hurt." },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "type", label: "Cost type", required: true, options: openChoices(options?.costTypes ?? [], cost ? [cost.type] : []), placeholder: "Choose the type" },
    { type: InputTypes.DATE, name: "date", label: "Date", required: true, maxDate: new Date() },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "currency", label: "Currency", required: true, options: withKept((options?.currencies ?? []).map(optionOf), cost ? [optionOf(cost.currency)] : []), placeholder: "Choose the currency", className: wide },
    { type: InputTypes.NUMBER, name: "rate", label: "Rate", required: true, min: 0, step: 0.01, description: "The cost of one." }, { type: InputTypes.NUMBER, name: "quantity", label: "Quantity", required: true, min: 0, step: 1 },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "action", label: "For an action", options: withKept(actions, cost?.actionId ? [{ value: cost.actionId, label: cost.action ?? "Unnamed" }] : []), placeholder: "Not for one action", className: wide },
    { type: InputTypes.TEXTAREA, name: "notes", label: "Notes", rows: 2, className: wide },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied || !values.type || !values.currency || !values.date || values.rate === null || values.quantity === null) return;
    setBusy(true);
    const sent = { title: values.title, typeId: values.type.value, currencyId: values.currency.value, date: dayValue(values.date), rate: values.rate, quantity: values.quantity, notes: values.notes || null, actionId: values.action?.value ?? null, version };
    const result = cost ? await edit({ ...reportAudit, id: report.id, costId: cost.id, domainEntitiesEhsSaveEhsIncidentCostRequest: sent }) : await add({ ...reportAudit, id: report.id, domainEntitiesEhsSaveEhsIncidentCostRequest: sent });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(cost ? "Cost saved" : "Cost added");
    onClose();
  });
  const total = rate && quantity && rate > 0 && quantity > 0 && currency ? showMoney(costTotal(rate, quantity), currency) : "–";
  return <FormDialog allowed={permission.allowed && Boolean(options)} title={cost ? "Edit cost" : "Add cost"} description={`A cost of ${report.number}. Nothing is posted to finance.`} form={form} fields={fields} submitLabel={cost ? "Save cost" : "Add cost"} busy={busy} message={message}
    footnote={<><p className="text-sm">Total: <strong className="tabular-nums">{total}</strong></p>{notice}</>} onClose={close} onSubmit={(event) => { void submit(event); }} />;
}
