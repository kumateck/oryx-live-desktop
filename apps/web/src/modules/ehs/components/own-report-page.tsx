import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { useParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { FormDialog } from "@/shared/forms/form-dialog";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { reportAudit, useOwnReportQuery, useReportChanges } from "../api/report-api";
import { optionOf, useColleagues, useEhsOptions } from "../hooks/use-choices";
import { useDiscard } from "../hooks/use-discard";
import { ownValues, sentBasics, shortFields } from "../lib/report-fields";
import { cancelled, closed, incident, myWorkPath, reported, reportKinds, type ReportStatus } from "../lib/reports";
import { ownReportSchema, shortReportSchema, type OwnReport, type ShortReportValues } from "../schemas/report-schema";
import { RecordProblem } from "./record-problem";
import { ReportStatusBadge, ReportWarnings } from "./report-badges";
import { ReportFiles } from "./report-files";

function CorrectDialog({ report, onClose }: { report: OwnReport; onClose: () => void }) {
  const info = reportKinds[report.kind];
  const [version] = useState(report.version);
  const { options } = useEhsOptions();
  const { correct } = useReportChanges(report.kind);
  const permission = usePermissionAction(info.keys.report);
  const schema = useMemo(() => shortReportSchema(report.kind), [report.kind]);
  const form = useForm<ShortReportValues>({ resolver: zodResolver(schema), defaultValues: ownValues(report) });
  const [somebodyHurt, forSomebodyElse] = useWatch({ control: form.control, name: ["somebodyHurt", "forSomebodyElse"] });
  const colleagues = useColleagues(!forSomebodyElse);
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty, onClose);
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied) return;
    setBusy(true);
    const result = await correct({ ...reportAudit, id: report.id, domainEntitiesEhsReportEhsRequest: { ...sentBasics(values), version,
      reportedForId: values.forSomebodyElse ? values.reportedFor?.value ?? null : null, reportedForName: values.forSomebodyElse && !values.reportedFor ? values.reportedForName : null } });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Report corrected");
    onClose();
  });
  return <FormDialog wide allowed={permission.allowed && Boolean(options)} title="Correct your report" description="You can change it until the EHS team starts on it." form={form} submitLabel="Save correction" busy={busy} message={message} footnote={notice} onClose={close} onSubmit={(event) => { void submit(event); }}
    fields={shortFields({ kind: report.kind, sites: (options?.sites ?? []).map(optionOf), colleagues, values: { somebodyHurt, forSomebodyElse }, withFiles: false })} />;
}

const next: Record<ReportStatus, string> = {
  0: "The EHS team has received your report. You can still correct it until they start on it.", 1: "The EHS team is working on it.", 2: "The work is finished and waits for a decision to close it.", 3: "This is closed.", 4: "This was cancelled.",
};

/** One of the person's own reports: what they sent, and how far it is. */
export function OwnReportPage() {
  const { id = "" } = useParams();
  const { has } = useAccess();
  const query = useOwnReportQuery({ ...reportAudit, id }, { skip: !id });
  const report = useMemo(() => { const parsed = ownReportSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  const [correcting, setCorrecting] = useState(false);
  if (query.isLoading) return <DetailPageSkeleton label="Loading your report" groups={2} />;
  if (!report) return <RecordProblem title="Report unavailable" message={query.error ? apiErrorMessage(query.error) : "The server returned a report this app could not read."} back={{ to: myWorkPath, label: "My EHS work" }} onRetry={() => void query.refetch()} />;
  const open = report.status === reported, info = reportKinds[report.kind];
  return <article className="min-w-0 space-y-4">
    <PageHeader title={report.title} crumbs={[{ label: "My EHS work", to: myWorkPath }, { label: report.number }]}
      actions={open && has(info.keys.report) ? <Button type="button" size="sm" variant="outline" onClick={() => setCorrecting(true)}><Pencil />Correct</Button> : undefined} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><span className="font-medium text-muted-foreground">{report.number}</span><ReportStatusBadge status={report.status} />{report.status === closed || report.status === cancelled ? null : <ReportWarnings {...report} />}<p className="text-muted-foreground">{next[report.status]}</p></div>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-4"><section className="ui-card border bg-card"><h2 className="mb-2 text-sm font-semibold">Details</h2><p className="whitespace-pre-wrap break-words text-sm">{report.details}</p></section>
        <ReportFiles recordId={report.id} askInjury={report.kind === incident} files={report.files} open={open} /></div>
      <DetailGroup title="Your report">
        <DetailItem label="Kind" value={info.title.slice(0, -1)} /><DetailItem label="Happened" value={formatDateTime(report.happenedAt)} /><DetailItem label="Site" value={report.site?.name} /><DetailItem label="Exact place" value={report.exactPlace} />
        <DetailItem label="Reported" value={formatDateTime(report.reportedAt)} />{report.reportedFor ? <DetailItem label="Reported for" value={report.reportedFor} /> : null}
      </DetailGroup>
    </div>
    {correcting ? <CorrectDialog report={report} onClose={() => setCorrecting(false)} /> : null}
  </article>;
}
