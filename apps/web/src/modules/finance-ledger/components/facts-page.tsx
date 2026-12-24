import { useMemo, useState } from "react";
import { EyeOff, RotateCcw } from "lucide-react";
import { Link } from "react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmActionDialog, ReasonDialog, TableMenu } from "@/shared/actions";
import { useAccess } from "@/shared/auth/use-access";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useDismissLedgerFactMutation, useLedgerFactsQuery, useRetryLedgerFactMutation } from "../api/ledger-api";
import { beingPosted, factSchema, factStatus, factStatusLabel, factTypeLabel, type LedgerFact } from "../lib/facts";
import { entryPath, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { LedgerFrame } from "./ledger-frame";

const column = dataTableColumns<LedgerFact>();
const shown = [{ value: "0", label: "Waiting" }, { value: "1", label: "Posted" }, { value: "2", label: "Set aside" }, { value: "all", label: "All facts" }];
type Step = { fact: LedgerFact; retry: boolean };

function FactStep({ company, step: { fact, retry }, onClose }: { company: LedgerCompany; step: Step; onClose: () => void }) {
  const [again] = useRetryLedgerFactMutation(); const [dismiss] = useDismissLedgerFactMutation();
  const base = { ...ledgerAudit.facts, companyId: company.id, id: fact.id };
  const name = `${factTypeLabel(fact.type)}${fact.reference ? `, ${fact.reference}` : ""}`;
  if (retry) return <ConfirmActionDialog title="Try to post again?" description={`${name}. ORYX tries again within a few seconds. If something is still missing, it waits with the new reason.`} confirmLabel="Try again" busyLabel="Sending…" destructive={false}
    require={ledgerKeys.retryFact} onClose={onClose} onConfirm={async () => {
      const result = await again(base); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("ORYX will try again now"); return null;
    }} />;
  return <ReasonDialog title="Set this fact aside?" description={`${name}. It will not be posted, so the balances will not include it. It stays on this page under "Set aside" and can be brought back.`} label="Reason" confirmLabel="Set aside" busyLabel="Saving…" maxLength={500}
    require={ledgerKeys.dismissFact} onClose={onClose} onConfirm={async (reason) => {
      const result = await dismiss({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Fact set aside"); return null;
    }} />;
}

function State({ fact, company }: { fact: LedgerFact; company: LedgerCompany }) {
  const { has } = useAccess();
  const why = fact.status === factStatus.setAside ? `${fact.dismissedBy ?? "Someone"}: ${fact.dismissReason ?? ""}` : beingPosted(fact) ? "ORYX is posting it now." : fact.waitReason;
  return <div className="space-y-0.5"><Badge variant={fact.status === factStatus.posted ? "default" : fact.status === factStatus.setAside ? "outline" : "secondary"}>{factStatusLabel(fact.status)}</Badge>
    {fact.entry ? <div className="text-xs">{has(ledgerKeys.viewEntries) ? <Link className="underline" to={entryPath(fact.entry.id, company.id)}>Entry {fact.entry.number}</Link> : `Entry ${fact.entry.number ?? ""}`}</div>
      : why ? <div className="whitespace-normal break-words text-xs text-muted-foreground">{why}</div> : null}</div>;
}

function FactsTable({ company, status }: { company: LedgerCompany; status: string }) {
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}:${status}` });
  const [step, setStep] = useState<Step | null>(null);
  const [posting, setPosting] = useState(false);
  const query = useLedgerFactsQuery({ ...ledgerAudit.facts, companyId: company.id, ...(status === "all" ? {} : { status: status === "1" ? 1 : status === "2" ? 2 : 0 }), page: table.page, pageSize: table.pageSize },
    { refetchOnMountOrArgChange: true, pollingInterval: posting ? 3000 : 0, skipPollingIfUnfocused: true });
  const parsed = useMemo(() => query.currentData ? factSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : [];
  const moving = rows.some(beingPosted);
  if (moving !== posting) setPosting(moving);
  const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => column.columns([
    column.accessor("date", { header: "Date", size: 100, cell: ({ row }) => ledgerDate(row.original.date) }),
    column.accessor("type", { header: "What happened", size: 270, cell: ({ row: { original: fact } }) => <div className="whitespace-normal break-words"><div className="font-medium">{factTypeLabel(fact.type)}</div><div className="text-xs text-muted-foreground">{fact.description}</div></div> }),
    column.accessor((row) => row.reference ?? "–", { id: "reference", header: "Source", size: 115 }),
    column.accessor("status", { header: "Status", size: 300, cell: ({ row }) => <State fact={row.original} company={company} /> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: fact } }) => fact.status === factStatus.posted ? null : <TableMenu label={`Actions for ${fact.reference ?? fact.description}`} items={[
      { id: "retry", label: fact.status === factStatus.setAside ? "Bring back" : "Try again", icon: RotateCcw, require: ledgerKeys.retryFact, onSelect: () => setStep({ fact, retry: true }) },
      ...(fact.status === factStatus.waiting ? [{ id: "dismiss", label: "Set aside", icon: EyeOff, destructive: true, require: ledgerKeys.dismissFact, onSelect: () => setStep({ fact, retry: false }) }] : []),
    ]} /> }),
  ]), [company]);
  return <><ServerDataTable label="Facts" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading && !posting} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The facts could not be read." : null}
    emptyTitle={status === "0" ? "Nothing is waiting" : "No facts here"} />
    {step ? <FactStep company={company} step={step} onClose={() => setStep(null)} /> : null}</>;
}

/** Facts from daily work that ORYX could not post yet, each with its reason. */
export function FactsPage() {
  const [status, setStatus] = useState("0");
  return <LedgerFrame title="Waiting facts" description="ORYX posts each fact by its rule. One that cannot be posted waits here and says what is missing; the others go on."
    action={() => <Select value={status} onValueChange={setStatus}><SelectTrigger size="sm" aria-label="Show"><SelectValue /></SelectTrigger><SelectContent>{shown.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent></Select>}>
    {(company) => <FactsTable company={company} status={status} />}
  </LedgerFrame>;
}
