import { ehsApi } from "@/shared/api/generated/ehs";
import { incident, type ReportKind } from "../lib/reports";
import { change, read } from "./report-api";

const closing = ehsApi.enhanceEndpoints({ endpoints: {
  getApiV1EhsOverview: read, getApiV1EhsOverviewRecords: read,
  putApiV1EhsIncidentsByIdRequestClosure: change, putApiV1EhsIncidentsByIdClose: change, putApiV1EhsIncidentsByIdReturn: change, putApiV1EhsIncidentsByIdReopen: change, putApiV1EhsIncidentsByIdCancel: change,
  putApiV1EhsInspectionsByIdRequestClosure: change, putApiV1EhsInspectionsByIdClose: change, putApiV1EhsInspectionsByIdReturnClosure: change, putApiV1EhsInspectionsByIdReopen: change, putApiV1EhsInspectionsByIdCancel: change,
  putApiV1EhsAuditsByIdRequestClosure: change, putApiV1EhsAuditsByIdClose: change, putApiV1EhsAuditsByIdReturnClosure: change, putApiV1EhsAuditsByIdReopen: change, putApiV1EhsAuditsByIdCancel: change,
  putApiV1EhsObservationsByIdRequestClosure: change, putApiV1EhsObservationsByIdClose: change, putApiV1EhsObservationsByIdReturn: change, putApiV1EhsObservationsByIdReopen: change, putApiV1EhsObservationsByIdCancel: change,
} });

export const { useGetApiV1EhsOverviewQuery: useOverviewQuery, useGetApiV1EhsOverviewRecordsQuery: useOverviewRecordsQuery } = closing;

/** The steps that end a record or open it again, at the addresses of its kind. */
export function useClosingSteps(kind: ReportKind) {
  const [askIncident] = closing.usePutApiV1EhsIncidentsByIdRequestClosureMutation(), [askObservation] = closing.usePutApiV1EhsObservationsByIdRequestClosureMutation();
  const [closeIncident] = closing.usePutApiV1EhsIncidentsByIdCloseMutation(), [closeObservation] = closing.usePutApiV1EhsObservationsByIdCloseMutation();
  const [returnIncident] = closing.usePutApiV1EhsIncidentsByIdReturnMutation(), [returnObservation] = closing.usePutApiV1EhsObservationsByIdReturnMutation();
  const [reopenIncident] = closing.usePutApiV1EhsIncidentsByIdReopenMutation(), [reopenObservation] = closing.usePutApiV1EhsObservationsByIdReopenMutation();
  const [cancelIncident] = closing.usePutApiV1EhsIncidentsByIdCancelMutation(), [cancelObservation] = closing.usePutApiV1EhsObservationsByIdCancelMutation();
  return kind === incident ? { ask: askIncident, close: closeIncident, giveBack: returnIncident, reopen: reopenIncident, cancel: cancelIncident }
    : { ask: askObservation, close: closeObservation, giveBack: returnObservation, reopen: reopenObservation, cancel: cancelObservation };
}

/** The same steps for an inspection. Its "return" goes to the inspector, so returning the closing has an address of its own. */
export function useInspectionClosingSteps() {
  const [ask] = closing.usePutApiV1EhsInspectionsByIdRequestClosureMutation(), [close] = closing.usePutApiV1EhsInspectionsByIdCloseMutation(), [giveBack] = closing.usePutApiV1EhsInspectionsByIdReturnClosureMutation();
  const [reopen] = closing.usePutApiV1EhsInspectionsByIdReopenMutation(), [cancel] = closing.usePutApiV1EhsInspectionsByIdCancelMutation();
  return { ask, close, giveBack, reopen, cancel };
}
/** And for an audit. */
export function useAuditClosingSteps() {
  const [ask] = closing.usePutApiV1EhsAuditsByIdRequestClosureMutation(), [close] = closing.usePutApiV1EhsAuditsByIdCloseMutation(), [giveBack] = closing.usePutApiV1EhsAuditsByIdReturnClosureMutation();
  const [reopen] = closing.usePutApiV1EhsAuditsByIdReopenMutation(), [cancel] = closing.usePutApiV1EhsAuditsByIdCancelMutation();
  return { ask, close, giveBack, reopen, cancel };
}
