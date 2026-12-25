import { useMemo, useState } from "react";
import { Ban, ClipboardCheck, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions/confirm-action-dialog";
import { ReasonDialog } from "@/shared/actions/reason-dialog";
import { useAccess } from "@/shared/auth/use-access";
import { pageMeta, useServerTable } from "@/shared/datatable";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { Tabs, useTabParam, type TabItem } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { licenceAudit, regulationAudit, useEndRegulationMutation, useLicencesQuery, useRegulationHistoryQuery, useRegulationQuery, useRemoveRegulationMutation, useResumeRegulationMutation } from "../api/compliance-api";
import { showDay } from "../lib/actions";
import { checkResultLabels, licenceKeys, licencePath, regulationKeys, regulationMet, regulationsPath, siteNames } from "../lib/compliance";
import { ofRegulation } from "../lib/records";
import { licenceLinesSchema, regulationSchema, type Regulation } from "../schemas/compliance-schema";
import { CheckDialog } from "./check-dialog";
import { RegulationStatusBadge } from "./compliance-badges";
import { LicenceDialog } from "./licence-dialog";
import { LicencesTable } from "./licences-table";
import { RecordActions } from "./record-actions";
import { RecordProblem } from "./record-problem";
import { RegulationDialog } from "./regulation-dialog";
import { ReportFiles } from "./report-files";
import { HistoryOf } from "./report-history";
import { Words } from "./words";

type TabId = "details" | "checks" | "licences" | "actions" | "files" | "history";
type Step = "edit" | "check" | "end" | "resume" | "remove";
const tabs: TabItem<TabId>[] = [{ id: "details", label: "Details" }, { id: "checks", label: "Checks" }, { id: "licences", label: "Licences" }, { id: "actions", label: "Actions" }, { id: "files", label: "Files" }, { id: "history", label: "History" }];

function Details({ regulation }: { regulation: Regulation }) {
  return <div className="grid gap-4 lg:grid-cols-2">
    <DetailGroup title="Facts">
      <DetailItem label="Types" value={regulation.types.map((type) => type.name).join(", ")} /><DetailItem label="Governing body" value={regulation.governingBody?.name} /><DetailItem label="Sites" value={siteNames(regulation.sites)} />
      <DetailItem label="Looked after by" value={regulation.responsible} /><DetailItem label="Last check" value={regulation.lastChecked ? showDay(regulation.lastChecked) : null} /><DetailItem label="Next check" value={regulation.nextCheck ? showDay(regulation.nextCheck) : null} />
      {regulation.endedAt ? <DetailItem label="Ended" value={formatDateTime(regulation.endedAt)} /> : null}
    </DetailGroup>
    <div className="space-y-4"><Words title="What it asks of the company" text={regulation.requirements} /><Words title="Notes" text={regulation.notes} /></div>
  </div>;
}

function Checks({ regulation }: { regulation: Regulation }) {
  if (!regulation.assessments.length) return <p className="text-sm text-muted-foreground">Nobody has checked this regulation yet.</p>;
  return <ol className="space-y-3">{regulation.assessments.map((check) => <li key={check.id} className="space-y-3 rounded-lg border p-3 text-sm">
    <div className="flex flex-wrap items-center gap-2"><span className="font-medium">{showDay(check.day)}</span><Badge variant={check.result === regulationMet ? "secondary" : "destructive"}>{checkResultLabels[check.result]}</Badge>
      <span className="text-muted-foreground">{["next check " + showDay(check.nextCheck), check.by ? `recorded by ${check.by}` : null, formatDateTime(check.at)].filter(Boolean).join(" · ")}</span></div>
    {check.comment ? <p className="whitespace-pre-wrap break-words">{check.comment}</p> : null}
    {check.files.length || check.mayAddFiles ? <ReportFiles owner="Assessment" recordId={check.id} askInjury={false} files={check.files} open={false} addable={check.mayAddFiles} title="Files of this check" /> : null}
  </li>)}</ol>;
}

function Licences({ regulation }: { regulation: Regulation }) {
  const navigate = useNavigate(), { has } = useAccess(), [adding, setAdding] = useState(false);
  const table = useServerTable({ pageSize: 20 });
  const query = useLicencesQuery({ ...licenceAudit, regulationId: regulation.id, page: table.page, pageSize: table.pageSize });
  const parsed = useMemo(() => query.data ? licenceLinesSchema.safeParse(query.data.data ?? []) : null, [query.data]), rows = parsed?.success ? parsed.data : [];
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned licences this app could not read." : null;
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-semibold">Licences and permits under it</h2>
      {!regulation.ended && has(licenceKeys.create) ? <Button type="button" size="sm" variant="outline" onClick={() => setAdding(true)}><Plus />New licence</Button> : null}</div>
    <LicencesTable label="Licences and permits under it" rows={rows} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(query.data, table, rows.length).totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={error} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(licencePath(row.id))} emptyTitle="No licences under it" emptyDescription="A licence can name the regulation it is needed for." />
    {adding ? <LicenceDialog under={{ value: regulation.id, label: `${regulation.reference}: ${regulation.title}` }} onClose={() => setAdding(false)} onAdded={(id) => void navigate(licencePath(id))} /> : null}
  </div>;
}

