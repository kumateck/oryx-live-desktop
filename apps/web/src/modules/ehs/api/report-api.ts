import type { ResultDescription } from "@reduxjs/toolkit/query";
import { addTags } from "@/shared/api/add-tags";
import { ehsApi } from "@/shared/api/generated/ehs";
import type { AttachedFile } from "@/shared/attachments/file-type";
import { privateFile } from "@/shared/attachments/private-file";
import { incident, observation, type ReportKind } from "../lib/reports";

/** What the activity log files the entry under. */
export const reportAudit = { module: "EHS", subModule: "Reports" };
const headers = { Module: reportAudit.module, SubModule: reportAudit.subModule };

// Every change also shows elsewhere: in the lists, the history and the reporter's own page. So they share one tag. A refused change
// refreshes too, because the usual reason is that somebody else changed the record first.
const all = [{ type: "ehs/incident" as const, id: "LIST" }];
type Tag = (typeof all)[number]["type"];
/** Both add the shared tag to the generated ones. */
export function read<T extends string, R, A, E, M>(definition: { providesTags?: ResultDescription<T | Tag, R, A, E, M> | undefined }) { definition.providesTags = addTags(definition.providesTags, all); }
export function change<T extends string, R, A, E, M>(definition: { invalidatesTags?: ResultDescription<T | Tag, R, A, E, M> | undefined }) { definition.invalidatesTags = addTags(definition.invalidatesTags, all); }
const reports = ehsApi.enhanceEndpoints({ endpoints: {
  getApiV1EhsIncidents: read, getApiV1EhsIncidentsById: read, getApiV1EhsIncidentsByIdHistory: read, getApiV1EhsObservations: read, getApiV1EhsObservationsById: read, getApiV1EhsObservationsByIdHistory: read,
  getApiV1EhsMyWorkReports: read, getApiV1EhsMyWorkReportsById: read,
  getApiV1EhsIncidentsByIdCosts: read, postApiV1EhsIncidentsRecord: change, postApiV1EhsObservationsRecord: change, postApiV1EhsIncidentsByIdCosts: change, putApiV1EhsIncidentsByIdCostsAndCostId: change, deleteApiV1EhsIncidentsByIdCostsAndCostId: change,
  postApiV1EhsIncidents: change, putApiV1EhsIncidentsById: change, putApiV1EhsIncidentsByIdOwnReport: change, putApiV1EhsIncidentsByIdStart: change,
  postApiV1EhsIncidentsByIdInvolved: change, putApiV1EhsIncidentsByIdInvolvedAndPersonId: change, deleteApiV1EhsIncidentsByIdInvolvedAndPersonId: change,
  postApiV1EhsIncidentsByIdWitnesses: change, putApiV1EhsIncidentsByIdWitnessesAndPersonId: change, deleteApiV1EhsIncidentsByIdWitnessesAndPersonId: change,
  postApiV1EhsObservations: change, putApiV1EhsObservationsById: change, putApiV1EhsObservationsByIdOwnReport: change, putApiV1EhsObservationsByIdStart: change, putApiV1EhsObservationsByIdMakeIncident: change,
  postApiV1EhsObservationsByIdPeople: change, putApiV1EhsObservationsByIdPeopleAndPersonId: change, deleteApiV1EhsObservationsByIdPeopleAndPersonId: change,
  deleteApiV1EhsFilesById: change,
} });

/** What a file belongs to; the server checks who may add to it. */
export type FileOwner = "Report" | "Inspection" | "Finding" | "Action" | "Regulation" | "Assessment" | "LicenceTerm" | "TrainingRecord";
/** An upload is multipart and a file is a download, which the generated client cannot express. */
const filesApi = reports.injectEndpoints({ endpoints: (build) => ({
  addEhsRecordFile: build.mutation<unknown, { owner: FileOwner; recordId: string; commentId?: string | undefined; questionId?: string | undefined; file: File; showsInjury: boolean }>({
    query: ({ owner, recordId, commentId, questionId, file, showsInjury }) => { const body = new FormData(); body.append("file", file, file.name); return { url: `/api/v1/ehs/files/${owner}/${encodeURIComponent(recordId)}?showsInjury=${String(showsInjury)}${commentId ? `&commentId=${encodeURIComponent(commentId)}` : ""}${questionId ? `&questionId=${encodeURIComponent(questionId)}` : ""}`, method: "POST", body, headers }; },
    invalidatesTags: all,
  }),
  /** Resolves to an object URL; the caller revokes it once used. The file is private, so there is no address to share. */
  openEhsFile: build.mutation<string, { id: string }>({
    query: ({ id }) => ({ url: `/api/v1/ehs/files/${encodeURIComponent(id)}`, headers, responseHandler: (response: Response) => response.blob() }),
    transformResponse: (blob: Blob) => URL.createObjectURL(blob),
  }),
}) });

