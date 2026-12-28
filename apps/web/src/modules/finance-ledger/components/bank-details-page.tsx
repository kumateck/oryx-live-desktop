import { useMemo, useState } from "react";
import { CircleAlert, Eye, Plus, ThumbsDown, ThumbsUp, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { usePageSearch } from "@/shared/search/page-search";
import { useBankDetailsQuery } from "../api/bank-api";
import { bankDetailSchema, bankDetailState, methodLabel, type BankDetail } from "../lib/bank";
import { currencyName, dateText, decision, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { BankDetailDialog, BankDetailStepDialog, type BankDetailStep } from "./bank-detail-dialogs";
import { FullNumberDialog } from "./full-number-dialog";
import { LedgerFrame, StatusBadge } from "./ledger-frame";
import { PagedTable, twoLines } from "./paged-table";

const column = dataTableColumns<BankDetail>();
const live = (detail: BankDetail) => detail.status === decision.approved && !detail.endedAt;

function DetailsTable({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser(); const search = usePageSearch("suppliers").trim(); const [endedToo, setEndedToo] = useState(false);
  const table = useServerTable({ pageSize: 20, resetKey: `${search}|${String(endedToo)}` });
  const query = useBankDetailsQuery({ ...ledgerAudit.bankDetails, companyId: company.id, endedToo, page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}) }, { refetchOnMountOrArgChange: true });
  const [step, setStep] = useState<{ detail: BankDetail; step: BankDetailStep | "number" } | null>(null); const close = () => setStep(null);
  const columns = useMemo(() => { const today = dateText(new Date()); return column.columns([
    column.accessor("party", { header: "Supplier", size: 175, cell: ({ row: { original: detail } }) => <div className="whitespace-normal break-words"><div className="font-medium">{detail.party}</div>{detail.warnings.map((warning) => <div key={warning} className="flex gap-1 text-xs text-destructive"><CircleAlert className="mt-0.5 size-3 shrink-0" />{warning}</div>)}</div> }),
    column.accessor("bankName", { header: "Paid to", size: 195, cell: ({ row: { original: detail } }) => twoLines(`${detail.bankName}, ${detail.maskedNumber}`, `${detail.accountName}${detail.branch ? `, ${detail.branch}` : ""}`) }),
    column.accessor("method", { header: "By", size: 110, cell: ({ row: { original: detail } }) => twoLines(methodLabel(detail.method), currencyName(detail.currency)) }),
    column.accessor("evidence", { header: "Proof", size: 165, cell: ({ row: { original: detail } }) => twoLines(detail.evidence ?? "–", detail.calledPerson ? `${detail.calledPerson} confirmed it${detail.calledOn ? ` on ${ledgerDate(detail.calledOn)}` : ""}` : null) }),
    column.accessor("status", { header: "Status", size: 175, cell: ({ row: { original: detail } }) => <div className="whitespace-normal"><StatusBadge status={detail.endedAt ? decision.waiting : detail.status} label={bankDetailState(detail)} />
      <div className="break-words text-xs text-muted-foreground">{detail.endedAt ? detail.endReason : detail.status === decision.rejected ? detail.decisionReason : detail.status === decision.waiting ? detail.createdById === me?.id ? "Another person must approve it" : `Asked by ${detail.createdBy ?? "–"}` : detail.usableFrom && detail.usableFrom.slice(0, 10) > today ? `Can be paid from ${ledgerDate(detail.usableFrom)}` : null}</div></div> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: detail } }) => <TableMenu label={`Actions for ${detail.party} ${detail.maskedNumber}`} items={[
      ...(detail.status === decision.waiting ? [
        ...(detail.createdById === me?.id ? [] : [{ id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveBankDetail, onSelect: () => setStep({ detail, step: "approve" }) }]),
        { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectBankDetail, onSelect: () => setStep({ detail, step: "reject" }) }] : []),
      { id: "number", label: "Show the account number", icon: Eye, require: ledgerKeys.viewBankNumbers, onSelect: () => setStep({ detail, step: "number" }) },
      ...(live(detail) ? [{ id: "end", label: "Stop using them", icon: XCircle, destructive: true, require: ledgerKeys.endBankDetail, onSelect: () => setStep({ detail, step: "end" }) }] : []),
    ]} /> }),
  ]); }, [me?.id]);
  return <><div className="flex h-9 items-center justify-end gap-2"><Checkbox id="ended-too" checked={endedToo} onCheckedChange={(checked) => setEndedToo(checked === true)} /><Label htmlFor="ended-too">Show ended details too</Label></div>
    <PagedTable label="Bank details" query={query} schema={bankDetailSchema} table={table} columns={columns} unread="The bank details could not be read." empty={search ? "No supplier matches" : "No bank details yet"} />
    {step?.step === "number" ? <FullNumberDialog company={company} of="detail" id={step.detail.id} name={step.detail.party} onClose={close} /> : step ? <BankDetailStepDialog company={company} detail={step.detail} step={step.step} onClose={close} /> : null}</>;
}

/** Where each supplier is paid. A changed number is new details, which another person confirms by phone. */
export function BankDetailsPage() {
  const [adding, setAdding] = useState(false);
  return <LedgerFrame title="Supplier bank details" description="Where each supplier is paid. A new number counts only after another person has called the supplier and approved it."
    action={() => <PermissionGuard require={ledgerKeys.createBankDetail}><Button size="sm" onClick={() => setAdding(true)}><Plus />New bank details</Button></PermissionGuard>}>
    {(company) => <><DetailsTable key={company.id} company={company} />{adding ? <BankDetailDialog company={company} onClose={() => setAdding(false)} /> : null}</>}
  </LedgerFrame>;
}
