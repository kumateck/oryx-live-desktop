import { Fragment } from "react";
import { Check, ThumbsDown, ThumbsUp, Wallet, X } from "lucide-react";
import { Link } from "react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableMenu } from "@/shared/actions";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { formatMoney } from "@/shared/procurement/price";
import { acceptKey, canRefuse, dayBases, everyMonths, fundingPath, guaranteeTypes, isRunning, kindLabel, labelOf, papersStatus, paymentLabel, percent, plan, registerOf, registers, repaymentPlans, stepLabel, type Funding, type FundingTerms, type Register, type TradePapers } from "../lib/funding";
import { decision, ledgerDate, ledgerKeys as k, needsAnother, rateStatusLabel, roleLabel, type LedgerCompany } from "../lib/ledger";
import { EntryLink, Muted, PapersBadge } from "./funding-parts";
import { StatusBadge } from "./ledger-frame";

interface TabProps { company: LedgerCompany; register: Register; funding: Funding }
const Nothing = ({ children }: { children: string }) => <p className="text-sm text-muted-foreground">{children}</p>;
const cell = "whitespace-normal break-words align-top"; const right = "text-right align-top tabular-nums";

export function ScheduleTab({ funding }: TabProps) {
  const money = (value: number) => formatMoney(value, funding.currency.symbol);
  if (!funding.schedule.length) return <Nothing>{funding.status === 0 ? "The repayments show once the loan is approved." : "Nothing is left to repay."}</Nothing>;
  return <><p className="mb-2 text-sm text-muted-foreground">What is still to come, at today's rate. The bank's advice decides what is paid.</p>
    <Table aria-label="Repayments to come" className="table-fixed"><TableHeader><TableRow><TableHead>Due</TableHead><TableHead className="text-right">Loan</TableHead><TableHead className="text-right">Interest</TableHead><TableHead className="text-right">Left after it</TableHead></TableRow></TableHeader>
      <TableBody>{funding.schedule.map((row) => <TableRow key={row.dueOn}><TableCell>{ledgerDate(row.dueOn)}</TableCell><TableCell className={right}>{money(row.principal)}</TableCell><TableCell className={right}>{money(row.interest)}</TableCell><TableCell className={right}>{money(row.left)}</TableCell></TableRow>)}</TableBody></Table></>;
}

export type PapersAction = { papers: TradePapers; act: "accept" | "refuse" | "pay" };
export function PapersTab({ funding, onAct }: TabProps & { onAct: (action: PapersAction) => void }) {
  const me = useCurrentUser(); const running = isRunning(funding.status);
  if (!funding.documents.length) return <Nothing>No papers arrived yet.</Nothing>;
  return <Table aria-label="Papers" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[28%]">Papers</TableHead><TableHead className="w-[17%] text-right">Amount</TableHead><TableHead className="w-[26%]">Shipment</TableHead><TableHead className="w-[23%]">Status</TableHead><TableHead className="w-12"><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
    <TableBody>{funding.documents.map((item) => {
      const waiting = item.status === papersStatus.waiting; const paying = funding.payments.some((payment) => payment.documentsId === item.id && payment.status === decision.waiting); const mine = needsAnother(item, me?.id);
      return <TableRow key={item.id}><TableCell className={cell}><div className="font-medium">{item.reference}</div><Muted>Arrived {ledgerDate(item.receivedOn)}</Muted>{item.differences.length ? <ul className="list-disc pl-4 text-xs text-destructive">{item.differences.map((text) => <li key={text}>{text}</li>)}</ul> : null}</TableCell>
        <TableCell className={right}>{formatMoney(item.amount, funding.currency.symbol)}</TableCell>
        <TableCell className={cell}>{item.shipment ? <><div>{item.shipment.code ?? item.shipment.invoice}</div><Muted>{item.shipment.arrivedOn ? `At the warehouse ${ledgerDate(item.shipment.arrivedOn)}` : item.shipment.clearedOn ? `Cleared ${ledgerDate(item.shipment.clearedOn)}` : item.shipment.atPortOn ? `At the port ${ledgerDate(item.shipment.atPortOn)}` : "On its way"}</Muted></> : "Not linked"}</TableCell>
        <TableCell className={cell}><PapersBadge status={item.status} /><Muted>{waiting ? `Answer by ${ledgerDate(item.replyBy)}${mine ? ". Another person accepts them" : ""}` : paying ? "Payment waits for approval" : item.status === papersStatus.accepted && item.dueOn ? `Pay on ${ledgerDate(item.dueOn)}` : null}</Muted>{item.answerReason ? <Muted>{item.answerReason}</Muted> : null}</TableCell>
        <TableCell className="align-top">{running ? <TableMenu label={`Actions for papers ${item.reference}`} items={[
          waiting && !mine && { id: "accept", label: item.differences.length ? "Accept with differences" : "Accept", icon: Check, require: acceptKey(item), onSelect: () => onAct({ papers: item, act: "accept" }) },
          item.status === papersStatus.accepted && !paying && { id: "pay", label: "Record payment", icon: Wallet, require: k.payPapers, onSelect: () => onAct({ papers: item, act: "pay" }) },
          canRefuse(funding, item) && !paying && { id: "refuse", label: "Refuse", icon: X, destructive: true, require: k.refusePapers, onSelect: () => onAct({ papers: item, act: "refuse" }) },
        ]} /> : null}</TableCell></TableRow>;
    })}</TableBody></Table>;
}

