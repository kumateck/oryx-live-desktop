import { useState } from "react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmActionDialog } from "@/shared/actions";
import type { PermissionRequirement } from "@/shared/auth/access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { publishedChangeKeys, useChangeReason } from "@/shared/shifts/use-change-reason";
import { rosterResultSchema, rosterUnreported } from "@/shared/shifts/roster-result";
import { shiftCommandApi } from "../api/shift-api";
import { employeeName, type Assignment, type Schedule, type ShiftEmployee } from "../schemas/contracts";
export const removeRequirement = (schedule: Schedule): PermissionRequirement => ({ kind: "all", permissions: ["CanEditShiftSchedule", ...publishedChangeKeys(schedule)] });
/** Takes one person off a shift, for the chosen day or for the rest of the schedule. */
export function RemoveDialog({
  schedule,
  assignment,
  employee,
  onClose,
}: {
  schedule: Schedule;
  assignment: Assignment;
  employee: ShiftEmployee;
  onClose: () => void;
}) {
  const [range, setRange] = useState<"day" | "rest">("day");
  const gate = usePermissionAction(removeRequirement(schedule));
  const reason = useChangeReason(schedule);
  const [change] = shiftCommandApi.useChangePlannedShiftMutation();
  const name = employeeName(employee);
  return (
    <ConfirmActionDialog
      require={removeRequirement(schedule)}
      title={`Remove ${name} from the shift?`}
      description={`${assignment.shiftType.shiftName ?? "Shift"}, ${assignment.shiftCategory.name ?? "no category"}, ${formatDate(assignment.scheduleDate) ?? assignment.scheduleDate.slice(0, 10)}. The shift is left without them until you assign someone else.`}
      confirmLabel="Remove"
      busyLabel="Removing…"
      onClose={onClose}
      onConfirm={async () => {
        const refused = gate.check() ?? reason.problem();
        if (refused) return refused;
        const response = await change({
          id: schedule.id,
          body: {
            shiftCategoryId: assignment.shiftCategory.id,
            shiftTypeId: assignment.shiftType.shiftTypeId,
            scheduleDate: assignment.scheduleDate,
            endDate: range === "rest" ? schedule.endDate : assignment.scheduleDate,
            addEmployeeIds: [],
            removeEmployeeIds: [employee.employeeId],
            ...reason.body,
          },
        });
        if ("error" in response) return apiErrorMessage(response.error);
        const result = rosterResultSchema.safeParse(response.data);
        if (!result.success || !result.data.removedShifts) return rosterUnreported;
        toast.success(`${name} removed from ${result.data.removedShifts} ${result.data.removedShifts === 1 ? "shift" : "shifts"}`);
        return null;
      }}
    >
      <label className="block space-y-1 text-sm">
        Days
        <Select value={range} onValueChange={(value) => setRange(value === "rest" ? "rest" : "day")}>
          <SelectTrigger aria-label="Days" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="day">This day only</SelectItem>
            <SelectItem value="rest">This day to the end of the schedule</SelectItem>
          </SelectContent>
        </Select>
      </label>
      {reason.field}
    </ConfirmActionDialog>
  );
}
