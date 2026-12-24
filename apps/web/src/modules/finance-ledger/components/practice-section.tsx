import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useLoadLedgerSampleMutation, useResetPracticeCompanyMutation } from "../api/ledger-api";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { factsAccess } from "../lib/access";
import { chosen, ledgerAudit, ledgerKeys, ledgerPath, type LedgerCompany } from "../lib/ledger";

const sampleSchema = z.object({ currency: chosen("Choose the other currency") });
type SampleValues = z.infer<typeof sampleSchema>;

function SampleDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.loadSample);
  const currencies = useLedgerCurrencies();
  const [load, loading] = useLoadLedgerSampleMutation();
  const [message, setMessage] = useState("");
  const form = useForm<SampleValues>({ resolver: zodResolver(sampleSchema), defaultValues: { currency: null } });
  const fields: WizardField<SampleValues>[] = [{ type: InputTypes.SELECT, name: "currency", label: "Other currency in the story", mode: "single", source: "sync", required: true, placeholder: "Select a currency", options: currencies.options.filter((item) => item.value !== company.ledgerCurrency.id) }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.currency) return;
    setMessage("");
    const result = await load({ ...ledgerAudit.companies, companyId: company.id, domainEntitiesFinanceLedgerLoadFinanceSampleRequest: { otherCurrencyId: values.currency.value } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Sample facts saved. ORYX posts them in a few seconds."); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Add the sample story" description="Two months of invented work, from buying material to being paid. It needs a company with no entries, rates or facts." form={form} fields={fields} columns="" submitLabel="Add sample" busy={loading.isLoading}
    message={message || (currencies.error ?? "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

/** What only a practice company can do: be filled with an invented story, and be emptied again. */
export function PracticeSection({ company }: { company: LedgerCompany }) {
  const [step, setStep] = useState<"sample" | "reset" | null>(null);
  const [reset] = useResetPracticeCompanyMutation();
  return <PermissionGuard require={{ kind: "some", permissions: [ledgerKeys.loadSample, ledgerKeys.resetPractice] }}>
    <section aria-label="Practice" className="rounded-lg border bg-card p-4">
      <h2 className="font-medium">Practice</h2>
      <p className="mb-3 text-sm text-muted-foreground">Add invented facts and watch ORYX post them, or start again. No other company is touched. <PermissionGuard require={factsAccess}><Link className="underline" to={ledgerPath("waiting", company.id)}>See the facts</Link></PermissionGuard></p>
      <div className="flex flex-wrap gap-2">
        <PermissionGuard require={ledgerKeys.loadSample}><Button size="sm" variant="outline" onClick={() => setStep("sample")}>Add the sample story</Button></PermissionGuard>
        <PermissionGuard require={ledgerKeys.resetPractice}><Button size="sm" variant="outline" className="text-destructive" onClick={() => setStep("reset")}>Reset company</Button></PermissionGuard></div>
      {step === "sample" ? <SampleDialog company={company} onClose={() => setStep(null)} /> : null}
      {step === "reset" ? <ConfirmActionDialog title={`Reset ${company.legalName}?`} description="Removes every entry, exchange rate and fact of this practice company and opens its months again. This cannot be undone. Its accounts, posting rules, settings and people stay." confirmLabel="Reset company" busyLabel="Resetting…"
        require={ledgerKeys.resetPractice} onClose={() => setStep(null)} onConfirm={async () => {
          const result = await reset({ ...ledgerAudit.companies, companyId: company.id }); if ("error" in result) return apiErrorMessage(result.error);
          toast.success("Company reset"); return null;
        }} /> : null}
    </section>
  </PermissionGuard>;
}
