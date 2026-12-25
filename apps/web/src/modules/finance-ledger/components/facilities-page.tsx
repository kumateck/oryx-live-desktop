import { useMemo, useState } from "react";
import { Landmark, LockKeyhole, Pencil, Plus, ThumbsDown, ThumbsUp } from "lucide-react";
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useFacilitiesQuery } from "../api/ledger-api";
import { facilitySchema, fundingPath, kindLabel, registerOf, type Facility, type FacilityLimit } from "../lib/funding";
import { dateText, dayInBooks, decision, ledgerAudit, ledgerDate, ledgerKeys as k, needsAnother, type LedgerCompany } from "../lib/ledger";
import { BankStepDialog } from "./bank-step-dialog";
import { CloseFacilityDialog, DecideLimitDialog, FacilityDialog, LimitDialog } from "./facility-dialogs";
import { Muted } from "./funding-parts";
import { LedgerFrame, ProblemNote } from "./ledger-frame";

type Step = { facility: Facility } & ({ kind: "limit" | "close" | "fee" } | { kind: "decide"; limit: FacilityLimit; approving: boolean });
const right = "text-right align-top tabular-nums"; const cell = "whitespace-normal break-words align-top";

function FacilityRow({ company, facility, onStep }: { company: LedgerCompany; facility: Facility; onStep: (step: Step) => void }) {
  const me = useCurrentUser(); const waiting = facility.limits.find((item) => item.status === decision.waiting); const open = !facility.closedOn; const money = (value: number | null) => value === null ? "–" : formatMoney(value, facility.currency.symbol);
  return <TableRow><TableCell className={cell}><div className="font-medium">{facility.name}</div><Muted>{[facility.bank, facility.reference].filter(Boolean).join(" · ")}</Muted>
      {facility.uses.length ? <ul className="mt-1 text-xs">{facility.uses.map((use) => { const register = registerOf(use.kind); return <li key={use.fundingId}><PermissionGuard require={register.keys.view} fallback={use.number}><Link className="underline" to={fundingPath(register, use.fundingId, company.id)}>{use.number}</Link></PermissionGuard> <span className="text-muted-foreground">{kindLabel(use.kind).toLowerCase()}, <span className="whitespace-nowrap">{formatMoney(use.used + use.reserved, use.currency.symbol)}</span></span></li>; })}</ul> : null}</TableCell>
    <TableCell className={right}>{money(facility.limit)}{facility.expiresOn ? <Muted>until {ledgerDate(facility.expiresOn)}</Muted> : null}</TableCell><TableCell className={right}>{money(facility.used)}</TableCell><TableCell className={right}>{money(facility.reserved)}</TableCell><TableCell className={right}>{money(facility.available)}</TableCell>
    <TableCell className={cell}>{!open ? <><Badge variant="outline">Closed</Badge><Muted>{ledgerDate(facility.closedOn ?? "")}</Muted></> : facility.limit === null ? <Badge variant="secondary">No limit yet</Badge> : facility.warn ? <Badge variant="destructive">Nearly used</Badge> : <Badge>Open</Badge>}
      {facility.rateMissing ? <Muted>No exchange rate for {facility.rateMissing}</Muted> : null}{waiting ? <Muted>{money(waiting.limit)} waits for approval{needsAnother(waiting, me?.id) ? " by another person" : ""}</Muted> : null}</TableCell>
    <TableCell className="align-top">{open ? <TableMenu label={`Actions for ${facility.name}`} items={[
      waiting && !needsAnother(waiting, me?.id) && { id: "approve", label: "Approve the limit", icon: ThumbsUp, require: k.approveFacilityLimit, onSelect: () => onStep({ facility, kind: "decide", limit: waiting, approving: true }) },
      waiting && { id: "reject", label: "Reject the limit", icon: ThumbsDown, destructive: true, require: k.rejectFacilityLimit, onSelect: () => onStep({ facility, kind: "decide", limit: waiting, approving: false }) },
      !waiting && { id: "limit", label: "Change the limit", icon: Pencil, require: k.editFacilityLimit, onSelect: () => onStep({ facility, kind: "limit" }) },
      { id: "fee", label: "Record a fee of the bank", icon: Landmark, require: k.bankFee, onSelect: () => onStep({ facility, kind: "fee" }) },
      { id: "close", label: "Close", icon: LockKeyhole, require: k.closeFacility, onSelect: () => onStep({ facility, kind: "close" }) },
    ]} /> : null}</TableCell></TableRow>;
}

function Facilities({ company }: { company: LedgerCompany }) {
  const [step, setStep] = useState<Step | null>(null); const close = () => setStep(null);
  const query = useFacilitiesQuery({ ...ledgerAudit.facilities, companyId: company.id, asOf: dateText(dayInBooks(company)) }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? facilitySchema.array().safeParse(query.currentData) : null, [query.currentData]);
  if (query.isLoading) return <Skeleton className="h-64 w-full" />;
  if (query.error || (parsed && !parsed.success)) return <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The facilities could not be read."} onRetry={() => void query.refetch()} />;
  const rows = parsed?.data ?? [];
  return <>{rows.length ? <div className="min-h-0 overflow-y-auto rounded-lg border bg-card"><Table aria-label="Facilities" className="table-fixed"><TableHeader><TableRow><TableHead className="w-[20%]">Facility</TableHead><TableHead className="w-[15%] text-right">Limit</TableHead><TableHead className="w-[15%] text-right">Used</TableHead><TableHead className="w-[14%] text-right">Set aside</TableHead><TableHead className="w-[15%] text-right">Left</TableHead><TableHead>Status</TableHead><TableHead className="w-12"><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
      <TableBody>{rows.map((facility) => <FacilityRow key={facility.id} company={company} facility={facility} onStep={setStep} />)}</TableBody></Table></div> : <p className="text-sm text-muted-foreground">No facilities yet.</p>}
    {step?.kind === "limit" ? <LimitDialog company={company} facility={step.facility} onClose={close} /> : null}
    {step?.kind === "close" ? <CloseFacilityDialog company={company} facility={step.facility} onClose={close} /> : null}
    {step?.kind === "fee" ? <BankStepDialog company={company} step="fee" target={{ facilityId: step.facility.id }} funding={null} currency={step.facility.currency} onClose={close} /> : null}
    {step?.kind === "decide" ? <DecideLimitDialog company={company} facility={step.facility} limit={step.limit} approving={step.approving} onClose={close} /> : null}</>;
}

/** The limits banks gave, and how much of each is taken. */
export function FacilitiesPage() {
  const [adding, setAdding] = useState(false);
  return <LedgerFrame title="Bank facilities" description="The most each bank lends or stands for, and what is taken. Approved loans, credits and guarantees that are not used yet have their part set aside."
    action={() => <PermissionGuard require={k.createFacility}><Button size="sm" onClick={() => setAdding(true)}><Plus />New facility</Button></PermissionGuard>}>
    {(company) => <><Facilities key={company.id} company={company} />{adding ? <FacilityDialog company={company} onClose={() => setAdding(false)} /> : null}</>}
  </LedgerFrame>;
}
