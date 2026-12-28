import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatMoney } from "@/shared/procurement/price";
import { decision, ledgerDate } from "../lib/ledger";
import { lastDay, measure, rewardText, scopeText, sized, type Rebate } from "../lib/rebates";

const Figure = ({ label, value, note }: { label: string; value: string; note?: string | null }) => <div className="min-w-0 rounded-lg border bg-card px-4 py-2"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="break-words font-medium tabular-nums">{value}</dd>{note ? <dd className="break-words text-xs text-muted-foreground">{note}</dd> : null}</div>;
const Term = ({ label, children }: { label: string; children: ReactNode }) => <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-2"><dt className="text-muted-foreground">{label}</dt><dd className="break-words">{children}</dd></div>;

function Terms({ rebate }: { rebate: Rebate }) {
  const day = (count: number) => `${count} ${count === 1 ? "day" : "days"}`;
  return <section aria-label="Terms" className="min-w-0 rounded-lg border bg-card p-4 text-sm"><h2 className="mb-2 font-medium">Terms</h2><dl className="space-y-1.5">
    <Term label="Period">{ledgerDate(rebate.startDate)} to {ledgerDate(rebate.endDate)}{rebate.endedOn ? `, ended early: ${ledgerDate(rebate.endedOn)} is the last day that counts` : ""}</Term>
    <Term label="Items">{rebate.items.length ? rebate.items.map((item) => item.name).join(", ") : "Everything the supplier delivers"}</Term>
    <Term label="Steps count">{rebate.measure === measure.value ? "The value bought" : "The quantity bought"}. {scopeText(rebate)}</Term>
    {rebate.growthBase === null ? null : <Term label="Growth from">{sized(rebate, rebate.growthBase)}</Term>}
    <Term label="Claim within">{day(rebate.claimDays)} after the last day, by {ledgerDate(rebate.progress.claimBy)}</Term><Term label="Credit within">{day(rebate.creditDays)} after the claim</Term>
    {rebate.notes ? <Term label="Notes">{rebate.notes}</Term> : null}</dl></section>;
}

function Steps({ rebate }: { rebate: Rebate }) {
  const { steps, next } = rebate.progress; const approved = rebate.status === decision.approved;
  return <section aria-label="Steps" className="min-w-0 rounded-lg border bg-card"><h2 className="px-4 pt-3 font-medium">Steps</h2><Table aria-label="Steps" className="table-fixed">
    <TableHeader><TableRow><TableHead>Purchases from</TableHead><TableHead>Rebate</TableHead><TableHead className="w-28" /></TableRow></TableHeader>
    <TableBody>{steps.map((step) => <TableRow key={step.from}><TableCell className="whitespace-normal break-words tabular-nums">{sized(rebate, step.needed)}{rebate.growthBase === null ? "" : ` (${step.from}% growth)`}</TableCell><TableCell className="whitespace-normal break-words tabular-nums">{rewardText(rebate, step.reward)}</TableCell>
      <TableCell>{approved ? <Badge variant={step.reached ? "default" : "outline"}>{step.reached ? "Reached" : "Not yet"}</Badge> : null}</TableCell></TableRow>)}</TableBody></Table>
    {approved && next ? <p className="px-4 py-3 text-sm">{sized(rebate, next.missing)} more brings the next step: {rewardText(rebate, next.reward)}, about {formatMoney(next.rebate, rebate.currency.symbol)} in all. {next.forecast ? "At the pace so far it is reached." : "At the pace so far it is not reached."}</p> : null}
  </section>;
}

/** The terms, and how far the purchases are on the chosen day. */
export function RebateProgress({ rebate }: { rebate: Rebate }) {
  const now = rebate.progress; const money = (amount: number) => formatMoney(amount, rebate.currency.symbol); const over = now.asOf.slice(0, 10) >= lastDay(rebate).slice(0, 10);
  const left = [now.waitingForQuality ? `${sized(rebate, now.waitingForQuality)} waits for quality` : null, now.rejected ? `${sized(rebate, now.rejected)} rejected` : null].filter(Boolean).join(" · ");
  return <>
    {rebate.status === decision.approved ? <>
      {now.problem ? <p role="alert" className="text-sm text-destructive">{now.problem}</p> : null}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5"><Figure label="Counts so far" value={sized(rebate, now.counted)} note={left || (rebate.measure === measure.value ? null : money(now.countedValue))} />
        <Figure label="Earned" value={money(now.earned)} note={over ? "The period is over" : `About ${money(now.forecastRebate)} by the last day at this pace`} />
        <Figure label="Recorded" value={money(now.recordedTotal)} note={now.recordedTotal === now.earned ? "Fits the purchases" : "Differs from what is earned"} /><Figure label="Can be claimed" value={money(now.claimable)} note={`By ${ledgerDate(now.claimBy)}`} /><Figure label="Claims open" value={money(now.claimsOpen)} note={`${money(now.claimedTotal)} claimed in all`} /></dl></> : null}
    <div className="grid items-start gap-4 lg:grid-cols-2"><Terms rebate={rebate} /><Steps rebate={rebate} /></div>
  </>;
}
