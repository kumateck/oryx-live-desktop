import { formatDate } from "@/shared/format/dates";
import { auditKeys } from "./audits";
import { licenceKeys, regulationKeys } from "./compliance";
import { inspectionKeys } from "./inspections";
import { reportKinds, type ReportKind } from "./reports";

/** The numbers are the server's. */
export const actionOpen = 0, actionInProgress = 1, actionDone = 2, actionClosed = 3, actionCancelled = 4;
export type ActionStatus = typeof actionOpen | typeof actionInProgress | typeof actionDone | typeof actionClosed | typeof actionCancelled;
export const actionStatusLabels: Record<ActionStatus, string> = { 0: "Open", 1: "In progress", 2: "Waiting to be checked", 3: "Closed", 4: "Cancelled" };
/** Somebody still has to do it. */
export const isWork = (status: ActionStatus) => status === actionOpen || status === actionInProgress;
export const isOver = (status: ActionStatus) => status === actionClosed || status === actionCancelled;

/** One key for each task, as the server checks them. */
export const findingKeys = { add: "CanCreateEhsFinding", edit: "CanEditEhsFinding", remove: "CanDeleteEhsFinding" } as const;
export const actionKeys = { viewAll: "CanViewAllEhsActions", viewTeam: "CanViewTeamEhsActions", give: "CanCreateEhsAction", edit: "CanEditEhsAction", check: "CanCloseEhsAction", cancel: "CanCancelEhsAction" } as const;
/** The list serves two tasks: everybody's actions, and those of the people below a manager. The server decides which rows come. */
export const canListActions = { kind: "some", permissions: [actionKeys.viewAll, actionKeys.viewTeam] } as const;
const recordKeys = [...Object.values(reportKinds).flatMap((info) => [info.keys.viewAll, info.keys.viewTeam]), inspectionKeys.viewAll, inspectionKeys.viewTeam, auditKeys.viewAll, auditKeys.viewTeam, regulationKeys.view, licenceKeys.view];
/** One action opens for the person who must do it, and for people who may see it or its record. The server decides which one. */
export const canOpenAction = { kind: "some", permissions: ["CanViewOwnEhsWork", actionKeys.viewAll, actionKeys.viewTeam, ...recordKeys] } as const;

export const actionsPath = "/ehs/actions", actionPath = (id: string) => `${actionsPath}/${id}` as const;
/** The same page for the person who must do it, reached from their own work. */
export const myActionPath = (id: string) => `/ehs/my-actions/${id}` as const;
export const recordPath = (kind: ReportKind, id: string) => `${reportKinds[kind].root}/${id}`;

/** Due dates are days without a time, so a time zone must not move them. */
export const dayValue = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const dayDate = (day: string) => new Date(`${day.slice(0, 10)}T00:00:00`);
export const showDay = (day: string) => formatDate(`${day.slice(0, 10)}T00:00:00`) ?? "–";