export const {
  useGetApiV1EhsOptionsQuery: useEhsOptionsQuery, useGetApiV1EhsPeopleQuery: useEhsPeopleQuery, useGetApiV1EhsMyWorkReportsQuery: useOwnReportsQuery, useGetApiV1EhsMyWorkReportsByIdQuery: useOwnReportQuery,
  usePutApiV1EhsObservationsByIdMakeIncidentMutation: useMakeIncidentMutation, useDeleteApiV1EhsFilesByIdMutation: useRemoveFileMutation, useAddEhsRecordFileMutation: useAddFileMutation,
  useGetApiV1EhsIncidentsByIdCostsQuery: useIncidentCostsQuery, usePostApiV1EhsIncidentsByIdCostsMutation: useAddCostMutation,
  usePutApiV1EhsIncidentsByIdCostsAndCostIdMutation: useEditCostMutation, useDeleteApiV1EhsIncidentsByIdCostsAndCostIdMutation: useRemoveCostMutation,
  usePostApiV1EhsIncidentsByIdInvolvedMutation: useAddInvolvedMutation, usePutApiV1EhsIncidentsByIdInvolvedAndPersonIdMutation: useEditInvolvedMutation, useDeleteApiV1EhsIncidentsByIdInvolvedAndPersonIdMutation: useRemoveInvolvedMutation,
  usePostApiV1EhsIncidentsByIdWitnessesMutation: useAddWitnessMutation, usePutApiV1EhsIncidentsByIdWitnessesAndPersonIdMutation: useEditWitnessMutation, useDeleteApiV1EhsIncidentsByIdWitnessesAndPersonIdMutation: useRemoveWitnessMutation,
  usePostApiV1EhsObservationsByIdPeopleMutation: useAddObservationPersonMutation, usePutApiV1EhsObservationsByIdPeopleAndPersonIdMutation: useEditObservationPersonMutation, useDeleteApiV1EhsObservationsByIdPeopleAndPersonIdMutation: useRemoveObservationPersonMutation,
} = filesApi;

type ListArgs = Omit<Parameters<typeof filesApi.useGetApiV1EhsIncidentsQuery>[0], "module" | "subModule"> & object;

/** Incidents and observations have their own addresses; these hooks pick the one of the kind. */
export function useReportsQuery(kind: ReportKind, args: ListArgs) {
  const incidents = filesApi.useGetApiV1EhsIncidentsQuery({ ...reportAudit, ...args }, { skip: kind !== incident });
  const observations = filesApi.useGetApiV1EhsObservationsQuery({ ...reportAudit, ...args }, { skip: kind !== observation });
  return kind === incident ? incidents : observations;
}
export function useReportQuery(kind: ReportKind, id: string) {
  const one = filesApi.useGetApiV1EhsIncidentsByIdQuery({ ...reportAudit, id }, { skip: kind !== incident });
  const other = filesApi.useGetApiV1EhsObservationsByIdQuery({ ...reportAudit, id }, { skip: kind !== observation });
  return kind === incident ? one : other;
}
export function useReportHistoryQuery(kind: ReportKind, id: string) {
  const one = filesApi.useGetApiV1EhsIncidentsByIdHistoryQuery({ ...reportAudit, id }, { skip: kind !== incident });
  const other = filesApi.useGetApiV1EhsObservationsByIdHistoryQuery({ ...reportAudit, id }, { skip: kind !== observation });
  return kind === incident ? one : other;
}
export function useReportChanges(kind: ReportKind) {
  const [reportIncident] = filesApi.usePostApiV1EhsIncidentsMutation(), [reportObservation] = filesApi.usePostApiV1EhsObservationsMutation();
  const [correctIncident] = filesApi.usePutApiV1EhsIncidentsByIdOwnReportMutation(), [correctObservation] = filesApi.usePutApiV1EhsObservationsByIdOwnReportMutation();
  const [startIncident] = filesApi.usePutApiV1EhsIncidentsByIdStartMutation(), [startObservation] = filesApi.usePutApiV1EhsObservationsByIdStartMutation();
  const [saveIncident] = filesApi.usePutApiV1EhsIncidentsByIdMutation(), [saveObservation] = filesApi.usePutApiV1EhsObservationsByIdMutation();
  const [recordIncident] = filesApi.usePostApiV1EhsIncidentsRecordMutation(), [recordObservation] = filesApi.usePostApiV1EhsObservationsRecordMutation();
  return kind === incident ? { record: recordIncident, report: reportIncident, correct: correctIncident, start: startIncident, save: saveIncident }
    : { record: recordObservation, report: reportObservation, correct: correctObservation, start: startObservation, save: saveObservation };
}

/** A file the shared viewer can open, for the people who may see it. */
export function useEhsFile() {
  const [open] = filesApi.useOpenEhsFileMutation();
  return (file: { id: string; name: string }): AttachedFile => privateFile(file, (id) => open({ id }));
}