function History({ id }: { id: string }) { return <HistoryOf query={useRegulationHistoryQuery({ ...regulationAudit, id })} />; }

function OneRegulation({ regulation }: { regulation: Regulation }) {
  const { has } = useAccess(), navigate = useNavigate();
  const shown = has(licenceKeys.view) ? tabs : tabs.filter((tab) => tab.id !== "licences");
  const [tab, setTab] = useTabParam(shown, "details");
  // A step belongs to what was on the screen when its button was pressed.
  const [step, setStep] = useState<{ name: Step; version: number } | null>(null);
  const [end] = useEndRegulationMutation(), [resume] = useResumeRegulationMutation(), [remove] = useRemoveRegulationMutation();
  const go = (name: Step) => () => setStep({ name, version: regulation.version }), close = () => setStep(null), { id, reference, ended } = regulation, inForce = !ended;
  const finished = (result: { error?: unknown }, text: string) => { if (result.error) return apiErrorMessage(result.error); toast.success(text); return null; };
  const buttons = [
    ...(!regulation.used && has(regulationKeys.remove) ? [<Button key="remove" type="button" size="sm" variant="outline" onClick={go("remove")}><Trash2 />Delete</Button>] : []),
    ...(inForce && has(regulationKeys.edit) ? [<Button key="end" type="button" size="sm" variant="outline" onClick={go("end")}><Ban />End</Button>, <Button key="edit" type="button" size="sm" variant="outline" onClick={go("edit")}><Pencil />Edit</Button>] : []),
    ...(ended && has(regulationKeys.edit) ? [<Button key="resume" type="button" size="sm" variant="outline" onClick={go("resume")}><RotateCcw />Put back in force</Button>] : []),
    ...(inForce && has(regulationKeys.check) ? [<Button key="check" type="button" size="sm" onClick={go("check")}><ClipboardCheck />Record a check</Button>] : []),
  ];
  return <article className="min-w-0 space-y-4">
    <PageHeader title={regulation.title} crumbs={[{ label: "Regulations", to: regulationsPath }, { label: reference }]} actions={buttons.length ? buttons : undefined} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><span className="font-medium text-muted-foreground">{reference}</span><RegulationStatusBadge regulation={regulation} />
      {regulation.expiredLicences.length ? <p className="min-w-0 break-words text-muted-foreground">Ran out: {regulation.expiredLicences.join(", ")}</p> : null}</div>
    <Tabs label={`Parts of ${reference}`} tabs={shown} active={tab} onSelect={setTab}>
      {tab === "details" ? <Details regulation={regulation} /> : tab === "checks" ? <Checks regulation={regulation} /> : tab === "licences" ? <Licences regulation={regulation} /> : tab === "actions" ? <RecordActions record={ofRegulation(regulation)} />
        : tab === "files" ? <ReportFiles owner="Regulation" recordId={id} askInjury={false} files={regulation.files} open={inForce && has(regulationKeys.edit)} /> : <History id={id} />}
    </Tabs>
    {step?.name === "edit" ? <RegulationDialog regulation={regulation} onClose={close} /> : null}
    {step?.name === "check" ? <CheckDialog regulation={regulation} onClose={close} /> : null}
    {step?.name === "end" ? <ReasonDialog title={`End ${reference}`} description="It no longer applies to the company. Nobody is reminded of it any more, and its unfinished actions are cancelled." label="Reason" confirmLabel="End regulation" busyLabel="Ending…" require={regulationKeys.edit} onClose={close}
      onConfirm={async (reason) => finished(await end({ ...regulationAudit, id, domainEntitiesEhsEhsReasonRequest: { reason, version: step.version } }), `${reference} ended`)} /> : null}
    {step?.name === "resume" ? <ReasonDialog title={`Put ${reference} back in force`} description="It applies again. Actions that were cancelled stay cancelled." label="Reason" confirmLabel="Put back in force" busyLabel="Saving…" require={regulationKeys.edit} onClose={close}
      onConfirm={async (reason) => finished(await resume({ ...regulationAudit, id, domainEntitiesEhsEhsReasonRequest: { reason, version: step.version } }), `${reference} is in force again`)} /> : null}
    {step?.name === "remove" ? <ConfirmActionDialog title={`Delete ${reference}`} description="It has no checks, licences or actions. This cannot be undone." confirmLabel="Delete" busyLabel="Deleting…" require={regulationKeys.remove} onClose={close}
      onConfirm={async () => { const problem = finished(await remove({ ...regulationAudit, id, version: step.version }), `${reference} deleted`); if (!problem) void navigate(regulationsPath); return problem; }} /> : null}
  </article>;
}

/** One regulation with its checks, licences, actions and files. */
export function RegulationPage() {
  const { id = "" } = useParams();
  const query = useRegulationQuery({ ...regulationAudit, id }, { skip: !id });
  const regulation = useMemo(() => { const parsed = regulationSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading the regulation" groups={3} />;
  if (!regulation) return <RecordProblem title="This regulation is unavailable" message={query.error ? apiErrorMessage(query.error) : "The server returned a regulation this app could not read."} back={{ to: regulationsPath, label: "Regulations" }} onRetry={() => void query.refetch()} />;
  return <OneRegulation regulation={regulation} />;
}
