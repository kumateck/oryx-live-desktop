import { useMemo, useState } from "react";
import { Check, CircleStop, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useCovenantsQuery } from "../api/ledger-api";
import { covenantSchema, covenantState, covenantStateLabel, isAmountMeasure, labelOf, measures, type Covenant } from "../lib/funding";
import { dateText, dayInBooks, ledgerAudit, ledgerDate, ledgerKeys as k, type LedgerCompany } from "../lib/ledger";
import { ConfirmCovenantDialog, CovenantDialog, EndCovenantDialog } from "./covenant-dialogs";
import { Muted } from "./funding-parts";
import { LedgerFrame, ProblemNote } from "./ledger-frame";

function Covenants({ company }: { company: LedgerCompany }) {
  const [step, setStep] = useState<{ kind: "confirm" | "end"; covenant: Covenant } | null>(null); const today = dateText(dayInBooks(company));
  const query = useCovenantsQuery({ ...ledgerAudit.fundingControl, companyId: company.id, asOf: today }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? covenantSchema.array().safeParse(query.currentData) : null, [query.currentData]);
  if (query.isLoading) return <Skeleton className="h-64 w-full" />;
  if (query.error || (parsed && !parsed.success)) return <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The promises could not be read."} onRetry={() => void query.refetch()} />;
  const rows = parsed?.data ?? []; const cell = "whitespace-normal break-words align-top";
  const figure = (item: Covenant, value: number | null) => value === null ? "Not known" : isAmountMeasure(item.measure) ? formatMoney(value, company.ledgerCurrency.symbol) : value.toLocaleString("en-US", { maximumFractionDigits: 4 });
  return <>{rows.length ? <div className="min-h-0 overflow-y-auto rounded-lg border bg-card"><Table aria-label="Promises to banks" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[24%]">Promise</TableHead><TableHead className="w-[21%]">Limit</TableHead><TableHead className="w-[15%] text-right">Now</TableHead><TableHead className="w-[17%]">Status</TableHead><TableHead>Next test</TableHead><TableHead className="w-12"><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
    <TableBody>{rows.map((item) => { const last = item.tests[0]; return <TableRow key={item.id}><TableCell className={cell}><div className="font-medium">{item.name}</div><Muted>{[item.for, labelOf(measures, item.measure)].filter(Boolean).join(" · ")}</Muted></TableCell>
      <TableCell className={cell}>{item.atLeast ? "At least" : "At most"} <span className="whitespace-nowrap">{figure(item, item.limit)}</span></TableCell><TableCell className="text-right align-top tabular-nums">{figure(item, item.value)}</TableCell>
      <TableCell className={cell}>{item.endedOn ? <Badge variant="outline">Ended {ledgerDate(item.endedOn)}</Badge> : <Badge variant={item.state === covenantState.notMet ? "destructive" : item.state === covenantState.met ? "default" : "secondary"}>{covenantStateLabel(item.state)}</Badge>}</TableCell>
      <TableCell className={cell}><div>{item.nextTestOn ? ledgerDate(item.nextTestOn) : "None"}{item.owner ? <Muted>{item.owner}</Muted> : null}</div>{last ? <Muted>Last on {ledgerDate(last.testedOn)}: {figure(item, last.value)}, {last.met ? "kept" : "not kept"}{last.note ? `. ${last.note}` : ""}</Muted> : null}</TableCell>
      <TableCell className="align-top">{item.endedOn ? null : <TableMenu label={`Actions for ${item.name}`} items={[
        item.nextTestOn !== null && item.nextTestOn.slice(0, 10) <= today && { id: "confirm", label: "Confirm the test", icon: Check, require: k.confirmCovenant, onSelect: () => setStep({ kind: "confirm", covenant: item }) },
        { id: "end", label: "End", icon: CircleStop, require: k.endCovenant, onSelect: () => setStep({ kind: "end", covenant: item }) }]} />}</TableCell></TableRow>; })}</TableBody></Table></div> : <p className="text-sm text-muted-foreground">No promises yet.</p>}
    {step?.kind === "confirm" ? <ConfirmCovenantDialog company={company} covenant={step.covenant} onClose={() => setStep(null)} /> : null}{step?.kind === "end" ? <EndCovenantDialog company={company} covenant={step.covenant} onClose={() => setStep(null)} /> : null}</>;
}

/** What the company promised banks about its figures, and whether it keeps to it. */
export function CovenantsPage() {
  const [adding, setAdding] = useState(false);
  return <LedgerFrame title="Promises to banks" description="Figures the company agreed to keep, worked out from the posted entries of today." action={() => <PermissionGuard require={k.createCovenant}><Button size="sm" onClick={() => setAdding(true)}><Plus />New promise</Button></PermissionGuard>}>
    {(company) => <><Covenants key={company.id} company={company} />{adding ? <CovenantDialog company={company} onClose={() => setAdding(false)} /> : null}</>}
  </LedgerFrame>;
}
