import { useEffect, useState } from "react";
import { rulesOf } from "../lib/asset-rules";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard } from "@/shared/forms/form-wizard";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useBuyAssetMutation, useTakeOnAssetMutation } from "../api/ledger-api";
import { useAssetFormFields } from "../hooks/use-asset-form-fields";
import { useAssetOptions, type AssetChoices } from "../hooks/use-asset-options";
import { assetFormSchema, assetPart, classPlan, costTotal, emptyAsset, type AssetFormValues } from "../lib/asset-forms";
import { assetRequest } from "../lib/asset-request";
import { methodLabel } from "../lib/assets";
import { currencyName, dayInBooks, ledgerAudit, ledgerKeys, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { AssetPartsEditor } from "./asset-parts-editor";
import { LedgerFrame, ProblemNote } from "./ledger-frame";

function AssetForm({ company, takeOn, choices }: { company: LedgerCompany; takeOn: boolean; choices: AssetChoices }) {
  const navigate = useNavigate(); const permission = usePermissionAction(takeOn ? ledgerKeys.takeOnAsset : ledgerKeys.buyAsset);
  const [buy, buying] = useBuyAssetMutation(); const [bring, bringing] = useTakeOnAssetMutation(); const busy = buying.isLoading || bringing.isLoading;
  const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const ledger = company.ledgerCurrency; const start = emptyAsset(dayInBooks(company));
  const form = useForm<AssetFormValues>({ resolver: zodResolver(assetFormSchema(takeOn)), defaultValues: { ...start, currency: { value: ledger.id, label: currencyName(ledger) }, ...(takeOn ? { readyOn: null } : {}) } });
  const values = form.watch(); const classId = values.class?.value; const { setValue, getValues } = form;
  // A class proposes how its assets are depreciated. The person can still choose otherwise.
  useEffect(() => {
    const type = choices.classes.find((item) => item.id === classId); const chosen = type ? rulesOf(type) : null; if (!chosen) return;
    const plan = classPlan(chosen, assetPart(getValues()), methodLabel(chosen.method));
    setValue("method", plan.method); setValue("months", plan.months); setValue("yearRate", plan.yearRate); setValue("units", plan.units); setValue("residual", plan.residual); setValue("factory", chosen.factory);
    setValue("taxClass", choices.taxClasses.find((item) => item.value === chosen.taxClass) ?? null);
  }, [choices, classId, getValues, setValue]);
  const sections = useAssetFormFields({ company, choices, values, takeOn }); const total = costTotal(values); const inAsset = assetPart(values); const bill = !takeOn && values.settled !== "entry" && values.currency ? values.currency.label : currencyName(ledger);
  const submit = form.handleSubmit(async (made) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const request = { ...ledgerAudit.assets, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceAssetRequest: assetRequest(made, requestId, takeOn) };
    const result = takeOn ? await bring(request) : await buy(request);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Asset sent for approval"); void navigate(ledgerPath("assets", company.id));
  });
  return <form noValidate aria-label={takeOn ? "Asset from before ORYX" : "New asset"} onSubmit={(event) => void submit(event)} className="min-h-0 flex-1 space-y-4 overflow-y-auto">
    {sections.map((section) => <section key={section.title} aria-label={section.title} className="space-y-3 rounded-lg border bg-card p-4"><h2 className="font-semibold">{section.title}</h2><FormWizard form={form} fields={section.fields} className="md:grid-cols-3" />
      {section.title === "Cost" && total > 0 ? <p role="status" className="text-sm">Part of the asset: {inAsset.toLocaleString("en-US")} {bill}{total > inAsset ? `. An expense: ${Number((total - inAsset).toFixed(4)).toLocaleString("en-US")} ${bill}` : ""}</p> : null}</section>)}
    {values.parent ? null : <AssetPartsEditor form={form} currency={currencyName(ledger)} bill={bill} takeOn={takeOn} />}
    {message ? <ProblemNote message={message} /> : null}
    <div className="flex justify-end gap-2"><Button type="button" variant="outline" disabled={busy} onClick={() => void navigate(-1)}>Cancel</Button><Button type="submit" disabled={busy || !permission.allowed}>{busy ? <><Spinner />Sending…</> : "Send for approval"}</Button></div>
  </form>;
}

function Loaded({ company, takeOn }: { company: LedgerCompany; takeOn: boolean }) {
  const { choices, ready, problem, retry } = useAssetOptions(company);
  if (problem) return <ProblemNote message={problem} onRetry={retry} />;
  return ready ? <AssetForm company={company} takeOn={takeOn} choices={choices} /> : <FormPageSkeleton label="Loading the form" />;
}
export function NewAssetPage() {
  return <LedgerFrame title="New asset" description="What the company bought or is building. Another person approves it, and it is posted at once.">{(company) => <Loaded key={company.id} company={company} takeOn={false} />}</LedgerFrame>;
}
export function TakeOnAssetPage() {
  return <LedgerFrame title="Asset from before ORYX" description="What it cost and what the old books depreciated, brought in on one day against owners' capital.">{(company) => <Loaded key={company.id} company={company} takeOn />}</LedgerFrame>;
}
