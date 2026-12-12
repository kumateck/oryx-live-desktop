import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { colleaguesSchema, ownShiftPermissions, shiftDay, shiftHoursText, shiftsSchema, swapApi, type MyShift } from "@/shared/shifts/swap-api";

const option = z.object({ value: z.string().min(1), label: z.string() });
const schema = z.object({
  colleague: option.nullable().refine((value): boolean => Boolean(value), "Choose a colleague"),
  back: option.nullable(),
  reason: z.string().trim().min(1, "Say why you want to swap").max(1000, "Keep the reason under 1000 characters"),
});
type Values = z.infer<typeof schema>;

/** Asks a colleague to take one of the person's own shifts, or to exchange it for one of theirs. */
export function RequestSwapDialog({ shift, onClose }: { shift: MyShift; onClose: () => void }) {
  const gate = usePermissionAction(ownShiftPermissions.swap);
  const people = swapApi.useSwapColleaguesQuery(shift.id);
  const colleagues = useMemo(() => colleaguesSchema.safeParse(people.data), [people.data]);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { colleague: null, back: null, reason: "" } });
  const colleagueId = useWatch({ control: form.control, name: "colleague" })?.value;
  const theirs = swapApi.useColleagueShiftsQuery({ shiftId: shift.id, colleagueId: colleagueId ?? "" }, { skip: !colleagueId });
  const backShifts = shiftsSchema.safeParse(colleagueId ? theirs.currentData : []);
  // A shift of the colleague chosen before does not belong to the next one.
  useEffect(() => { form.setValue("back", null); }, [colleagueId, form]);
  const [request, { isLoading: busy }] = swapApi.useRequestShiftSwapMutation();
  const [message, setMessage] = useState("");
  const unavailable = people.error || (people.data !== undefined && !colleagues.success);
  const list = colleagues.success ? [...colleagues.data].sort((a, b) => Number(b.available) - Number(a.available)) : [];
  const fields: WizardField<Values>[] = [
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "colleague", label: "Colleague", required: true, options: list.map((item) => ({ value: item.employeeId, label: item.available ? item.name : `${item.name} · not free as the roster stands` })) },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "back", label: "Their shift you take in return", description: "Leave this empty if they only take yours.", disabled: !colleagueId || theirs.isFetching,
      options: backShifts.success ? backShifts.data.map((item) => ({ value: item.id, label: `${shiftDay(item.scheduleDate)} · ${item.shiftName} · ${shiftHoursText(item.startTime, item.endTime)}` })) : [] },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true, rows: 2, description: "Your colleague and supervisor see this." },
  ];
  const submit = form.handleSubmit(async (values) => {
    if (!values.colleague) return;
    const denied = gate.check();
    setMessage(denied ?? "");
    if (denied) return;
    const result = await request({ shiftAssignmentId: shift.id, colleagueId: values.colleague.value, returnAssignmentId: values.back?.value ?? null, reason: values.reason });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(`${values.colleague.label.split(" · ")[0] ?? "Your colleague"} was asked`);
    onClose();
  });
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}><DialogContent>
    <DialogHeader><DialogTitle>Ask to swap</DialogTitle>
      <DialogDescription>{shift.shiftName}, {shiftDay(shift.scheduleDate)}, {shiftHoursText(shift.startTime, shift.endTime)}. Your colleague agrees first, then your supervisor approves. You keep the shift until then.</DialogDescription></DialogHeader>
    <form noValidate className="flex min-h-0 flex-1 flex-col gap-4" onSubmit={(event) => { void submit(event); }}>
      <DialogBody className="space-y-4">
        <fieldset disabled={busy || !gate.allowed || Boolean(unavailable)}><FormWizard form={form} fields={fields} /></fieldset>
        {people.isLoading ? <p role="status" className="text-sm text-muted-foreground">Loading colleagues…</p>
          : unavailable ? <p role="alert" className="text-sm">{people.error ? apiErrorMessage(people.error) : "Your colleagues could not be read. Close and retry."}</p>
            : colleagues.success && !colleagues.data.length ? <p role="status" className="text-sm">No colleague in your department has a login to answer with. Ask your supervisor to make the swap.</p> : null}
        {theirs.error ? <p role="alert" className="text-sm">Their shifts could not be loaded. You can still ask without a return shift.</p> : null}
        {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      </DialogBody>
      <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
        <Button disabled={busy || people.isLoading || !gate.allowed || Boolean(unavailable)}>{busy ? "Asking…" : "Ask colleague"}</Button></DialogFooter>
    </form>
  </DialogContent></Dialog>;
}
