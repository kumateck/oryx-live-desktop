import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsHeader } from "@/modules/settings-support/ui";
import { attendanceCorrectionsApi, attendanceSettingsPermissions, attendanceSettingsSchema, type AttendanceSettings } from "@/shared/attendance/corrections-api";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";

const most = 240;
const minutes = (least: number) => z.number({ error: "Enter the minutes" }).int("Enter whole minutes").min(least, `Enter ${least} minutes or more`).max(most, `Enter up to ${most} minutes`);
const schema = z.object({ lateAfterMinutes: minutes(0), earlyBeforeMinutes: minutes(0), outsideShiftMinutes: minutes(1) });
const fields: WizardField<AttendanceSettings>[] = [
  { type: InputTypes.NUMBER, name: "lateAfterMinutes", label: "Minutes allowed after a shift starts", required: true, min: 0, max: most, step: 1, description: "Anyone who clocks in later than this is late. With 15, 16 minutes is late." },
  { type: InputTypes.NUMBER, name: "earlyBeforeMinutes", label: "Minutes allowed before a shift ends", required: true, min: 0, max: most, step: 1, description: "Anyone who clocks out sooner than this left early. With 0, any minute counts." },
  { type: InputTypes.NUMBER, name: "outsideShiftMinutes", label: "List work outside a shift from", required: true, min: 1, max: most, step: 1, description: "Minutes worked before or after the planned shift." },
];

function Editor({ settings }: { settings: AttendanceSettings }) {
  const [save, saving] = attendanceCorrectionsApi.useSaveAttendanceSettingsMutation();
  const managing = usePermissionAction(attendanceSettingsPermissions.manage);
  const form = useForm<AttendanceSettings>({ resolver: zodResolver(schema), defaultValues: settings });
  const submit = useSave<AttendanceSettings>((values) => save(values), "Attendance settings saved", () => form.reset(form.getValues()), managing.check);
  return <form noValidate onSubmit={(event) => { void form.handleSubmit(submit.submit)(event); }} className="max-w-3xl space-y-4">
    <fieldset disabled={!managing.allowed || saving.isLoading}><FormWizard form={form} fields={fields} className="md:grid-cols-2" /></fieldset>
    <p className="text-sm text-muted-foreground">An approved exit pass, absence, leave or official duty excuses lateness and leaving early. A change applies to every attendance report at once, past days included.</p>
    {submit.message ? <p role="alert" className="text-sm text-destructive">{submit.message}</p> : null}
    {managing.allowed ? <Button type="submit" disabled={!form.formState.isDirty || saving.isLoading}>{saving.isLoading ? "Saving…" : "Save attendance settings"}</Button>
      : <p className="text-sm text-muted-foreground">You can view these settings but not change them.</p>}
  </form>;
}

export function AttendanceSettingsPage() {
  const query = attendanceCorrectionsApi.useAttendanceSettingsQuery();
  const parsed = useMemo(() => query.data ? attendanceSettingsSchema.safeParse(query.data) : null, [query.data]);
  const settings = parsed?.success ? parsed.data : null;
  return <section className="page-fill">
    <SettingsHeader title="Attendance settings" description="When staff count as late, as leaving early or as working outside their shift." />
    {query.isLoading ? <FormPageSkeleton label="Loading attendance settings" sections={[3]} />
      : query.error || !settings ? <div role="alert" className="space-y-3"><p>{query.error ? apiErrorMessage(query.error) : "The server returned settings the app could not read."}</p><Button type="button" variant="outline" onClick={() => { void query.refetch(); }}>Retry</Button></div>
        : <Editor key={JSON.stringify(settings)} settings={settings} />}
  </section>;
}
