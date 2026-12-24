import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useAskAssetChange } from "../hooks/use-ask-asset-change";
import { useAssetOptions, useAssetSearches } from "../hooks/use-asset-options";
import { changeDetails, changeFormSchema, emptyChange, planValues, sales, settlements, type ChangeFormValues } from "../lib/asset-forms";
import { assetStatus, changeSteps, methodLabel, type Asset, type ChangeStep } from "../lib/assets";
import { currencyName, dateText, dayInBooks, ledgerAudit, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";
import { billCosts, changePlanFields } from "../lib/plan-fields";
import { statementAmount } from "../lib/statements";

type Fields = WizardField<ChangeFormValues>[];

/** Asks for one change of an asset. The server works it out at once, so what cannot work is refused here with the reason. */
export function AssetChangeDialog({ company, asset, step, onClose }: { company: LedgerCompany; asset: Asset; step: ChangeStep; onClose: () => void }) {
  const words = changeSteps[step]; const permission = usePermissionAction(words.key); const { has } = useAccess();
  const { ask, busy } = useAskAssetChange(step); const { choices, problem } = useAssetOptions(company); const search = useAssetSearches(company);
  const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const ledger = currencyName(company.ledgerCurrency); const money = (amount: number) => statementAmount(amount, company.ledgerCurrency.symbol); const building = asset.status === assetStatus.building;
  const known = asset.terms ?? asset.plan;
  const form = useForm<ChangeFormValues>({ resolver: zodResolver(changeFormSchema(step)), defaultValues: { ...emptyChange(dayInBooks(company)), currency: { value: company.ledgerCurrency.id, label: ledger }, ...(known && step !== "life" ? planValues(known, methodLabel(known.method)) : {}) } });
  const values = form.watch(); const byEntry = values.settled === "entry"; const days = { minDate: localDay(company.firstDate), maxDate: localDay(company.lastDate) };
  const paid = (who: string, label: string): Fields => [...(values.settled === "owed" ? [{ type: InputTypes.SELECT, name: "party", label: who, mode: "single", source: "sync", searchable: true, options: choices.parties, required: true } as const, { type: InputTypes.DATE, name: "dueDate", label: "Due" } as const] : []), ...(byEntry ? [] : [{ type: InputTypes.TEXT, name: "document", label } as const])];
  const currency: Fields = [{ type: InputTypes.SELECT, name: "currency", label: "Currency", mode: "single", source: "sync", options: choices.currencies, required: true }];
  // A changed value is depreciated over what is left of the life, unless the person says otherwise.
  const onwards: Fields = building ? [] : [{ type: InputTypes.CHECKBOX, name: "newPlan", label: "Change how it is depreciated from now on too", className: "md:col-span-2" }, ...(values.newPlan ? changePlanFields(values.method, ledger) : [])];
  const own: Record<ChangeStep, () => Fields> = {
    costs: () => [{ type: InputTypes.RADIO, name: "settled", label: "How it is paid", options: settlements.filter((item) => item.value !== "entry" || has(ledgerKeys.viewEntries)), required: true, className: "md:col-span-2" },
      ...(byEntry ? [{ type: InputTypes.SELECT, name: "entry", label: "The entry", mode: "single", source: "async", loadOptions: search.entries, required: true, className: "md:col-span-2" } as const] : currency), ...paid("Supplier", "Bill number"), ...billCosts.slice(0, byEntry ? 6 : 9), ...onwards],
    "put-in-use": () => [{ type: InputTypes.DATE, name: "readyOn", label: "Ready for use on", required: true }, ...changePlanFields(values.method, ledger)],
    life: () => changePlanFields(values.method, ledger),
    revalue: () => [{ type: InputTypes.NUMBER, name: "value", label: `New value, in ${ledger}`, min: 0, required: true }, ...onwards],
    impair: () => [{ type: InputTypes.NUMBER, name: "value", label: `Can be recovered, in ${ledger}`, min: 0, required: true }, ...onwards],
    restore: () => [{ type: InputTypes.NUMBER, name: "value", label: `Can be recovered now, in ${ledger}`, min: 0, required: true }, ...onwards],
    dispose: () => [{ type: InputTypes.NUMBER, name: "proceeds", label: "Sold for", min: 0, required: true, description: "Zero when it was scrapped." }, ...(values.proceeds > 0 ? [...currency, { type: InputTypes.RADIO, name: "settled", label: "Who has the money", options: [...sales], required: true, className: "md:col-span-2" } as const, ...paid("Buyer", "Invoice number")] : []),
      { type: InputTypes.CHECKBOX, name: "whole", label: "All of it leaves", className: "md:col-span-2" }, ...(values.whole ? [] : [{ type: InputTypes.NUMBER, name: "costPart", label: `What that part once cost, in ${ledger}`, min: 0, required: true } as const])],
    move: () => [{ type: InputTypes.TEXT, name: "location", label: "New place" }, { type: InputTypes.SELECT, name: "department", label: "New department", mode: "single", source: "sync", searchable: true, options: choices.departments }, { type: InputTypes.TEXT, name: "custodian", label: "Kept by" }],
  };
  const fields: Fields = [{ type: InputTypes.DATE, name: "date", label: "Date", required: true, ...days }, { type: InputTypes.TEXT, name: "reason", label: "Reason", required: true }, ...own[step]()];
  const submit = form.handleSubmit(async (made) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!made.date) return;
    setMessage("");
    const result = await ask({ ...ledgerAudit.assets, companyId: company.id, id: asset.id, domainEntitiesFinanceLedgerFinanceAssetChangeRequest: { requestId, date: dateText(made.date), reason: made.reason, details: changeDetails(step, made) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(words.done); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={`${words.title}: ${asset.number}`} description={words.description} form={form} fields={fields} submitLabel="Send for approval" busy={busy} message={message || problem || ""} onSubmit={(event) => void submit(event)} onClose={onClose} wide={step === "costs"}
    footnote={step === "move" ? null : <p className="rounded-md bg-muted p-2 text-sm">In the books now: cost {money(asset.cost)}, depreciation {money(asset.depreciation)}, value {money(asset.value)}{asset.reserve ? `, of which revaluation reserve ${money(asset.reserve)}` : ""}.</p>} />;
}
