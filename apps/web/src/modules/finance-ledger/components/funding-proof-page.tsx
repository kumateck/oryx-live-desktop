import { useMemo } from "react";
import { cn } from "cn";
import { useSearchParams } from "react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DatePicker } from "@/shared/date-pickers/date-picker";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useFundingProofQuery } from "../api/ledger-api";
import { proofSchema } from "../lib/funding";
import { dateText, dayInBooks, ledgerAudit, localDay, roleLabel, type LedgerCompany } from "../lib/ledger";
import { addressDay, statementAmount } from "../lib/statements";
import { LedgerFrame, ProblemNote } from "./ledger-frame";

function Proof({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams(); const asOf = addressDay(params.get("asOf")) ?? dateText(dayInBooks(company)); const symbol = company.ledgerCurrency.symbol;
  const query = useFundingProofQuery({ ...ledgerAudit.fundingControl, companyId: company.id, asOf }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? proofSchema.safeParse(query.currentData) : null, [query.currentData]); const cell = "text-right tabular-nums";
  return <><div className="w-44 space-y-1 text-sm"><span aria-hidden="true">At the end of</span><DatePicker id="proof-as-of" label="At the end of" value={localDay(asOf)} minDate={localDay(company.firstDate)} maxDate={localDay(company.lastDate)} onChange={(day) => { if (day) setParams({ company: company.id, asOf: dateText(day) }, { replace: true }); }} /></div>
    {query.error || (parsed && !parsed.success) ? <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The comparison could not be read."} onRetry={() => void query.refetch()} /> : !parsed?.data ? <Skeleton className="h-56 w-full" /> : <>
      <p role={parsed.data.agrees ? "status" : "alert"} className={cn("text-sm font-medium", !parsed.data.agrees && "text-destructive")}>{parsed.data.agrees ? "Every loan, credit and guarantee agrees with the ledger." : "They do not agree with the ledger. Tell the person who looks after ORYX before you close the month."}</p>
      <div className="rounded-lg border bg-card"><Table aria-label="Loans and trade credit against the ledger" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[37%]">Account</TableHead><TableHead className="text-right">Loans and credits</TableHead><TableHead className="text-right">Entered by hand</TableHead><TableHead className="text-right">Ledger</TableHead></TableRow></TableHeader>
        <TableBody>{parsed.data.rows.map((row) => { const wrong = Math.abs(row.register + row.byHand - row.ledger) > 0.000001; return <TableRow key={row.role} className={cn(wrong && "text-destructive")}><TableCell className="whitespace-normal break-words">{row.account ?? `${roleLabel(row.role)}, no account yet`}</TableCell><TableCell className={cell}>{statementAmount(row.register, symbol)}</TableCell><TableCell className={cell}>{statementAmount(row.byHand, symbol)}</TableCell><TableCell className={cell}>{statementAmount(row.ledger, symbol)}</TableCell></TableRow>; })}</TableBody></Table></div>
      <p className="text-xs text-muted-foreground">What is owed stands in brackets.</p></>}</>;
}

export function FundingProofPage() {
  return <LedgerFrame title="Loans against the ledger" description="What all loans, credits and guarantees add up to, beside the balance of each account, on any day.">{(company) => <Proof key={company.id} company={company} />}</LedgerFrame>;
}
