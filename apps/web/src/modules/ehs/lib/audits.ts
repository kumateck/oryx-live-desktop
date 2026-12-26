/** The numbers are the server's. */
export const internalAudit = 0, customerOrSupplierAudit = 1, authorityAudit = 2;
export type AuditType = typeof internalAudit | typeof customerOrSupplierAudit | typeof authorityAudit;
export const auditTypeLabels: Record<AuditType, string> = { 0: "Internal", 1: "By a customer or supplier", 2: "By an authority" };

/** One key for each task, as the server checks them. Audits share pages with inspections, but no key. */
export const auditKeys = { viewAll: "CanViewAllEhsAudits", viewTeam: "CanViewTeamEhsAudits", create: "CanCreateEhsAudit", edit: "CanEditEhsAudit", giveBack: "CanReturnEhsAudit", cancel: "CanCancelEhsAudit",
  askToClose: "CanRequestEhsAuditClosure", close: "CanCloseEhsAudit", reopen: "CanReopenEhsAudit", print: "CanPrintEhsAudit" } as const;
/** Either everybody's audits, or those led by the people below a manager. The server decides which come. */
export const canViewAudits = { kind: "some", permissions: [auditKeys.viewAll, auditKeys.viewTeam] } as const;

export const auditsPath = "/ehs/audits", auditPath = (id: string) => `${auditsPath}/${id}` as const;
/** Where the auditors answer. */
export const auditAnswerPath = (id: string) => `${auditsPath}/${id}/answer` as const;

export interface Outsider { name: string; organisation: string | null }
/** Auditors from outside are typed one on each line: the name, then a comma and the organisation. */
export const outsidersOf = (value: string): Outsider[] => value.split("\n").map((line) => {
  const comma = line.indexOf(","), name = (comma < 0 ? line : line.slice(0, comma)).trim();
  return { name, organisation: comma < 0 ? null : line.slice(comma + 1).trim() || null };
}).filter((item) => item.name || item.organisation);
export const outsiderLines = (outsiders: readonly Outsider[]) => outsiders.map((item) => item.organisation ? `${item.name}, ${item.organisation}` : item.name).join("\n");
