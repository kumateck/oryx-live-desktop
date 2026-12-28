import type { DomainEntitiesNotificationsNotificationType } from "@/shared/api/generated/settings";
export const approvalRoutedEvent = 36;
export const eventValues = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, approvalRoutedEvent, 37, 38, 39, 40, 41, 42, 43, 200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212] as const;
export type EventType = DomainEntitiesNotificationsNotificationType | 38 | 39 | 40 | 41 | 42 | 43;
export const eventLabels: Record<EventType, string> = {
  0: "Production stage changed", 1: "Shift assigned", 2: "Shipment arrived", 3: "Material above maximum stock",
  4: "Material below minimum stock", 5: "Material reached reorder level", 6: "Stock requisition created",
  7: "Partial requisition created", 8: "Partial production request", 9: "Overtime request", 10: "Leave request",
  11: "Staff request", 12: "Audit log event", 13: "BMR/BPR requested", 14: "BMR/BPR approved", 15: "Expired material",
  16: "IT ticket created", 17: "IT ticket assigned", 18: "IT ticket status changed", 19: "IT ticket comment added", 20: "Job request assigned", 21: "Certificate change requested", 22: "Payroll approval is late",
  23: "Shift roster needs attention", 24: "Shift swap needs a decision",
  25: "Training is running out", 26: "Batch step exception", 27: "Shift handed over", 28: "Contract or probation is ending", 29: "Someone is leaving", 30: "Document rejected", 31: "Record waiting for review", 32: "Record returned for correction",
  33: "R&D test waits for QC", 34: "Draft from R&D", 35: "R&D work",
  [approvalRoutedEvent]: "Approval assigned", 37: "Product ATR needed",
  38: "Employee asked to change their details", 39: "Your details request was decided",
  40: "Staff loan waits for a decision or payment", 41: "Your loan request was decided", 42: "Medical checks are due", 43: "Your medical check is due",
  200: "Incident reported", 201: "Observation reported", 202: "EHS action given to you", 203: "EHS action returned", 204: "EHS action is due",
  205: "Inspection given to you", 206: "Inspection returned", 207: "Inspection is due",
  208: "EHS audit given to you", 209: "EHS audit returned", 210: "EHS audit is due",
  211: "Licence ends or ended", 212: "Regulation is due for a check",
};
