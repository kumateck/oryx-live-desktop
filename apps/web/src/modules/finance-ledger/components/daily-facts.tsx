import { useMemo, useState } from "react";
import { CircleSlash, PackageX, RotateCcw } from "lucide-react";
import { Link } from "react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmActionDialog, ReasonDialog, TableMenu } from "@/shared/actions";
import { useAccess } from "@/shared/auth/use-access";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePageSearch } from "@/shared/search/page-search";
import { useDailyFactsQuery, useSettleDailyFactMutation } from "../api/daily-api";
import { areaLabel, areaNumber, dailyAreas, dailyFactSchema, dailyStatus, dailyStatuses, dailyStatusLabel, deliveryShort, kindLabel, settlement, statusNumber, type DailyFact } from "../lib/daily";
import { factStatus } from "../lib/facts";
import { entryPath, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { PagedTable, twoLines } from "./paged-table";

const column = dataTableColumns<DailyFact>();
type Step = { fact: DailyFact; to: (typeof settlement)[keyof typeof settlement] };
const name = (fact: DailyFact) => `${kindLabel(fact.kind)}${fact.reference ? `, ${fact.reference}` : ""}`;

function SettleDialog({ company, step: { fact, to }, onClose }: { company: LedgerCompany; step: Step; onClose: () => void }) {
  const [settle] = useSettleDailyFactMutation();
  const save = async (reason: string | null, done: string) => {
    const result = await settle({ ...ledgerAudit.daily, companyId: company.id, id: fact.id, domainEntitiesFinanceLedgerSettleFinanceDailyFactRequest: { settlement: to, reason } });
    if ("error" in result) return apiErrorMessage(result.error);
    toast.success(done); return null;
  };
  if (to === settlement.tryAgain) return <ConfirmActionDialog title="Read this record again?" description={`${name(fact)}. ORYX reads it again within a few seconds. If something is still missing, it waits with the new reason.`} confirmLabel="Read again" busyLabel="Sending…" destructive={false}
    require={ledgerKeys.settleDaily} onClose={onClose} onConfirm={() => save(null, "ORYX will read it again now")} />;
  if (to === settlement.writeOff) return <ReasonDialog title="Write off the goods that did not arrive?" description={`${name(fact)}. Their cost becomes a loss of the company, and the customer is not charged for them.`} label="Reason" confirmLabel="Write off" busyLabel="Writing off…" maxLength={500}
    require={ledgerKeys.settleDaily} onClose={onClose} onConfirm={(reason) => save(reason, "Goods written off")} />;
  return <ReasonDialog title="Close this record without an entry?" description={`${name(fact)}. Use this when it needs no entry, or when you entered it by hand. ORYX posts nothing for it.`} label="Reason" confirmLabel="Close it" busyLabel="Closing…" maxLength={500}
    require={ledgerKeys.settleDaily} onClose={onClose} onConfirm={(reason) => save(reason, "Record closed")} />;
}

function Books({ fact, company }: { fact: DailyFact; company: LedgerCompany }) {
  const { has } = useAccess(); const linked = has(ledgerKeys.viewEntries);
  return <div className="space-y-0.5 whitespace-normal break-words text-xs text-muted-foreground"><Badge variant={fact.status === dailyStatus.sent ? "default" : fact.status === dailyStatus.needsPerson ? "destructive" : "secondary"}>{dailyStatusLabel(fact.status)}</Badge>
    {fact.reason ? <div>{fact.settledBy ? `${fact.settledBy}: ` : ""}{fact.reason}</div> : null}
    {fact.facts.map((item) => <div key={item.id}>{item.entry ? linked ? <Link className="text-foreground underline" to={entryPath(item.entry.id, company.id)}>Entry {item.entry.number}</Link> : `Entry ${item.entry.number ?? ""}` : item.status === factStatus.setAside ? "Set aside under Waiting facts" : item.waitReason ?? "ORYX is posting it now."}</div>)}</div>;
}

const all = "all"; const open = [dailyStatus.waiting, dailyStatus.needsPerson, dailyStatus.awaitingPayment] as const;
const canSettle = (fact: DailyFact) => open.some((status) => status === fact.status);

/** Every record of daily work the books heard about, and what became of it. */
export function DailyFacts({ company }: { company: LedgerCompany }) {
  const [area, setArea] = useState(all); const [status, setStatus] = useState(String(dailyStatus.needsPerson)); const [step, setStep] = useState<Step | null>(null);
  const search = usePageSearch("daily records").trim(); const table = useServerTable({ pageSize: 20, resetKey: `${area}:${status}:${search}` });
  const [areaValue, statusValue] = [areaNumber(area), statusNumber(status)];
  const query = useDailyFactsQuery({ ...ledgerAudit.daily, companyId: company.id, ...(areaValue === undefined ? {} : { area: areaValue }), ...(statusValue === undefined ? {} : { status: statusValue }), ...(search ? { searchQuery: search } : {}), page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => column.columns([
    column.accessor("date", { header: "Date", size: 105, cell: ({ row: { original: fact } }) => twoLines(ledgerDate(fact.date), fact.addedLate ? "Brought in later" : null) }),
    column.accessor("kind", { header: "What happened", size: 215, cell: ({ row: { original: fact } }) => twoLines(<span className="font-medium">{kindLabel(fact.kind)}</span>, areaLabel(fact.area)) }),
    column.accessor((fact) => fact.reference ?? "–", { id: "reference", header: "Record", size: 165, cell: ({ row: { original: fact } }) => twoLines(fact.reference ?? "–", fact.createdBy) }),
    column.accessor("status", { header: "Books", size: 330, cell: ({ row }) => <Books fact={row.original} company={company} /> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: fact } }) => canSettle(fact) ? <TableMenu label={`Actions for ${name(fact)}`} items={[
      ...(fact.status === dailyStatus.awaitingPayment ? [] : [{ id: "again", label: "Read again", icon: RotateCcw, require: ledgerKeys.settleDaily, onSelect: () => setStep({ fact, to: settlement.tryAgain }) }]),
      ...(fact.kind === deliveryShort ? [{ id: "lost", label: "Write off the goods", icon: PackageX, destructive: true, require: ledgerKeys.settleDaily, onSelect: () => setStep({ fact, to: settlement.writeOff }) }] : []),
      { id: "close", label: "Close without an entry", icon: CircleSlash, destructive: true, require: ledgerKeys.settleDaily, onSelect: () => setStep({ fact, to: settlement.close }) },
    ]} /> : null }),
  ]), [company]);
  return <><div className="flex flex-wrap gap-2">
    <Select value={status} onValueChange={setStatus}><SelectTrigger size="sm" aria-label="Status"><SelectValue /></SelectTrigger><SelectContent><SelectItem value={all}>All records</SelectItem>{dailyStatuses.map((label, value) => <SelectItem key={label} value={String(value)}>{label}</SelectItem>)}</SelectContent></Select>
    <Select value={area} onValueChange={setArea}><SelectTrigger size="sm" aria-label="Daily work"><SelectValue /></SelectTrigger><SelectContent><SelectItem value={all}>All daily work</SelectItem>{dailyAreas.map((item, value) => <SelectItem key={item.label} value={String(value)}>{item.label}</SelectItem>)}</SelectContent></Select></div>
    <PagedTable label="Daily records" query={query} schema={dailyFactSchema} table={table} columns={columns} unread="The daily records could not be read." empty={search ? "Nothing matches" : status === String(dailyStatus.needsPerson) ? "No record needs a person" : "No records here"} />
    {step ? <SettleDialog company={company} step={step} onClose={() => setStep(null)} /> : null}</>;
}