export function OrdersTab({ funding }: TabProps) {
  if (!funding.orders.length) return <Nothing>It is not linked to a purchase order.</Nothing>;
  return <Table aria-label="Purchase orders" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[30%]">Purchase order</TableHead><TableHead className="w-[20%] text-right">Total now</TableHead><TableHead className="w-[50%]">Changed since the terms were agreed</TableHead></TableRow></TableHeader>
    <TableBody>{funding.orders.map((item) => <TableRow key={item.purchaseOrderId}><TableCell className={cell}><div className="font-medium">{item.code}</div><Muted>{item.supplier}</Muted></TableCell><TableCell className={right}>{formatMoney(item.total, item.currency)}</TableCell>
      <TableCell className={cell}>{item.changes.length ? <><ul className="list-disc pl-4 text-destructive">{item.changes.map((text) => <li key={text}>{text}</li>)}</ul><Muted>Change the terms, and let the bank confirm them. Until then the old terms count.</Muted></> : "Nothing"}</TableCell></TableRow>)}</TableBody></Table>;
}

export function DetailsTab({ company, register, funding }: TabProps) {
  const loan = register === registers.loans; const credit = register === registers.credits; const now = funding.current; const yes = (value: boolean) => value ? "Yes" : "No";
  const other = (item: Funding["paidBy"][number]) => <Link className="underline" to={fundingPath(registerOf(item.kind), item.id, company.id)}>{item.number}</Link>;
  return <div className="grid gap-3 lg:grid-cols-2">
    <DetailGroup title="Agreement"><DetailItem label="Kind" value={funding.guarantee === null ? kindLabel(funding.kind) : `${labelOf(guaranteeTypes, funding.guarantee)} guarantee`} /><DetailItem label="What it is for" value={funding.purpose} /><DetailItem label={loan ? "Bank or lender" : "Bank"} value={funding.bank} />
      {loan ? null : <DetailItem label={credit ? "Supplier" : "In favour of"} value={funding.beneficiary} />}<DetailItem label="The bank's number" value={funding.bankReference} /><DetailItem label="Facility" value={funding.facility ?? "Outside any facility"} /><DetailItem label="Security and conditions" value={funding.security} />
      {funding.pays ? <DetailItem label="Pays" value={other(funding.pays)} /> : null}{funding.paidBy.length ? <DetailItem label="Paid by trade loans" value={<span className="flex flex-wrap gap-2">{funding.paidBy.map((item) => <Fragment key={item.id}>{other(item)}</Fragment>)}</span>} /> : null}</DetailGroup>
    <DetailGroup title="Terms now">{loan ? <><DetailItem label="Interest" value={`${percent(now.rate)} a year${now.referenceRate ? `, ${now.referenceRate}` : ""}`} /><DetailItem label="Interest is counted on" value={labelOf(dayBases, funding.dayBasis)} /><DetailItem label="Repaid" value={funding.revolving ? "At the end; can be drawn again" : labelOf(repaymentPlans, funding.plan)} />
      {funding.repayEveryMonths ? <DetailItem label="Repayments" value={everyMonths(funding.repayEveryMonths)} /> : null}{funding.plan !== plan.equalPayments ? <DetailItem label="Interest is paid" value={funding.interestEveryMonths ? everyMonths(funding.interestEveryMonths) : "With the loan"} /> : null}
      <DetailItem label="Can be asked back at any time" value={yes(now.onDemand)} /><DetailItem label="Lender is a related party" value={yes(funding.relatedParty)} /></>
      : <><DetailItem label="Deposit the bank holds" value={funding.marginPercent ? percent(funding.marginPercent) : "None"} />{credit ? <><DetailItem label="Tolerance" value={percent(now.tolerancePercent)} /><DetailItem label="Latest day of shipment" value={now.latestShipmentOn ? ledgerDate(now.latestShipmentOn) : null} /><DetailItem label="Papers are paid" value={funding.deferredDays ? `${funding.deferredDays} days after they are accepted` : "At sight"} /><DetailItem label="Papers asked for" value={funding.papers.join(", ")} /></> : null}
        <DetailItem label="Sent to the bank" value={funding.appliedOn ? ledgerDate(funding.appliedOn) : null} /><DetailItem label="Issued" value={funding.issuedOn ? ledgerDate(funding.issuedOn) : null} /></>}
      {funding.closedOn ? <DetailItem label="Closed" value={`${ledgerDate(funding.closedOn)}: ${funding.closingEvidence ?? ""}`} /> : null}</DetailGroup>
    {funding.balances.length ? <DetailGroup title="In the books">{funding.balances.map((item) => <DetailItem key={item.role} label={roleLabel(item.role)} value={`${formatMoney(item.amount, funding.currency.symbol)}${funding.currency.id === funding.ledgerCurrency.id ? "" : `, recorded at ${formatMoney(item.ledger, funding.ledgerCurrency.symbol)}`}`} />)}</DetailGroup> : null}
  </div>;
}

