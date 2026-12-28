import { useMemo, useState } from "react";
import { CopyPlus, Plus, ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePageSearch } from "@/shared/search/page-search";
import { useApproveTaxCodeMutation, useRejectTaxCodeMutation } from "../api/ledger-api";
import { useTaxCodes } from "../hooks/use-tax-codes";
import { decision, ledgerAudit, ledgerDate, ledgerKeys, rateStatusLabel, type LedgerCompany } from "../lib/ledger";
import { isPurchase, percent, taxKindLabel, taxRecoveryLabel, taxTreatmentLabel, type TaxCode } from "../lib/tax";
import { LedgerFrame, StatusBadge } from "./ledger-frame";
import { TaxCodeDialog } from "./tax-code-dialog";
import { TaxNotice } from "./tax-notice";

type Step = { kind: "new" } | { kind: "version" | "approve" | "reject"; code: TaxCode };
const column = dataTableColumns<TaxCode>();
const rates = (code: TaxCode) => code.parts.map((item) => `${item.name} ${percent(item.rate)}`).join(", ");

function Decide({ company, code, approving, onClose }: { company: LedgerCompany; code: TaxCode; approving: boolean; onClose: () => void }) {
  const [approve] = useApproveTaxCodeMutation(); const [reject] = useRejectTaxCodeMutation(); const base = { ...ledgerAudit.taxCodes, companyId: company.id, id: code.id };
  if (approving) return <ConfirmActionDialog title={`Approve ${code.code}?`} description={`${rates(code)}, from ${ledgerDate(code.fromDate)}. Source: ${code.source}. It cannot change afterwards.`} confirmLabel="Approve" busyLabel="Approving…" destructive={false} require={ledgerKeys.approveTaxCode} onClose={onClose} onConfirm={async () => {
    const result = await approve(base); if ("error" in result) return apiErrorMessage(result.error); toast.success("Tax code approved"); return null;
  }} />;
  return <ReasonDialog title={`Reject ${code.code}?`} description="Another version can then be entered." label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectTaxCode} onClose={onClose} onConfirm={async (reason) => {
    const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Tax code rejected"); return null;
  }} />;
}

function Codes({ company, step, onStep }: { company: LedgerCompany; step: Step | null; onStep: (step: Step | null) => void }) {
  const me = useCurrentUser(); const list = useTaxCodes(company); const search = usePageSearch("tax codes").trim().toLowerCase();
  const rows = useMemo(() => list.codes.filter((item) => !search || `${item.code} ${item.name}`.toLowerCase().includes(search)), [list.codes, search]);
  const returns = useMemo(() => [...new Set(list.codes.flatMap((item) => item.return ? [item.return] : []))].sort(), [list.codes]);
  const columns = useMemo(() => column.columns([
    column.accessor("code", { header: "Code", size: 180, cell: ({ row: { original: code } }) => <div className="whitespace-normal break-words"><span className="font-medium">{code.code}</span>{code.version > 1 ? <span className="text-muted-foreground"> version {code.version}</span> : null}<div className="text-xs text-muted-foreground">{code.name}</div></div> }),
    column.accessor((row) => taxKindLabel(row.kind), { id: "kind", header: "For", size: 110, cell: ({ row: { original: code } }) => <div className="whitespace-normal">{taxKindLabel(code.kind)}<div className="text-xs text-muted-foreground">{code.treatment ? taxTreatmentLabel(code.treatment) : isPurchase(code.kind) ? `Claimed: ${taxRecoveryLabel(code.recovery).toLowerCase()}` : null}</div></div> }),
    column.accessor((row) => rates(row), { id: "rates", header: "Rates", size: 165, cell: ({ row }) => <div className="whitespace-normal break-words">{rates(row.original)}</div> }),
    column.accessor("fromDate", { header: "Days", size: 115, cell: ({ row: { original: code } }) => <div className="whitespace-normal">From {ledgerDate(code.fromDate)}{code.toDate ? ` to ${ledgerDate(code.toDate)}` : ""}</div> }),
    column.accessor("source", { header: "Source", size: 160, cell: ({ row: { original: code } }) => <div className="whitespace-normal break-words text-xs">{code.source}<div className="text-muted-foreground">Read on {ledgerDate(code.sourceDate)}</div>{code.note ? <div className="text-muted-foreground">{code.note}</div> : null}</div> }),
    column.accessor("status", { header: "Status", size: 110, cell: ({ row: { original: code } }) => <div className="whitespace-normal"><StatusBadge status={code.status} label={rateStatusLabel(code.status)} />
      {code.decisionReason ? <div className="break-words text-xs text-muted-foreground">{code.decisionReason}</div> : code.status === decision.waiting && code.createdById === me?.id ? <div className="text-xs text-muted-foreground">Another person must approve it</div> : null}</div> }),
    column.display({ id: "actions", header: "", size: 45, cell: ({ row: { original: code } }) => <TableMenu label={`Actions for ${code.code} version ${code.version}`} items={code.status === decision.waiting ? [
      code.createdById !== me?.id && { id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveTaxCode, onSelect: () => onStep({ kind: "approve", code }) },
      { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectTaxCode, onSelect: () => onStep({ kind: "reject", code }) },
    ] : [{ id: "version", label: "Prepare next version", icon: CopyPlus, require: ledgerKeys.createTaxCode, onSelect: () => onStep({ kind: "version", code }) }]} /> }),
  ]), [me?.id, onStep]);
  return <><TaxNotice company={company} /><ClientDataTable label="Tax codes" columns={columns} rows={rows} getRowId={(row) => row.id} loading={list.loading} refreshing={list.refreshing} onRetry={list.refetch} error={list.error} emptyTitle={search ? "No tax code matches" : "No tax codes yet"} />
    {step?.kind === "new" || step?.kind === "version" ? <TaxCodeDialog company={company} from={step.kind === "version" ? step.code : null} returns={returns} onClose={() => onStep(null)} /> : null}
    {step?.kind === "approve" || step?.kind === "reject" ? <Decide company={company} code={step.code} approving={step.kind === "approve"} onClose={() => onStep(null)} /> : null}</>;
}

export function TaxCodesPage() {
  const [step, setStep] = useState<Step | null>(null);
  return <LedgerFrame title="Tax codes" description="Each code holds the taxes and levies of one case, with their rates from a date. None counts before another person approved it."
    action={() => <PermissionGuard require={ledgerKeys.createTaxCode}><Button size="sm" onClick={() => setStep({ kind: "new" })}><Plus />New tax code</Button></PermissionGuard>}>
    {(company) => <Codes key={company.id} company={company} step={step} onStep={setStep} />}
  </LedgerFrame>;
}
