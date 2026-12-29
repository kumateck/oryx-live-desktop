import type { Employee } from "../api/employee-api";
import { employeeFormValues, employeePayload } from "./employee-payload";
/** Stable editable evidence plus employment state; attachment/order metadata cannot silently replace it. */
export function employeeEvidence(employee: Employee): string | null {
  if (!employee.id || employee.type === undefined || employee.status === undefined) return null;
  const profile = employeePayload(employeeFormValues(employee), employee.type);
  // Compare unordered rows with duplicates intact. Leave the submitted order alone.
  const rows = (items: readonly object[] | null | undefined) =>
    items?.map((item) => JSON.stringify(item)).sort();
  return JSON.stringify({ id: employee.id, profile: {
    ...profile,
    children: rows(profile.children),
    siblings: rows(profile.siblings),
    educationBackground: rows(profile.educationBackground),
    employmentHistory: rows(profile.employmentHistory),
  }, status: employee.status, active: employee.activeStatus, inactive: employee.inactiveStatus, level: employee.level, start: employee.suspensionStartDate, end: employee.suspensionEndDate, exit: employee.exitDate, department: employee.department?.id, designation: employee.designation?.id, manager: employee.reportingManagerId });
}
export function preservedEmploymentState(employee: Employee) {
  return { ...(employee.status === undefined ? {} : { status: employee.status }), ...(employee.level === undefined ? {} : { level: employee.level }), ...(employee.activeStatus === undefined ? {} : { activeStatus: employee.activeStatus }), ...(employee.inactiveStatus === undefined ? {} : { inactiveStatus: employee.inactiveStatus }), ...(employee.suspensionStartDate === undefined ? {} : { suspensionStartDate: employee.suspensionStartDate }), ...(employee.suspensionEndDate === undefined ? {} : { suspensionEndDate: employee.suspensionEndDate }), ...(employee.exitDate === undefined ? {} : { exitDate: employee.exitDate }) };
}