export type TermsAction = { terms: FundingTerms; act: "approve" | "reject" | "confirm" };
export function TermsTab({ register, funding, onAct }: TabProps & { onAct: (action: TermsAction) => void }) {
  const me = useCurrentUser(); const { keys } = register; const running = isRunning(funding.status);
  return <Table aria-label="Versions of the terms" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[18%]">Version</TableHead><TableHead className="w-[32%]">Terms</TableHead><TableHead className="w-[24%]">Reason</TableHead><TableHead className="w-[20%]">Status</TableHead><TableHead className="w-12"><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
    <TableBody>{funding.terms.map((item) => <TableRow key={item.id}><TableCell className={cell}><div className="font-medium">{item.version}</div><Muted>From {ledgerDate(item.fromDate)}</Muted></TableCell>
      <TableCell className={cell}><div>{formatMoney(item.amount, funding.currency.symbol)}</div><Muted>Until {ledgerDate(item.endDate)}{register === registers.loans ? `, ${percent(item.rate)} a year` : item.tolerancePercent ? `, tolerance ${percent(item.tolerancePercent)}` : ""}</Muted></TableCell>
      <TableCell className={cell}>{item.reason}</TableCell>
      <TableCell className={cell}>{item.waitsForBank ? <StatusBadge status={decision.waiting} label="Waits for the bank" /> : <StatusBadge status={item.status} label={rateStatusLabel(item.status)} />}<Muted>{item.decisionReason ?? (item.confirmedOn ? `Confirmed ${ledgerDate(item.confirmedOn)}, ${item.confirmationReference ?? ""}` : item.status === decision.waiting && needsAnother(item, me?.id) ? "Another person must approve it" : null)}</Muted></TableCell>
      <TableCell className="align-top">{running && (item.status === decision.waiting || item.waitsForBank) ? <TableMenu label={`Actions for version ${item.version}`} items={[
        item.status === decision.waiting && !needsAnother(item, me?.id) && { id: "approve", label: "Approve", icon: ThumbsUp, require: keys.approveTerms, onSelect: () => onAct({ terms: item, act: "approve" }) },
        item.status === decision.waiting && { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: keys.rejectTerms, onSelect: () => onAct({ terms: item, act: "reject" }) },
        item.waitsForBank && keys.bankStep !== null && { id: "confirm", label: "Confirmed by the bank", icon: Check, require: keys.bankStep, onSelect: () => onAct({ terms: item, act: "confirm" }) },
      ]} /> : null}</TableCell></TableRow>)}</TableBody></Table>;
}

export function HistoryTab({ company, funding }: TabProps) {
  const money = (value: number) => formatMoney(value, funding.currency.symbol); const open = funding.payments.filter((item) => item.status !== decision.approved);
  return <div className="space-y-4">
    {open.length ? <Table aria-label="Bank payments not posted" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[30%]">Not posted</TableHead><TableHead className="w-[20%]">Date</TableHead><TableHead className="w-[20%] text-right">Amount</TableHead><TableHead className="w-[30%]">Status</TableHead></TableRow></TableHeader>
      <TableBody>{open.map((item) => <TableRow key={item.id}><TableCell className={cell}>{paymentLabel(item.kind)}<Muted>{item.reference}</Muted></TableCell><TableCell className="align-top">{ledgerDate(item.date)}</TableCell><TableCell className={right}>{money(item.amount)}</TableCell><TableCell className={cell}><StatusBadge status={item.status} label={rateStatusLabel(item.status)} /><Muted>{item.decisionReason ?? `Entered by ${item.createdBy ?? "–"}`}</Muted></TableCell></TableRow>)}</TableBody></Table> : null}
    {funding.steps.length ? <Table aria-label="What happened" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[14%]">Date</TableHead><TableHead className="w-[34%]">What happened</TableHead><TableHead className="w-[18%] text-right">Amount</TableHead><TableHead className="w-[18%]">By</TableHead><TableHead className="w-[16%]">Entry</TableHead></TableRow></TableHeader>
      <TableBody>{funding.steps.map((item) => <TableRow key={item.id} className={item.undone || item.undoes ? "text-muted-foreground" : undefined}><TableCell className="align-top">{ledgerDate(item.date)}</TableCell>
        <TableCell className={cell}><div>{item.undoes ? "Taken back: " : ""}{stepLabel(item.kind)}{item.undone ? " (taken back)" : ""}</div><Muted>{[item.interestFrom && item.interestTo ? `${ledgerDate(item.interestFrom)} to ${ledgerDate(item.interestTo)}` : null, item.reference, item.note].filter(Boolean).join(" · ")}</Muted></TableCell>
        <TableCell className={right}>{money(item.amount)}</TableCell><TableCell className={cell}>{item.createdBy}</TableCell><TableCell className={cell}><EntryLink id={item.entryId} number={item.entryNumber} company={company.id} /></TableCell></TableRow>)}</TableBody></Table> : <Nothing>Nothing is in the books yet.</Nothing>}
  </div>;
}
