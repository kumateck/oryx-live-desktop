import { useMemo, useState } from "react";
import { Eye, FileCog } from "lucide-react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { PageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useApproveFileSetupMutation, useFileSetupsQuery, useRejectFileSetupMutation } from "../api/bank-api";
import { useBankAccounts } from "../hooks/use-bank-accounts";
import { accountLabel, inUse, type BankAccount } from "../lib/bank";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { fileSetupDetail, fileSetupName, fileSetupSchema, type FileSetup } from "../lib/payment-setup";
import { FileSetupDialog } from "./file-setup-dialog";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { twoLines } from "./paged-table";
import { DecisionDialog, DecisionState, decisionItems, type Step } from "./setup-decision";

const keys = { approve: ledgerKeys.approveFileSetup, reject: ledgerKeys.rejectFileSetup };
const column = dataTableColumns<FileSetup>();
const Example = ({ text }: { text: string }) => <pre aria-label="Example file" className="max-h-72 overflow-y-auto whitespace-pre-wrap break-all rounded-md bg-muted p-3 text-xs">{text}</pre>;

function Setups({ company, account }: { company: LedgerCompany; account: BankAccount }) {
  const me = useCurrentUser(); const [asking, setAsking] = useState(false); const [step, setStep] = useState<{ row: FileSetup; step: Step | "example" } | null>(null);
  const [approve] = useApproveFileSetupMutation(); const [reject] = useRejectFileSetupMutation(); const close = () => setStep(null);
  const query = useFileSetupsQuery({ ...ledgerAudit.paymentFiles, companyId: company.id, id: account.id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? fileSetupSchema.array().safeParse(query.currentData) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const now = rows.find((row) => row.isInUse);
  const columns = useMemo(() => column.columns([
    column.accessor((row) => fileSetupName(row), { id: "file", header: "Payment file", size: 400, cell: ({ row }) => twoLines(<span className="font-medium">{fileSetupName(row.original)}</span>, fileSetupDetail(row.original)) }),
    column.accessor((row) => row.createdBy ?? "", { id: "by", header: "Asked by", size: 150, cell: ({ row }) => twoLines(row.original.createdBy ?? "–", formatDateTime(row.original.createdAt)) }),
    column.accessor((row) => row.decidedBy ?? "", { id: "decided", header: "Decided by", size: 150, cell: ({ row }) => twoLines(row.original.decidedBy ?? "–", row.original.decidedAt ? formatDateTime(row.original.decidedAt) : null) }),
    column.accessor("status", { header: "Status", size: 120, cell: ({ row }) => <DecisionState row={row.original} me={me?.id} /> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: row } }) => <TableMenu label={`Actions for the file of ${formatDateTime(row.createdAt)}`} items={[...decisionItems(row, me?.id, keys, (next) => setStep({ row, step: next })), { id: "example", label: "Show an example", icon: Eye, require: ledgerKeys.viewFileSetups, onSelect: () => setStep({ row, step: "example" }) }]} /> }),
  ]), [me?.id]);
  return <><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-muted-foreground">{query.isLoading ? "" : now ? `In use: ${fileSetupName(now)}.` : "No file is set up. Whoever makes a payment file chooses the standard CSV or pain.001.001.03."}</p>
    {inUse(account) ? <PermissionGuard require={ledgerKeys.editFileSetup}><Button size="sm" disabled={query.isLoading || Boolean(query.error)} onClick={() => setAsking(true)}><FileCog />{now ? "Change the file" : "Set up the file"}</Button></PermissionGuard> : null}</div>
    <ClientDataTable label="Payment files" columns={columns} rows={rows} getRowId={(row) => row.id} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The payment files could not be read." : null} emptyTitle="No set-up yet" />
    {asking ? <FileSetupDialog company={company} account={account} now={now} onClose={() => setAsking(false)} /> : null}
    {step?.step === "example" ? <Dialog open onOpenChange={(open) => { if (!open) close(); }}><DialogContent className="sm:max-w-3xl"><DialogHeader><DialogTitle>Example of the payment file</DialogTitle><DialogDescription>With one invented payment. A bank can check it before the first real file.</DialogDescription></DialogHeader><DialogBody><Example text={step.row.example} /></DialogBody><DialogFooter><Button onClick={close}>Close</Button></DialogFooter></DialogContent></Dialog>
      : step ? <DecisionDialog step={step.step} title="this payment file" what={`New payment files of ${account.name} look like this. Files made before do not change.`} rejected="The current file stays in use." keys={keys} onClose={close} save={async (reason) => {
        const base = { ...ledgerAudit.paymentFiles, companyId: company.id, id: step.row.id }; const result = reason === null ? await approve(base) : await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); return "error" in result ? apiErrorMessage(result.error) : null;
      }}><Example text={step.row.example} /></DecisionDialog> : null}</>;
}

function Files({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams(); const bank = useBankAccounts(company); const accounts = bank.accounts.filter((account) => inUse(account) || account.isClosed);
  if (bank.loading) return <PageSkeleton label="Loading bank accounts" />;
  if (bank.error) return <ProblemNote message={bank.error} onRetry={bank.retry} />;
  const account = accounts.find((item) => item.id === params.get("account")) ?? accounts[0];
  if (!account) return <p className="text-sm text-muted-foreground">No bank account is approved yet.</p>;
  const choose = (id: string) => setParams((now) => { const next = new URLSearchParams(now); next.set("account", id); return next; }, { replace: true });
  return <><Select value={account.id} onValueChange={choose}><SelectTrigger size="sm" aria-label="Bank account" className="max-w-80"><SelectValue /></SelectTrigger><SelectContent>{accounts.map((item) => <SelectItem key={item.id} value={item.id}>{accountLabel(item)}</SelectItem>)}</SelectContent></Select>
    <Setups key={account.id} company={company} account={account} /></>;
}

/** Each bank reads its own file. ORYX writes it and never sends it. */
export function PaymentFilesPage() {
  return <LedgerFrame title="Payment files" description="What the file for each bank looks like. A change needs a second person.">{(company) => <Files key={company.id} company={company} />}</LedgerFrame>;
}
