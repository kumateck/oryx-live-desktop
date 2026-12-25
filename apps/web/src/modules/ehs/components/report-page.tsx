import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard } from "@/shared/forms/form-wizard";
import { PageHeader } from "@/shared/navigation/page-header";
import { UnsavedChangesGuard } from "@/shared/navigation/unsaved-changes";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { reportAudit, useAddFileMutation, useReportChanges } from "../api/report-api";
import { optionOf, useColleagues, useEhsOptions } from "../hooks/use-choices";
import { emptyReport, sentBasics, shortFields } from "../lib/report-fields";
import { fileKeys, incident, myReportPath, myWorkPath, observation, reportKinds, type ReportKind } from "../lib/reports";
import { shortReportSchema, type ShortReportValues } from "../schemas/report-schema";
import { RecordProblem } from "./record-problem";

/** The short page on which anybody reports an incident or an observation. */
export function ReportPage({ kind: opened }: { kind: ReportKind }) {
  // Somebody who finds out here that it was an incident keeps what they typed.
  const [kind, setKind] = useState<ReportKind>(opened);
  const info = reportKinds[kind];
  const navigate = useNavigate();
  const { has } = useAccess();
  const { options, failed, retry } = useEhsOptions();
  const { report } = useReportChanges(kind);
  const [addFile] = useAddFileMutation();
  const permission = usePermissionAction(info.keys.report);
  const schema = useMemo(() => shortReportSchema(kind), [kind]);
  const form = useForm<ShortReportValues>({ resolver: zodResolver(schema), defaultValues: emptyReport });
  const [somebodyHurt, forSomebodyElse] = useWatch({ control: form.control, name: ["somebodyHurt", "forSomebodyElse"] });
  const colleagues = useColleagues(!forSomebodyElse);
  const [message, setMessage] = useState(""), [busy, setBusy] = useState(false), [sent, setSent] = useState(false);
  const mustBeIncident = kind === observation && somebodyHurt === "yes";
  const crumbs = [{ label: "My EHS work", to: myWorkPath }, { label: `Report ${info.an}` }];

  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied) return;
    setBusy(true);
    try {
      const result = await report({ ...reportAudit, domainEntitiesEhsReportEhsRequest: { ...sentBasics(values), version: 0,
        reportedForId: values.forSomebodyElse ? values.reportedFor?.value ?? null : null, reportedForName: values.forSomebodyElse && !values.reportedFor ? values.reportedForName : null } });
      if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
      const id = String(result.data), failures: string[] = [];
      for (const file of values.files) {
        const added = await addFile({ owner: "Report", recordId: id, file, showsInjury: values.somebodyHurt === "yes" && values.filesShowInjury });
        if ("error" in added) failures.push(`${file.name}: ${apiErrorMessage(added.error)}`);
      }
      setSent(true);
      toast.success(kind === incident ? "Incident reported" : "Observation reported");
      if (failures.length) toast.error(`Your report was sent, but not every file. ${failures.join(" ")} Add them again on this page.`, { duration: 15000 });
      void navigate(myReportPath(id), { replace: true });
    } finally { setBusy(false); }
  });

  if (failed) return <RecordProblem title="The form could not be opened" message="The sites could not be read from the server." back={{ to: myWorkPath, label: "My EHS work" }} onRetry={retry} />;
  if (!options) return <FormPageSkeleton label="Loading the form" sections={[8]} />;
  return <section className="space-y-4">
    <PageHeader title={`Report ${info.an}`} crumbs={crumbs} />
    <form noValidate onSubmit={(event) => { void submit(event); }} className="max-w-3xl space-y-4">
      <fieldset disabled={busy}><FormWizard form={form} className="md:grid-cols-2" fields={shortFields({ kind, sites: options.sites.map(optionOf), colleagues, values: { somebodyHurt, forSomebodyElse }, withFiles: has(fileKeys.add) })} /></fieldset>
      {mustBeIncident ? <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg border p-3 text-sm"><p className="min-w-0 flex-1">When somebody was hurt it is an incident, not an observation. What you typed is kept.</p>
        {has(reportKinds[incident].keys.report) ? <Button type="button" size="sm" onClick={() => { setKind(incident); form.clearErrors("somebodyHurt"); }}>Report it as an incident</Button> : <p>Ask somebody who may report incidents.</p>}</div> : null}
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <div className="flex gap-2"><Button type="submit" disabled={busy || !permission.allowed || mustBeIncident}>{busy ? <><Spinner />Sending…</> : "Send report"}</Button>
        <Button type="button" variant="outline" disabled={busy} onClick={() => void navigate(myWorkPath)}>Cancel</Button></div>
    </form>
    <UnsavedChangesGuard when={form.formState.isDirty && !sent} />
  </section>;
}
