import { useMemo, useState } from "react";
import { Banknote, Plus } from "lucide-react";
import { useSearchParams } from "react-router";
import type { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useTaxCalendarQuery, useTaxPaymentsQuery, useTaxReturnsQuery } from "../api/ledger-api";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { taxDueSchema, taxPaymentSchema, taxReturnSchema, type TaxDue, type TaxPayment, type TaxReturn } from "../lib/tax";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { TaxNotice } from "./tax-notice";
import { DecideReturnDialog, FilingDialog, PaymentDialog, PrepareReturnDialog } from "./tax-return-dialogs";
import { PaymentsTable, ReturnsTable, type ReturnAction, type TaxList } from "./tax-returns-table";

const views = [{ view: "due", label: "Due days" }, { view: "returns", label: "Returns" }, { view: "payments", label: "Payments" }] as const;
type Step = { kind: "prepare" } | { kind: "pay"; item: TaxReturn | null } | { kind: Exclude<ReturnAction, "pay">; item: TaxReturn };
interface Read { currentData?: object | undefined; isLoading: boolean; isFetching: boolean; error?: Parameters<typeof apiErrorMessage>[0] | undefined; refetch: () => object }

function useList<T>(query: Read, schema: z.ZodType<T>, problem: string): TaxList<T> {
  const parsed = useMemo(() => query.currentData ? schema.array().safeParse(query.currentData) : null, [query.currentData, schema]);
  return { rows: useMemo(() => parsed?.success ? parsed.data : [], [parsed]), loading: query.isLoading, refreshing: query.isFetching && !query.isLoading, refetch: () => void query.refetch(), error: query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? problem : null };
}

function DueDays({ company, list }: { company: LedgerCompany; list: TaxList<TaxDue> }) {
  if (list.error) return <ProblemNote message={list.error} onRetry={list.refetch} />;
  if (list.loading) return <div role="status" aria-label="Loading due days" className="space-y-2">{Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-9 w-full" />)}</div>;
  if (!list.rows.length) return <p className="text-sm text-muted-foreground">Nothing is due. Due days come with the country pack.</p>;
  return <div className="min-h-0 flex-1 overflow-hidden rounded-lg border bg-card [&>[data-slot=table-container]]:max-h-full [&>[data-slot=table-container]]:overflow-y-auto"><Table aria-label="Due days" className="table-fixed">
    <TableHeader className="sticky top-0 z-10 bg-card shadow-[inset_0_-1px_0_var(--border)]"><TableRow><TableHead className="w-32">Due</TableHead><TableHead>What</TableHead><TableHead className="w-60">For</TableHead><TableHead className="w-44 text-right">Amount</TableHead><TableHead className="w-28">State</TableHead></TableRow></TableHeader>
    <TableBody>{list.rows.map((item) => <TableRow key={`${item.kind}:${item.name}:${item.dueDate}:${item.from}`}><TableCell>{ledgerDate(item.dueDate)}</TableCell><TableCell className="whitespace-normal break-words">{item.name}</TableCell><TableCell className="whitespace-normal">{ledgerDate(item.from)} to {ledgerDate(item.to)}</TableCell>
      <TableCell className="text-right tabular-nums">{item.amount === null ? "Not known yet" : statementAmount(item.amount, company.taxCurrency?.symbol ?? null)}</TableCell><TableCell>{item.done ? <Badge variant="outline">Done</Badge> : item.late ? <Badge variant="destructive">Late</Badge> : <Badge variant="secondary">Open</Badge>}</TableCell></TableRow>)}</TableBody></Table></div>;
}

function Returns({ company, step, onStep }: { company: LedgerCompany; step: Step | null; onStep: (step: Step | null) => void }) {
  const [params, setParams] = useSearchParams(); const view = views.find((item) => item.view === params.get("view"))?.view ?? "due"; const base = { ...ledgerAudit.taxReturns, companyId: company.id }; const fresh = { refetchOnMountOrArgChange: true } as const;
  const due = useList(useTaxCalendarQuery(base, { ...fresh, skip: view !== "due" }), taxDueSchema, "The due days could not be read."); const returns = useList(useTaxReturnsQuery(base, fresh), taxReturnSchema, "The returns could not be read.");
  const payments = useList<TaxPayment>(useTaxPaymentsQuery(base, { ...fresh, skip: view !== "payments" }), taxPaymentSchema, "The payments could not be read."); const done = () => onStep(null);
  return <><TaxNotice company={company} />
    <div role="group" aria-label="Show" className="flex flex-wrap gap-1">{views.map((item) => <Button key={item.view} size="sm" variant={item.view === view ? "default" : "outline"} aria-pressed={item.view === view} onClick={() => setParams({ company: company.id, view: item.view })}>{item.label}</Button>)}</div>
    {view === "due" ? <DueDays company={company} list={due} /> : view === "returns" ? <ReturnsTable company={company} list={returns} onStep={(kind, item) => onStep({ kind, item })} /> : <PaymentsTable company={company} list={payments} />}
    {step?.kind === "prepare" ? <PrepareReturnDialog company={company} onClose={done} /> : null}{step?.kind === "filing" ? <FilingDialog company={company} item={step.item} onClose={done} /> : null}
    {step?.kind === "pay" ? <PaymentDialog company={company} returns={returns.rows} item={step.item} onClose={done} /> : null}
    {step?.kind === "approve" || step?.kind === "reject" ? <DecideReturnDialog company={company} item={step.item} approving={step.kind === "approve"} onClose={done} /> : null}</>;
}

/** What is due at the tax office, the returns of each month and what was paid. */
export function TaxReturnsPage() {
  const [step, setStep] = useState<Step | null>(null);
  return <LedgerFrame title="Tax returns" description="Prepare the return of a month from the posted documents, file and pay it yourself, and record both here. An approved return locks its month." keepView action={(company) => <>
    <PermissionGuard require={ledgerKeys.createTaxPayment}><Button size="sm" variant="outline" disabled={!company.taxCurrency} onClick={() => setStep({ kind: "pay", item: null })}><Banknote />Record payment</Button></PermissionGuard>
    <PermissionGuard require={ledgerKeys.createTaxReturn}><Button size="sm" disabled={!company.taxCurrency} onClick={() => setStep({ kind: "prepare" })}><Plus />Prepare return</Button></PermissionGuard></>}>
    {(company) => <Returns key={company.id} company={company} step={step} onStep={setStep} />}
  </LedgerFrame>;
}
