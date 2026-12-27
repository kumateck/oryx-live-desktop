import { useEffect, useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { reportAudit, useReportChanges } from "../api/report-api";
import { recordingValues, sentRecording } from "../lib/recording-fields";
import { stepWithError, type FormStep } from "../lib/recording-steps";
import { reportKinds } from "../lib/reports";
import { recordingSchema, type RecordingValues } from "../schemas/recording-schema";
import type { Report } from "../schemas/report-schema";

/** The form behind What, When, Where and Why of a record that exists, and how it is saved. */
export function useRecordingDetails(report: Report, onWrong: (step: FormStep) => void) {
  const { save } = useReportChanges(report.kind);
  const permission = usePermissionAction(reportKinds[report.kind].keys.edit);
  const schema = useMemo(() => recordingSchema(report.kind), [report.kind]);
  const form = useForm<RecordingValues>({ resolver: zodResolver(schema), defaultValues: recordingValues(report) });
  const { isDirty } = form.formState;
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  // The version the form was filled from. Adding a person, finding or cost raises it, and an untouched form follows. One with changes keeps
  // its own, so that a change by somebody else since then is refused and not overwritten.
  const filled = useRef(report.version);
  useEffect(() => {
    if (isDirty || report.version <= filled.current) return;
    filled.current = report.version;
    form.reset(recordingValues(report));
  }, [form, isDirty, report]);

  /** Says whether it was saved. */
  const store = async (): Promise<boolean> => {
    let done = false;
    await form.handleSubmit(async (values) => {
      const denied = permission.check();
      setMessage(denied ?? "");
      if (denied) return;
      setBusy(true);
      const result = await save({ ...reportAudit, id: report.id, domainEntitiesEhsSaveEhsReportRequest: { ...sentRecording(report.kind, values), version: filled.current } });
      setBusy(false);
      if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
      filled.current += 1;
      form.reset(values);
      toast.success("Details saved");
      done = true;
    }, (errors) => { const wrong = stepWithError(errors); if (wrong) onWrong(wrong); })();
    return done;
  };
  const discard = () => { setMessage(""); filled.current = report.version; form.reset(recordingValues(report)); };
  return { form, isDirty, busy, message, allowed: permission.allowed, store, discard };
}
