import { ehsApi } from "@/shared/api/generated/ehs";
import { change, read } from "./report-api";

// A regulation shows the licences under it, and both show their actions and files, so all of them share the tag of the other records.
const compliance = ehsApi.enhanceEndpoints({ endpoints: {
  getApiV1EhsRegulations: read, getApiV1EhsRegulationsById: read, getApiV1EhsRegulationsByIdHistory: read, getApiV1EhsLicences: read, getApiV1EhsLicencesById: read, getApiV1EhsLicencesByIdHistory: read, getApiV1EhsLicencesOptions: read,
  postApiV1EhsRegulations: change, putApiV1EhsRegulationsById: change, putApiV1EhsRegulationsByIdEnd: change, putApiV1EhsRegulationsByIdResume: change, postApiV1EhsRegulationsByIdAssessments: change, deleteApiV1EhsRegulationsById: change,
  postApiV1EhsLicences: change, putApiV1EhsLicencesById: change, putApiV1EhsLicencesByIdEnd: change, putApiV1EhsLicencesByIdResume: change, postApiV1EhsLicencesByIdTerms: change, putApiV1EhsLicencesByIdRenewalApplied: change,
  putApiV1EhsLicencesByIdTermsAndTermIdWithdraw: change, deleteApiV1EhsLicencesById: change,
} });

export const {
  useGetApiV1EhsRegulationsQuery: useRegulationsQuery, useGetApiV1EhsRegulationsByIdQuery: useRegulationQuery, useGetApiV1EhsRegulationsByIdHistoryQuery: useRegulationHistoryQuery, useGetApiV1EhsRegulationsOptionsQuery: useRegulationOptionsQuery,
  usePostApiV1EhsRegulationsMutation: useAddRegulationMutation, usePutApiV1EhsRegulationsByIdMutation: useEditRegulationMutation, usePutApiV1EhsRegulationsByIdEndMutation: useEndRegulationMutation,
  usePutApiV1EhsRegulationsByIdResumeMutation: useResumeRegulationMutation, usePostApiV1EhsRegulationsByIdAssessmentsMutation: useCheckRegulationMutation, useDeleteApiV1EhsRegulationsByIdMutation: useRemoveRegulationMutation,
  useGetApiV1EhsLicencesQuery: useLicencesQuery, useGetApiV1EhsLicencesByIdQuery: useLicenceQuery, useGetApiV1EhsLicencesByIdHistoryQuery: useLicenceHistoryQuery, useGetApiV1EhsLicencesOptionsQuery: useLicenceOptionsQuery,
  usePostApiV1EhsLicencesMutation: useAddLicenceMutation, usePutApiV1EhsLicencesByIdMutation: useEditLicenceMutation, usePutApiV1EhsLicencesByIdEndMutation: useEndLicenceMutation, usePutApiV1EhsLicencesByIdResumeMutation: useResumeLicenceMutation,
  usePostApiV1EhsLicencesByIdTermsMutation: useAddTermMutation, usePutApiV1EhsLicencesByIdRenewalAppliedMutation: useRenewalAppliedMutation, usePutApiV1EhsLicencesByIdTermsAndTermIdWithdrawMutation: useWithdrawTermMutation,
  useDeleteApiV1EhsLicencesByIdMutation: useRemoveLicenceMutation,
} = compliance;

/** What the activity log files the entry under. */
export const regulationAudit = { module: "EHS", subModule: "Regulations" }, licenceAudit = { module: "EHS", subModule: "Licences" };
