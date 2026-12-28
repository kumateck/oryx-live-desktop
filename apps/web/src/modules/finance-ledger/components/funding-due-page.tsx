import { useMemo } from "react";
import { cn } from "cn";
import { Link, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useFundingDueQuery } from "../api/ledger-api";
import { covenantsAccess, facilitiesAccess } from "../lib/access";
import { dueLabel, dueSchema, fundingPath, registerOf, type DueItem } from "../lib/funding";
import { ledgerAudit, ledgerDate, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { LedgerFrame, ProblemNote } from "./ledger-frame";

const spans = [{ days: null, label: "The company's days ahead" }, { days: 90, label: "90 days" }, { days: 366, label: "A year" }] as const;
const covenantTest = 8;

/** Opens the record a date belongs to, for people who may read it. */
function DueName({ item, company }: { item: DueItem; company: string }) {
  const register = registerOf(item.recordKind); const page = item.recordKind !== null ? { to: fundingPath(register, item.recordId, company), access: register.keys.view } : item.kind === covenantTest ? { to: ledgerPath("covenants", company), access: covenantsAccess } : { to: ledgerPath("facilities", company), access: facilitiesAccess };
  return <PermissionGuard require={page.access} fallback={item.name}><Link className="underline" to={page.to}>{item.name}</Link></PermissionGuard>;
}

function Due({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams(); const span = spans.find((item) => String(item.days) === params.get("days")) ?? spans[0];
  const query = useFundingDueQuery({ ...ledgerAudit.fundingControl, companyId: company.id, ...(span.days === null ? {} : { days: span.days }) }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? dueSchema.array().safeParse(query.currentData) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const late = rows.filter((item) => item.late).length;
  return <><div role="group" aria-label="Look ahead" className="flex flex-wrap gap-1">{spans.map((item) => <Button key={item.label} size="sm" variant={item === span ? "default" : "outline"} aria-pressed={item === span} onClick={() => setParams({ company: company.id, ...(item.days === null ? {} : { days: String(item.days) }) }, { replace: true })}>{item.label}</Button>)}</div>
    {query.error || (parsed && !parsed.success) ? <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The dates could not be read."} onRetry={() => void query.refetch()} /> : !parsed ? <Skeleton className="h-64 w-full" /> : rows.length ? <>
      {late ? <p role="alert" className="text-sm font-medium text-destructive">{late === 1 ? "One day has" : `${late} days have`} passed.</p> : null}
      <div className="min-h-0 overflow-y-auto rounded-lg border bg-card"><Table aria-label="What is due" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[15%]">Day</TableHead><TableHead className="w-[23%]">What</TableHead><TableHead className="w-[22%]">Record</TableHead><TableHead className="w-[22%]">With</TableHead><TableHead className="w-[18%] text-right">Amount</TableHead></TableRow></TableHeader>
        <TableBody>{rows.map((item) => <TableRow key={`${item.kind}:${item.recordId}:${item.dueOn}:${item.name}`}><TableCell className={cn(item.late && "font-medium text-destructive")}>{ledgerDate(item.dueOn)}{item.late ? ", late" : ""}</TableCell><TableCell className="whitespace-normal">{dueLabel(item.kind)}</TableCell><TableCell className="whitespace-normal break-words"><DueName item={item} company={company.id} /></TableCell>
          <TableCell className="whitespace-normal break-words">{item.with}</TableCell><TableCell className="text-right tabular-nums">{item.amount === null ? "" : formatMoney(item.amount, item.currency)}</TableCell></TableRow>)}</TableBody></Table></div></> : <p className="text-sm text-muted-foreground">Nothing is due in this time.</p>}</>;
}

/** Every date a bank or supplier waits for, the late ones first. */
export function FundingDuePage() {
  return <LedgerFrame title="Due to banks" description="Repayments, papers to answer or pay, and the days facilities, credits and guarantees end.">{(company) => <Due key={company.id} company={company} />}</LedgerFrame>;
}
