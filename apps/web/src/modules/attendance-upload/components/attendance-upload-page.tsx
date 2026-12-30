import { useRef, useState } from "react";
import { Link } from "react-router";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions";
import { attendanceUploadApi } from "@/shared/attendance/upload-api";
import { AttendanceUploadOutcome } from "@/shared/attendance/upload-outcome";
import { attendanceUnreported, attendanceUploadSchema, type AttendanceUploadResult } from "@/shared/attendance/upload-result";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { PageHeader } from "@/shared/navigation/page-header";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { reportDate } from "@/shared/reports/report-data";
import { ResultSheet } from "@/shared/reports/report-sheet";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { attendanceFileSchema, type AttendanceFileValues } from "../schemas/upload-schema";
import { useAttendancePreview } from "../hooks/use-attendance-preview";
import type { AttendancePreview } from "../lib/attendance-workbook";
const require = "CanSubmitAttendanceReportUpload";
const fields: WizardField<AttendanceFileValues>[] = [{ type: InputTypes.UPLOAD, name: "file", label: "Attendance workbook", mode: "single", accept: ".xlsx", maxSizeBytes: 5 * 1024 * 1024, required: true }];
function covers({ days }: AttendancePreview): string {
  const first = days[0], last = days.at(-1);
  if (!first || !last) return "no readable dates";
  return first === last ? reportDate(first) ?? first : `${days.length} days, ${reportDate(first)} to ${reportDate(last)}`;
}
function Summary({ preview }: { preview: AttendancePreview }) {
  return <p className="text-sm">{preview.rows.toLocaleString()} rows covering {covers(preview)}. {preview.problems ? `${preview.problems.toLocaleString()} cannot be read and will be left out.` : "Every row can be read."}</p>;
}
export function AttendanceUploadPage() {
  const form = useForm<AttendanceFileValues>({ resolver: zodResolver(attendanceFileSchema), defaultValues: { file: null } });
  const file = useWatch({ control: form.control, name: "file" }); const { preview, error: unreadable, busy } = useAttendancePreview(file);
  const permission = usePermissionAction(require); const guard = useRef(false);
  const [review, setReview] = useState<File | null>(null); const [outcome, setOutcome] = useState<AttendanceUploadResult | null>(null); const [error, setError] = useState("");
  const [upload, mutation] = attendanceUploadApi.useUploadAttendanceExportMutation();
  const usable = preview !== null && preview.problems < preview.rows;
  const clear = () => { form.reset({ file: null }); setError(""); setOutcome(null); };
  const submit = form.handleSubmit((values) => {
    const denied = permission.check(); if (denied) { setError(denied); return; }
    if (!usable || busy) { setError("Wait for a readable preview before reviewing the upload."); return; }
    setError(""); setReview(values.file);
  });
  const confirm = async () => {
    if (guard.current || !review) return "The reviewed workbook is unavailable.";
    const denied = permission.check(); if (denied) return denied;
    guard.current = true;
    try {
      const result = await upload({ file: review }); if ("error" in result) return `${apiErrorMessage(result.error)} It is safe to send the same file again.`;
      const reported = attendanceUploadSchema.safeParse(result.data); if (!reported.success) return attendanceUnreported;
      setOutcome(reported.data); return null;
    } finally { guard.current = false; }
  };
  return <article className="space-y-5"><PageHeader title="Upload attendance" crumbs={[{ label: "Human resources" }, { label: "Attendance upload" }]} />
    <p className="text-sm text-muted-foreground">Use an .xlsx file with Staff ID, Time and Work State in the first row of the first sheet. Enter each Check In and Check Out on its own row with the date and time (dd/MM/yyyy HH:mm:ss).</p>
    {outcome ? <section aria-label="Upload result" className="space-y-4 rounded-lg border bg-card p-4"><AttendanceUploadOutcome result={outcome} />
      <div className="flex flex-wrap gap-3"><Button onClick={clear}>Upload another file</Button><Button asChild variant="outline"><Link to="/hr/attendance-report-summary">View attendance summary</Link></Button></div></section>
    : <form noValidate onSubmit={submit} className="space-y-4"><fieldset disabled={mutation.isLoading || !permission.allowed} className="grid gap-4 sm:grid-cols-2"><FormWizard form={form} fields={fields} /></fieldset>
      {busy ? <Skeleton className="h-40 w-full" /> : preview ? <><Summary preview={preview} /><ResultSheet sheet={preview.sheet} /></> : null}
      {unreadable ? <p role="alert" className="text-destructive">{unreadable}</p> : null}{preview && !usable ? <p role="alert" className="text-destructive">No row in this file can be read. Check that it is the attendance export.</p> : null}{error ? <p role="alert" className="text-destructive">{error}</p> : null}
      <div className="flex flex-wrap gap-3"><Button disabled={!permission.allowed || mutation.isLoading || busy || !usable}>Review attendance import</Button><Button type="button" variant="outline" disabled={mutation.isLoading} onClick={clear}>Clear selection</Button></div>
    </form>}
    {review && preview ? <ConfirmActionDialog require={require} destructive={false} title="Import this attendance workbook?" description={`${(preview.rows - preview.problems).toLocaleString()} readable rows covering ${covers(preview)}. Records already in Oryx are not repeated, and rows that cannot be saved are listed afterwards. This does not process payroll.`} confirmLabel="Import attendance" busyLabel="Importing…" onConfirm={confirm} onClose={() => setReview(null)} /> : null}
  </article>;
}
