import { useMemo, useState } from "react";
import { Ban, CalendarPlus, Pencil, RotateCcw, Send, Trash2, Undo2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions/confirm-action-dialog";
import { ReasonDialog } from "@/shared/actions/reason-dialog";
import { useAccess } from "@/shared/auth/use-access";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { Tabs, useTabParam, type TabItem } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { licenceAudit, useEndLicenceMutation, useLicenceHistoryQuery, useLicenceQuery, useRemoveLicenceMutation, useRenewalAppliedMutation, useResumeLicenceMutation, useWithdrawTermMutation } from "../api/compliance-api";
import { showDay } from "../lib/actions";
import { licenceKeys, licencesPath, regulationKeys, regulationPath, siteNames } from "../lib/compliance";
import { ofLicence } from "../lib/records";
import { licenceSchema, type Licence, type LicenceTerm } from "../schemas/compliance-schema";
import { LicenceStatusBadge, lastDayOf } from "./compliance-badges";
import { LicenceDialog } from "./licence-dialog";
import { RecordActions } from "./record-actions";
import { RecordProblem } from "./record-problem";
import { ReportFiles } from "./report-files";
import { HistoryOf } from "./report-history";
import { RenewalDialog, TermDialog } from "./term-dialog";
import { Words } from "./words";

type TabId = "details" | "terms" | "actions" | "history";
type Step = "edit" | "term" | "applied" | "take-back" | "end" | "resume" | "remove";
const tabs: TabItem<TabId>[] = [{ id: "details", label: "Details" }, { id: "terms", label: "Terms" }, { id: "actions", label: "Actions" }, { id: "history", label: "History" }];
const daysOf = (term: LicenceTerm) => term.lastDay ? `${showDay(term.firstDay)} to ${showDay(term.lastDay)}` : `From ${showDay(term.firstDay)}, does not run out`;

function Details({ licence }: { licence: Licence }) {
  const { has } = useAccess(), regulation = licence.regulation;
  return <div className="grid gap-4 lg:grid-cols-2">
    <DetailGroup title="Facts">
      <DetailItem label="Document" value={licence.documentNumber} /><DetailItem label="Last day" value={lastDayOf(licence)} /><DetailItem label="Issued by" value={licence.issuedBy?.name} />
      <DetailItem label="Regulation" value={regulation && has(regulationKeys.view) ? <Link to={regulationPath(regulation.id)} className="underline underline-offset-4">{regulation.name}</Link> : regulation?.name} />
      <DetailItem label="Sites" value={siteNames(licence.sites)} /><DetailItem label="Looked after by" value={licence.responsible} />{licence.endedAt ? <DetailItem label="Ended" value={formatDateTime(licence.endedAt)} /> : null}
    </DetailGroup>
    <div className="space-y-4">{licence.renewalAppliedOn ? <Words title={`Renewal applied for on ${showDay(licence.renewalAppliedOn)}`} text={licence.renewalNote} /> : null}<Words title="Notes" text={licence.notes} /></div>
  </div>;
}

/** The newest first. One that was withdrawn stays visible, but counts for nothing. */
function Terms({ licence, onWithdraw }: { licence: Licence; onWithdraw: (term: LicenceTerm) => void }) {
  const { has } = useAccess();
  if (!licence.terms.length) return <p className="text-sm text-muted-foreground">No term is recorded yet. Record the days the licence counts.</p>;
  return <ol className="space-y-3">{licence.terms.map((term) => <li key={term.id} className="space-y-3 rounded-lg border p-3 text-sm">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div className="min-w-0 space-y-1"><p className="flex flex-wrap items-center gap-2"><span className={`break-words font-medium ${term.withdrawnAt ? "line-through" : ""}`}>{term.documentNumber}</span>{term.withdrawnAt ? <Badge variant="outline">Withdrawn</Badge> : term.current ? <Badge variant="secondary">Counts today</Badge> : null}</p>
        <p>{daysOf(term)}</p><p className="text-muted-foreground">{[term.recordedBy ? `Recorded by ${term.recordedBy}` : "Recorded", formatDateTime(term.recordedAt)].filter(Boolean).join(" · ")}</p></div>
      {!term.withdrawnAt && !licence.ended && has(licenceKeys.withdraw) ? <Button type="button" size="sm" variant="outline" aria-label={`Withdraw ${term.documentNumber}`} onClick={() => onWithdraw(term)}><Undo2 />Withdraw</Button> : null}</div>
    {term.withdrawnAt ? <p className="break-words">{["Withdrawn", term.withdrawnBy ? `by ${term.withdrawnBy}` : null, formatDateTime(term.withdrawnAt)].filter(Boolean).join(" ")}: {term.withdrawReason}</p> : null}
    {term.gapDaysBefore ? <p>{term.gapDaysBefore === 1 ? "1 day" : `${term.gapDaysBefore} days`} without a licence before this term.</p> : null}
    <ReportFiles owner="LicenceTerm" recordId={term.id} askInjury={false} files={term.files} open={false} addable={!term.withdrawnAt && !licence.ended && has(licenceKeys.renew)} title="Files of this term" />
  </li>)}</ol>;
}

function History({ id }: { id: string }) { return <HistoryOf query={useLicenceHistoryQuery({ ...licenceAudit, id })} />; }

function OneLicence({ licence }: { licence: Licence }) {
  const { has } = useAccess(), navigate = useNavigate();
  const [tab, setTab] = useTabParam(tabs, "details");
  // A step belongs to what was on the screen when its button was pressed.
  const [step, setStep] = useState<{ name: Step; version: number } | null>(null), [withdrawing, setWithdrawing] = useState<{ term: LicenceTerm; version: number } | null>(null);
  const [end] = useEndLicenceMutation(), [resume] = useResumeLicenceMutation(), [remove] = useRemoveLicenceMutation(), [applied] = useRenewalAppliedMutation(), [withdraw] = useWithdrawTermMutation();
  const go = (name: Step) => () => setStep({ name, version: licence.version }), close = () => setStep(null), { id, name, ended } = licence, needed = !ended;
  const finished = (result: { error?: unknown }, text: string) => { if (result.error) return apiErrorMessage(result.error); toast.success(text); return null; };
  const buttons = [
    ...(!licence.used && has(licenceKeys.remove) ? [<Button key="remove" type="button" size="sm" variant="outline" onClick={go("remove")}><Trash2 />Delete</Button>] : []),
    ...(needed && has(licenceKeys.edit) ? [<Button key="end" type="button" size="sm" variant="outline" onClick={go("end")}><Ban />End</Button>, <Button key="edit" type="button" size="sm" variant="outline" onClick={go("edit")}><Pencil />Edit</Button>] : []),
    ...(ended && has(licenceKeys.edit) ? [<Button key="resume" type="button" size="sm" variant="outline" onClick={go("resume")}><RotateCcw />Needed again</Button>] : []),
    ...(needed && has(licenceKeys.renew) ? [licence.renewalAppliedOn ? <Button key="take-back" type="button" size="sm" variant="outline" onClick={go("take-back")}><Undo2 />Not applied for</Button> : licence.terms.length ? <Button key="applied" type="button" size="sm" variant="outline" onClick={go("applied")}><Send />Renewal applied for</Button> : null,
      <Button key="term" type="button" size="sm" onClick={go("term")}><CalendarPlus />{licence.terms.length ? "Record renewal" : "Record first term"}</Button>] : []),
  ];
  return <article className="min-w-0 space-y-4">
    <PageHeader title={name} crumbs={[{ label: "Licences and permits", to: licencesPath }, { label: name }]} actions={buttons.length ? buttons : undefined} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><LicenceStatusBadge licence={licence} />{licence.status && needed ? <p className="text-muted-foreground">{[licence.documentNumber, licence.endsOn ? `last day ${showDay(licence.endsOn)}` : lastDayOf(licence)].filter(Boolean).join(" · ")}</p> : null}</div>
    <Tabs label={`Parts of ${name}`} tabs={tabs} active={tab} onSelect={setTab}>
      {tab === "details" ? <Details licence={licence} /> : tab === "terms" ? <Terms licence={licence} onWithdraw={(term) => setWithdrawing({ term, version: licence.version })} /> : tab === "actions" ? <RecordActions record={ofLicence(licence)} /> : <History id={id} />}
    </Tabs>
    {step?.name === "edit" ? <LicenceDialog licence={licence} onClose={close} /> : null}
    {step?.name === "term" ? <TermDialog licence={licence} onClose={close} /> : null}
    {step?.name === "applied" ? <RenewalDialog licence={licence} onClose={close} /> : null}
    {step?.name === "take-back" ? <ConfirmActionDialog title="Renewal not applied for" description={`Take back that a renewal of ${name} was applied for? The history keeps it.`} confirmLabel="Take back" busyLabel="Saving…" destructive={false} require={licenceKeys.renew} onClose={close}
      onConfirm={async () => finished(await applied({ ...licenceAudit, id, domainEntitiesEhsEhsRenewalAppliedRequest: { day: null, note: null, version: step.version } }), "Taken back")} /> : null}
    {step?.name === "end" ? <ReasonDialog title={`End ${name}`} description="The company no longer needs it. Nobody is warned about it any more, and its unfinished actions are cancelled." label="Reason" confirmLabel="End licence" busyLabel="Ending…" require={licenceKeys.edit} onClose={close}
      onConfirm={async (reason) => finished(await end({ ...licenceAudit, id, domainEntitiesEhsEhsReasonRequest: { reason, version: step.version } }), `${name} ended`)} /> : null}
    {step?.name === "resume" ? <ReasonDialog title={`${name} is needed again`} description="It counts again for its regulation and its warnings. Actions that were cancelled stay cancelled." label="Reason" confirmLabel="Needed again" busyLabel="Saving…" require={licenceKeys.edit} onClose={close}
      onConfirm={async (reason) => finished(await resume({ ...licenceAudit, id, domainEntitiesEhsEhsReasonRequest: { reason, version: step.version } }), `${name} is needed again`)} /> : null}
    {step?.name === "remove" ? <ConfirmActionDialog title={`Delete ${name}`} description="It has no terms or actions. This cannot be undone." confirmLabel="Delete" busyLabel="Deleting…" require={licenceKeys.remove} onClose={close}
      onConfirm={async () => { const problem = finished(await remove({ ...licenceAudit, id, version: step.version }), `${name} deleted`); if (!problem) void navigate(licencesPath); return problem; }} /> : null}
    {withdrawing ? <ReasonDialog title={`Withdraw ${withdrawing.term.documentNumber}`} description={`${daysOf(withdrawing.term)}. It stays visible, but no longer counts. This cannot be undone.`} label="Why is it wrong?" confirmLabel="Withdraw" busyLabel="Withdrawing…" require={licenceKeys.withdraw} onClose={() => setWithdrawing(null)}
      onConfirm={async (reason) => finished(await withdraw({ ...licenceAudit, id, termId: withdrawing.term.id, domainEntitiesEhsEhsReasonRequest: { reason, version: withdrawing.version } }), "Term withdrawn")} /> : null}
  </article>;
}

/** One licence or permit with every term it was granted for. */
export function LicencePage() {
  const { id = "" } = useParams();
  const query = useLicenceQuery({ ...licenceAudit, id }, { skip: !id });
  const licence = useMemo(() => { const parsed = licenceSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading the licence" groups={3} />;
  if (!licence) return <RecordProblem title="This licence is unavailable" message={query.error ? apiErrorMessage(query.error) : "The server returned a licence this app could not read."} back={{ to: licencesPath, label: "Licences and permits" }} onRetry={() => void query.refetch()} />;
  return <OneLicence licence={licence} />;
}
