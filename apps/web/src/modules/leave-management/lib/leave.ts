import type { DomainEntitiesLeaveRequestsLeaveRequestDtoRead as Leave } from "@/shared/api/generated/hr";
export type {
  DomainEntitiesLeaveRequestsLeaveRequestDtoRead as Leave,
  DomainEntitiesLeaveRequestsRequestCategory as Category,
  DomainEntitiesLeaveRequestsLeaveStatus as Status,
} from "@/shared/api/generated/hr";
export enum LeaveStatus {
  Pending,
  Approved,
  Rejected,
  Expired,
  Recalled,
  Reapplied,
  Cancelled,
}
export enum LeaveCategory {
  Leave,
  Absence,
  ExitPass,
  OfficialDuty,
}
export const leavePermissions = {
  view: "CanViewLeaveRequests",
  create: "CanCreateLeaveRequest",
  edit: "CanEditLeaveRequest",
  recall: "CanRecallLeave",
  cancel: "CanCancelLeave",
} as const;
export const leaveAudit = { module: "HR Management", subModule: "Leave Management" };
export const leaveRoot = "/hr/leave-management";
export { leaveCategoryLabels as categories, leaveStatusLabels as statuses } from "@/shared/leave/labels";
export const options = (labels: readonly string[]) => labels.map((label, value) => ({ label, value: String(value) }));
export const day = (date: Date): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const todayUtc = (): string => new Date().toISOString().slice(0, 10);
export const label = (labels: readonly string[], value: number | undefined): string =>
  value === undefined ? "Not recorded" : (labels[value] ?? "Unrecognized status");
export const employeeName = (leave: Leave): string => [leave.employee?.firstName, leave.employee?.lastName].filter(Boolean).join(" ") || "Not recorded";
export const detailPath = (id: string): string => `${leaveRoot}/${encodeURIComponent(id)}/details`;
export function weekdays(start: Date, end: Date): number {
  const from = Date.parse(`${day(start)}T00:00:00Z`);
  const to = Date.parse(`${day(end)}T00:00:00Z`);
  const days = Math.round((to - from) / 86400000) + 1;
  if (days <= 0) return 0;
  let count = Math.floor(days / 7) * 5;
  for (let index = 0; index < days % 7; index++) {
    const weekday = new Date(from + index * 86400000).getUTCDay();
    if (weekday !== 0 && weekday !== 6) count++;
  }
  return count;
}
export function leaveEvidence(leave: Leave): string | null {
  if (!leave.id || !leave.employeeId || leave.leaveStatus === undefined || leave.requestCategory === undefined || !leave.startDate || !leave.endDate)
    return null;
  return JSON.stringify([
    leave.id,
    leave.employeeId,
    leave.leaveStatus,
    leave.requestCategory,
    leave.startDate,
    leave.endDate,
    leave.leaveTypeId,
    leave.contactPerson,
    leave.contactPersonNumber,
    leave.destination,
    leave.justification,
    leave.recallDate,
    leave.paidDays,
    leave.unpaidDays,
    leave.employee?.designation?.id,
    leave.employee?.department?.id,
    leave.employee?.type,
    leave.employee?.status,
    leave.attachments?.map((file) => [file.id, file.name, file.link]),
  ]);
}
export function mayEdit(leave: Leave): boolean {
  return [LeaveStatus.Pending, LeaveStatus.Rejected, LeaveStatus.Reapplied].some((status) => status === leave.leaveStatus);
}
export const isWaiting = (leave: Leave): boolean => leave.leaveStatus === LeaveStatus.Pending || leave.leaveStatus === LeaveStatus.Reapplied;
/** A request nobody has finished deciding can be cancelled whatever its dates; approved leave only before it starts. */
export function mayCancel(leave: Leave, today = todayUtc()): boolean {
  if (isWaiting(leave)) return true;
  return leave.leaveStatus === LeaveStatus.Approved && Boolean(leave.startDate && leave.startDate.slice(0, 10) > today);
}
export function mayRecall(leave: Leave, today = todayUtc()): boolean {
  return (
    leave.leaveStatus === LeaveStatus.Approved &&
    (leave.requestCategory === LeaveCategory.Leave || leave.requestCategory === LeaveCategory.OfficialDuty) &&
    Boolean(leave.startDate && leave.endDate && leave.startDate.slice(0, 10) <= today && leave.endDate.slice(0, 10) >= today)
  );
}
