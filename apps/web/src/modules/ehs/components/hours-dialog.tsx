import { useState } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { monthYearValue, parseMonthYear } from "@/shared/date-pickers/date-utils";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { hoursAudit, useClockedHoursQuery, useSaveHoursMutation } from "../api/hours-api";
import { useDiscard } from "../hooks/use-discard";
import { hoursKeys, monthName, workerNames } from "../lib/hours";
import { clockedSchema, hoursFormSchema, type HoursLine, type HoursValues, type HoursYear } from "../schemas/hours-schema";

/** What attendance knows about the month. It is a help only: it does not say at which site somebody worked. */
function Clocked({ month }: { month: string | null }) {
  const chosen = parseMonthYear(month), { currentData, error } = useClockedHoursQuery(chosen ? { ...hoursAudit, ...chosen } : skipToken);
  const parsed = currentData ? clockedSchema.safeParse(currentData) : null;
  if (error) return <p className="text-sm text-muted-foreground">The attendance of this month could not be read.</p>;
  if (!chosen || !parsed?.success) return null;
  const { hours, people, daysWithMissingPunch, daysNotUploaded } = parsed.data;
  if (hours === 0) return <p className="text-sm text-muted-foreground">Attendance has no hours for {monthName(chosen.year, chosen.month)}.</p>;
  return <p className="rounded-lg border p-3 text-sm">Attendance for {monthName(chosen.year, chosen.month)}, all sites together: <strong>{hours.toLocaleString("en-GB")} hours</strong> of {people.toLocaleString("en-GB")} people.
    {daysWithMissingPunch ? ` ${daysWithMissingPunch.toLocaleString("en-GB")} working days with a missing clock-in or clock-out are not in it.` : null}{daysNotUploaded ? ` ${daysNotUploaded} days were not uploaded.` : null}</p>;
}

/** Records the hours of one month, site and group of workers, or corrects them. */
export function HoursDialog({ year, line, onClose }: { year: HoursYear; line: HoursLine | null; onClose: () => void }) {
  const permission = usePermissionAction(hoursKeys.record), [save] = useSaveHoursMutation();
  const now = new Date(), last = year.year === now.getFullYear() ? now.getMonth() + 1 : 12;
  const form = useForm<HoursValues>({ resolver: zodResolver(hoursFormSchema), defaultValues: {
    month: line ? monthYearValue(line.year, line.month) : null, site: line ? { value: line.siteId, label: line.site } : null, workers: String(line?.workers ?? 0), people: line?.people ?? null, hours: line?.hours ?? null, note: line?.note ?? "" } });
  const [month, workers] = useWatch({ control: form.control, name: ["month", "workers"] });
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty, onClose);
  const fields: WizardField<HoursValues>[] = [
    ...(line ? [] : [
      { type: InputTypes.MONTH, name: "month", label: "Month", required: true, minMonth: monthYearValue(year.year, 1), maxMonth: monthYearValue(year.year, last) },
      { type: InputTypes.SELECT, mode: "single", source: "sync", name: "site", label: "Site", required: true, options: year.sites.map((site) => ({ value: site.id, label: site.name })), placeholder: "Choose the site" },
      { type: InputTypes.RADIO, name: "workers", label: "Who", required: true, className: "md:col-span-2", options: workerNames.map((label, value) => ({ value: String(value), label })) },
    ] satisfies WizardField<HoursValues>[]),
    { type: InputTypes.NUMBER, name: "people", label: "People", required: true, min: 0, step: 1, description: "How many people worked in the month." },
    { type: InputTypes.NUMBER, name: "hours", label: "Hours worked", required: true, min: 0, step: 0.01, description: "All of them together, with overtime and without leave." },
    { type: InputTypes.TEXTAREA, name: "note", label: "Note", rows: 2, placeholder: "For example: where the number comes from", className: "md:col-span-2" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(), chosen = parseMonthYear(values.month);
    setMessage(denied ?? "");
    if (denied || !chosen || !values.site || values.people === null || values.hours === null) return;
    const siteId = values.site.value, group = values.workers === "1" ? 1 : 0;
    if (!line && year.hours.some((item) => item.month === chosen.month && item.siteId === siteId && item.workers === group)) { setMessage("These hours are already recorded. Close this and edit them in the list."); return; }
    setBusy(true);
    const result = await save({ ...hoursAudit, domainEntitiesEhsSaveEhsHoursRequest: { ...chosen, siteId, workers: group, people: values.people, hours: values.hours, note: values.note || null, version: line?.version ?? 0 } });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Hours saved");
    onClose();
  });
  return <FormDialog allowed={permission.allowed} title={line ? `Edit hours of ${line.site}, ${monthName(line.year, line.month)}` : "Record hours worked"} description={line ? workerNames[line.workers] : "Injury rates divide by these hours."} form={form} fields={fields} submitLabel="Save" busy={busy} message={message}
    footnote={<>{workers === "0" ? <Clocked month={month} /> : null}{notice}</>} onClose={close} onSubmit={(event) => { void submit(event); }} />;
}
