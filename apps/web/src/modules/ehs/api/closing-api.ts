import { ehsApi } from "@/shared/api/generated/ehs";
import { incident, type ReportKind } from "../lib/reports";
import { change, read } from "./report-api";

const closing = ehsApi.enhanceEndpoints({ endpoints: {
  getApiV1EhsOverview: read, getApiV1EhsOverviewRecords: read,
  putApiV1EhsIncidentsByIdRequestClosure: change, putApiV1EhsIncidentsByIdClose: change, putApiV1EhsIncidentsByIdReturn: change, putApiV1EhsIncidentsByIdReopen: change, putApiV1EhsIncidentsByIdCancel: change,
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
