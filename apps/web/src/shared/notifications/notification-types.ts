import { eventLabels, eventValues } from "./event-catalog";
/** Type names are shared with the existing Alert Configuration editor. */
const destinations: Partial<Record<number, string>> = {
  0: "/production/activities",
  1: "/my-shifts",
  2: "/procurement/material-distribution",
  3: "/warehouse/materials/linked",
  4: "/warehouse/materials/linked",
  5: "/warehouse/materials/linked",
  6: "/warehouse/stock-requisition",
  7: "/warehouse/stock-requisition",
  8: "/production/activities",
  9: "/qa/pending-approvals?type=OvertimeRequest",
  10: "/qa/pending-approvals?type=LeaveRequest",
  11: "/qa/pending-approvals?type=StaffRequisition",
  12: "/access-management/audit-trail",
  13: "/production/activities",
  14: "/production/activities",
  15: "/warehouse/expired-materials",
  16: "/it/my-issues",
  17: "/it/my-issues",
  18: "/it/my-issues",
  19: "/it/my-issues",
  20: "/extrals/job-requests",
  22: "/hr/payroll-runs",
  23: "/plan-shift",
  24: "/shift-swaps",
  25: "/hr/training-records",
  26: "/production/step-exceptions",
  27: "/production/shift-handovers",
  28: "/hr/employment-contracts",
  29: "/hr/leavers",
  33: "/rnd/test-requests",
  34: "/rnd/production-drafts",
  35: "/rnd/projects",
  37: "/qc/product-analytical-raw-data",
  38: "/hr/employee-detail-changes",
  39: "/my-details",
  40: "/hr/staff-loans",
  41: "/my-loans",
  42: "/hr/medical-checks",
  200: "/ehs/incidents",
  201: "/ehs/observations",
  202: "/ehs",
  203: "/ehs",
  204: "/ehs",
  205: "/ehs?tab=inspections",
  206: "/ehs?tab=inspections",
  207: "/ehs?tab=inspections",
  208: "/ehs?tab=audits",
  209: "/ehs?tab=audits",
  210: "/ehs?tab=audits",
  211: "/ehs/licences",
  212: "/ehs/regulations",
};
export function notificationLabel(type: number | null): string {
  const event = eventValues.find((value) => value === type);
  return event === undefined ? "Notification" : eventLabels[event];
}
/** What decides between several places: what the alert says about its record, and what the person who reads it may open. */
export interface NotificationReader { status?: string | undefined; has: (permission: string) => boolean }
/** Training that ends goes to HR, to the EHS team when it is a safety certificate, and to the person themself. Each opens the page they may see. */
function trainingLink({ status, has }: NotificationReader): string | undefined {
  if (has("CanViewTrainingRecords")) return destinations[25];
  if (status !== "EndingCertificate") return undefined;
  return has("CanViewSafetyCertificates") ? "/ehs/certificates" : has("CanViewOwnEhsWork") ? "/ehs?tab=certificates" : undefined;
}
export const notificationLink = (type: number | null, shipmentDocumentId?: string, reader?: NotificationReader) =>
  type === 2 && shipmentDocumentId ? `/logistics/shipment-documents/${encodeURIComponent(shipmentDocumentId)}/details`
    : type === null ? undefined : type === 25 && reader ? trainingLink(reader) : destinations[type];
