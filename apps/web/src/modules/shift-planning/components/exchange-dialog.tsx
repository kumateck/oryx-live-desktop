import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes as I } from "@/shared/forms/input-types";
import { formatDate } from "@/shared/format/dates";
import { useChangeReason } from "@/shared/shifts/use-change-reason";
import { useShiftCommand } from "../hooks/use-shift-command";
import { exchangeChoices } from "../lib/exchange";
import { assignmentKey, employeeName, type Assignment, type Schedule, type ShiftEmployee } from "../schemas/contracts";

const choice = z.object({ value: z.string(), label: z.string() }).nullable();
const schema = z
  .object({ colleague: choice, shift: choice })
  .refine((v) => !!v.colleague, { path: ["colleague"], message: "Choose a colleague." })
  .refine((v) => !!v.shift, { path: ["shift"], message: "Choose the shift to take in exchange." });
type Values = z.infer<typeof schema>;
const shiftLabel = (r: Assignment) => `${formatDate(r.scheduleDate) ?? r.scheduleDate.slice(0, 10)} · ${r.shiftType.shiftName ?? "Shift"} · ${r.shiftCategory.name ?? "No category"}`;

/** Exchanges the shifts of two people in one step. Neither of them needs an account. */
export function ExchangeDialog({ schedule, rows, assignment, employee, onClose }: {
  schedule: Schedule; rows: Assignment[]; assignment: Assignment; employee: ShiftEmployee; onClose: () => void;
}) {
  const command = useShiftCommand(schedule, "swap", rows, onClose);
  const change = useChangeReason(schedule);
  const [reasonError, setReasonError] = useState("");
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { colleague: null, shift: null } });
  const colleague = useWatch({ control: form.control, name: "colleague" });
  const choices = exchangeChoices(rows, assignment, employee.employeeId);
  const shifts = choices.find((c) => c.employee.employeeId === colleague?.value)?.shifts ?? [];
  const fields: WizardField<Values>[] = [
    { type: I.SELECT, name: "colleague", label: "Colleague", mode: "single", source: "sync", required: true,
      options: choices.map((c) => ({ value: c.employee.employeeId, label: `${employeeName(c.employee)} · ${c.employee.staffNumber ?? "No staff number"}` })) },
    { type: I.SELECT, name: "shift", label: "Shift to take in exchange", mode: "single", source: "sync", required: true,
      options: shifts.map((r) => ({ value: assignmentKey(r), label: shiftLabel(r) })) },
  ];
  const submit = form.handleSubmit(async (v) => {
    const missing = change.problem();
    setReasonError(missing ?? "");
    const back = shifts.find((r) => assignmentKey(r) === v.shift?.value);
    if (!back) return form.setError("shift", { message: "Choose one of this colleague's shifts." });
    if (v.colleague && !missing)
      await command.run({
        shiftScheduleId: schedule.id,
        shiftCategoryId: assignment.shiftCategory.id,
        shiftTypeId: assignment.shiftType.shiftTypeId,
        scheduleDate: assignment.scheduleDate,
        employeeId: employee.employeeId,
        newEmployeeId: v.colleague.value,
        return: { shiftCategoryId: back.shiftCategory.id, shiftTypeId: back.shiftType.shiftTypeId, scheduleDate: back.scheduleDate },
        ...change.body,
      });
  });
  return (
    <Dialog open onOpenChange={(open) => { if (!open && !command.busy) onClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Exchange shifts with {employeeName(employee)}</DialogTitle>
          <DialogDescription>
            The colleague takes {shiftLabel(assignment)}, and {employeeName(employee)} takes the shift you choose. The server checks leave, conflicts and
            working hours for both.
          </DialogDescription>
        </DialogHeader>
        <form noValidate className="flex min-h-0 flex-1 flex-col gap-4" onSubmit={submit}>
          <DialogBody>
            <fieldset disabled={command.busy || !command.allowed} className="space-y-4">
              <FormWizard form={form} fields={fields} />
              {change.field}
            </fieldset>
            {choices.length ? null : <p role="status">Nobody else has a different shift still to come on this schedule.</p>}
            {reasonError || command.error ? <p role="alert" className="text-destructive">{reasonError || command.error}</p> : null}
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={command.busy} onClick={onClose}>Cancel</Button>
            <Button disabled={command.busy || !command.allowed || !choices.length}>{command.busy ? "Exchanging and verifying…" : "Confirm exchange"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
