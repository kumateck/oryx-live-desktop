import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useChangeClassRulesMutation, useCreateAssetClassMutation, useEditAssetClassMutation } from "../api/ledger-api";
import { useAssetOptions } from "../hooks/use-asset-options";
import { classFormSchema, classRuleRequest, classValues, firstRuleDay, type ClassFormValues } from "../lib/asset-rule-forms";
import { newestRule } from "../lib/asset-rules";
import { assetKind, assetKindNumber, assetKinds, methods, type AssetClass } from "../lib/assets";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { planQuestions } from "../lib/plan-fields";

/** The rules of a class from a day on: the first ones of a new class, or other ones for a class that exists. Another person approves them. */
export function ClassRulesDialog({ company, from, onClose }: { company: LedgerCompany; from: AssetClass | null; onClose: () => void }) {
  const permission = usePermissionAction(from ? ledgerKeys.changeClassRules : ledgerKeys.createAssetClass);
  const [create, creating] = useCreateAssetClassMutation(); const [change, changing] = useChangeClassRulesMutation(); const [message, setMessage] = useState("");
  const set = from?.rules ?? { inUse: null, next: null, waiting: null }; const newest = newestRule(set); const now = newest?.values ?? null; const { has } = useAccess(); const { choices } = useAssetOptions(company, has(ledgerKeys.viewAssets));
  const form = useForm<ClassFormValues>({ resolver: zodResolver(classFormSchema), defaultValues: { name: from?.name ?? "", kind: from ? assetKinds.find((item) => item.value === String(from.kind)) ?? null : null, ...classValues(now), taxClass: now?.taxClass ? { value: now.taxClass, label: `Class ${now.taxClass}` } : null, from: firstRuleDay(company, set), reason: "" } });
  const ask = planQuestions(form.watch("method"), ""); const leased = assetKindNumber(form.watch("kind")?.value) === assetKind.rightOfUse;
  const fields: WizardField<ClassFormValues>[] = [...(from ? [] : [{ type: InputTypes.TEXT, name: "name", label: "Name", required: true, placeholder: "For example, Laboratory equipment" } as const, { type: InputTypes.SELECT, name: "kind", label: "What is in it", mode: "single", source: "sync", options: [...assetKinds], required: true } as const]),
    { type: InputTypes.SELECT, name: "method", label: "Depreciation", mode: "single", source: "sync", options: [...methods], required: true }, ...(ask.life ? [{ type: InputTypes.NUMBER, name: "months", label: "Life in months", min: 1, required: true } as const] : []), ...(ask.rate ? [{ type: InputTypes.NUMBER, name: "yearRate", label: "Rate of a year, in %", min: 0, max: 100, required: true } as const] : []),
    ...(ask.left ? [{ type: InputTypes.NUMBER, name: "residual", label: "Worth at the end, in % of the cost", min: 0, max: 100 } as const] : []), ...(leased ? [] : [{ type: InputTypes.CHECKBOX, name: "nextMonth", label: "Charged from the month after it is ready", description: "Otherwise the month in which it is ready counts whole." } as const]),
    { type: InputTypes.CHECKBOX, name: "factory", label: "Used in production", description: "Depreciation is overhead, which batches take." }, ...(choices.taxClasses.length && !leased ? [{ type: InputTypes.SELECT, name: "taxClass", label: "Class in the tax book", mode: "single", source: "sync", options: choices.taxClasses } as const] : []),
    { type: InputTypes.DATE, name: "from", label: "Counts from", required: true }, { type: InputTypes.TEXT, name: "reason", label: "Reason" }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const kind = assetKindNumber(values.kind?.value); if (kind === undefined) return;
    setMessage(""); const base = { ...ledgerAudit.assetClasses, companyId: company.id }; const rules = classRuleRequest(values, newest?.id ?? null);
    const result = from ? await change({ ...base, id: from.id, domainEntitiesFinanceLedgerAskFinanceAssetRulesRequest: rules }) : await create({ ...base, domainEntitiesFinanceLedgerCreateFinanceAssetClassRequest: { name: values.name, kind, rules } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Rules sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={from ? `Change the rules of ${from.name}` : "New class"} description={from ? "The new rules count for new assets from that day. Assets that exist keep their own life." : "What a new asset of this class starts from. It can be used once another person approves the rules."} form={form} fields={fields} submitLabel="Send for approval" busy={creating.isLoading || changing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

const nameSchema = z.object({ name: z.string().trim().min(1, "Name the class").max(100, "Keep this within 100 characters"), closed: z.boolean() });
export function ClassNameDialog({ company, from, onClose }: { company: LedgerCompany; from: AssetClass; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editAssetClass); const [edit, editing] = useEditAssetClassMutation(); const [message, setMessage] = useState("");
  const form = useForm<z.infer<typeof nameSchema>>({ resolver: zodResolver(nameSchema), defaultValues: { name: from.name, closed: from.closed } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage(""); const result = await edit({ ...ledgerAudit.assetClasses, companyId: company.id, id: from.id, domainEntitiesFinanceLedgerSaveFinanceAssetClassRequest: { ...values, version: from.version } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Class saved"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Edit class" description="How its assets are depreciated changes through its rules." form={form} fields={[{ type: InputTypes.TEXT, name: "name", label: "Name", required: true }, { type: InputTypes.CHECKBOX, name: "closed", label: "Closed for new assets" }]} submitLabel="Save" busy={editing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}
