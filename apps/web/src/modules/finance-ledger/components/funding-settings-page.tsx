import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, ThumbsDown, ThumbsUp } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmActionDialog, ReasonDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes as S } from "@/shared/forms/input-types";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useApproveFundingSettingsMutation, useChangeFundingSettingsMutation, useFundingSettingsQuery, useRejectFundingSettingsMutation } from "../api/ledger-api";
import { fundingSettingsSchema, percent, type FundingSettings } from "../lib/funding";
import { fundingSettingsFormSchema, type FundingSettingsFormValues } from "../lib/funding-forms";
import { decision, ledgerAudit, ledgerKeys as k, rateStatusLabel, type LedgerCompany } from "../lib/ledger";
import { Muted } from "./funding-parts";
import { LedgerFrame, ProblemNote, StatusBadge } from "./ledger-frame";

type Version = FundingSettings["versions"][number];
const summary = (item: Pick<Version, "dueSoonDays" | "interestCheckPercent" | "rateCheckPercent">) => `${item.dueSoonDays} days ahead, interest ${percent(item.interestCheckPercent)}, rate ${percent(item.rateCheckPercent)}`;

function ChangeDialog({ company, settings, onClose }: { company: LedgerCompany; settings: FundingSettings; onClose: () => void }) {
  const permission = usePermissionAction(k.editFundingSettings); const [change, changing] = useChangeFundingSettingsMutation(); const [message, setMessage] = useState("");
  const form = useForm<FundingSettingsFormValues>({ resolver: zodResolver(fundingSettingsFormSchema), defaultValues: { dueSoonDays: settings.dueSoonDays, interestCheckPercent: settings.interestCheckPercent, rateCheckPercent: settings.rateCheckPercent, reason: "" } });
  const fields: WizardField<FundingSettingsFormValues>[] = [{ type: S.NUMBER, name: "dueSoonDays", label: "Show dates this many days ahead", min: 1, max: 366, required: true }, { type: S.NUMBER, name: "interestCheckPercent", label: "Ask when the bank's interest differs by more than, in percent", min: 0, max: 100, required: true },
    { type: S.NUMBER, name: "rateCheckPercent", label: "Ask when the bank's exchange rate differs by more than, in percent", min: 0, max: 100, required: true }, { type: S.TEXTAREA, name: "reason", label: "Reason", required: true }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage(""); const result = await change({ ...ledgerAudit.fundingControl, companyId: company.id, domainEntitiesFinanceLedgerFinanceFundingSettingRequest: values }); if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Settings sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Change the settings" description="Another person approves them. Until then the present ones count." form={form} fields={fields} columns="" submitLabel="Send for approval" busy={changing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

function Settings({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser(); const [step, setStep] = useState<{ kind: "change" } | { kind: "decide"; version: Version; approving: boolean } | null>(null); const [approve] = useApproveFundingSettingsMutation(); const [reject] = useRejectFundingSettingsMutation(); const close = () => setStep(null);
  const query = useFundingSettingsQuery({ ...ledgerAudit.fundingControl, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? fundingSettingsSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.isLoading) return <Skeleton className="h-56 w-full" />;
  if (query.error || !parsed?.success) return <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The settings could not be read."} onRetry={() => void query.refetch()} />;
  const settings = parsed.data; const waiting = settings.versions.some((item) => item.status === decision.waiting); const base = { ...ledgerAudit.fundingControl, companyId: company.id };
  return <><div className="max-w-3xl space-y-3"><DetailGroup title="Settings now"><DetailItem label="Dates shown ahead" value={`${settings.dueSoonDays} days`} /><DetailItem label="Bank's interest may differ by" value={`${percent(settings.interestCheckPercent)}, then a person must confirm it`} /><DetailItem label="Bank's exchange rate may differ by" value={`${percent(settings.rateCheckPercent)}, then a person must confirm it`} /></DetailGroup>
      {waiting ? null : <PermissionGuard require={k.editFundingSettings}><Button size="sm" variant="outline" onClick={() => setStep({ kind: "change" })}><Pencil />Change the settings</Button></PermissionGuard>}</div>
    {settings.versions.length ? <div className="min-h-0 overflow-y-auto rounded-lg border bg-card"><Table aria-label="Versions of the settings" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[10%]">Version</TableHead><TableHead className="w-[34%]">Settings</TableHead><TableHead className="w-[28%]">Reason</TableHead><TableHead>Status</TableHead><TableHead className="w-12"><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
      <TableBody>{settings.versions.map((item) => <TableRow key={item.id}><TableCell className="align-top">{item.version}</TableCell><TableCell className="whitespace-normal align-top">{summary(item)}</TableCell><TableCell className="whitespace-normal break-words align-top">{item.reason}</TableCell>
        <TableCell className="whitespace-normal align-top"><StatusBadge status={item.status} label={rateStatusLabel(item.status)} /><Muted>{item.status === decision.waiting ? item.createdById === me?.id ? "Another person must approve it" : `Prepared by ${item.createdBy ?? "–"}` : [item.decidedBy, item.decisionReason].filter(Boolean).join(": ")}</Muted></TableCell>
        <TableCell className="align-top">{item.status === decision.waiting ? <TableMenu label={`Actions for version ${item.version}`} items={[item.createdById !== me?.id && { id: "approve", label: "Approve", icon: ThumbsUp, require: k.approveFundingSettings, onSelect: () => setStep({ kind: "decide", version: item, approving: true }) }, { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: k.rejectFundingSettings, onSelect: () => setStep({ kind: "decide", version: item, approving: false }) }]} /> : null}</TableCell></TableRow>)}</TableBody></Table></div> : null}
    {step?.kind === "change" ? <ChangeDialog company={company} settings={settings} onClose={close} /> : null}
    {step?.kind === "decide" && step.approving ? <ConfirmActionDialog title="Approve the settings?" description={summary(step.version)} confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={k.approveFundingSettings} onClose={close} onConfirm={async () => { const result = await approve({ ...base, id: step.version.id }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Settings approved"); return null; }} /> : null}
    {step?.kind === "decide" && !step.approving ? <ReasonDialog title="Reject the settings?" description={summary(step.version)} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={k.rejectFundingSettings} onClose={close} onConfirm={async (reason) => { const result = await reject({ ...base, id: step.version.id, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Settings rejected"); return null; }} /> : null}</>;
}

export function FundingSettingsPage() {
  return <LedgerFrame title="Loan and trade credit settings" description="How far ahead ORYX looks, and when it asks a person to check the bank's figures again.">{(company) => <Settings key={company.id} company={company} />}</LedgerFrame>;
}
