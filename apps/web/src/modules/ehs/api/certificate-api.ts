import { useMemo } from "react";
import type { ResultDescription } from "@reduxjs/toolkit/query";
import { addTags } from "@/shared/api/add-tags";
import { ehsApi } from "@/shared/api/generated/ehs";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { certificateOptionsSchema } from "../schemas/certificate-schema";
import { peopleSchema } from "../schemas/report-schema";
import { change, read } from "./report-api";

// The records are HR's, so HR's list and the staffing of the roster follow a change here.
const hr = [{ type: "TrainingRecords" as const, id: "all" }, { type: "Skills" as const, id: "all" }, { type: "StaffingGaps" as const, id: "all" }];
type HrTag = (typeof hr)[number]["type"];
function changeTraining<T extends string, R, A, E, M>(definition: { invalidatesTags?: ResultDescription<T | HrTag | "ehs/incident", R, A, E, M> | undefined }) { change(definition); definition.invalidatesTags = addTags(definition.invalidatesTags, hr); }
const certificates = ehsApi.enhanceEndpoints({ endpoints: {
  getApiV1EhsCertificates: read, getApiV1EhsCertificatesOptions: read, getApiV1EhsMyWorkCertificates: read,
  postApiV1EhsCertificates: changeTraining, putApiV1EhsCertificatesByIdWithdraw: changeTraining,
} });

export const {
  useGetApiV1EhsCertificatesQuery: useCertificatesQuery, useGetApiV1EhsMyWorkCertificatesQuery: useOwnCertificatesQuery,
  usePostApiV1EhsCertificatesMutation: useRecordCertificateMutation, usePutApiV1EhsCertificatesByIdWithdrawMutation: useWithdrawCertificateMutation,
} = certificates;

/** What the activity log files the entry under. */
export const certificateAudit = { module: "EHS", subModule: "Safety Certificates" };

export function useCertificateOptions() {
  const query = certificates.useGetApiV1EhsCertificatesOptionsQuery(certificateAudit);
  const options = useMemo(() => { const parsed = certificateOptionsSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  return { options, failed: !query.isFetching && !options };
}
/** Everybody a certificate can be recorded for. */
export function useCertificatePeople() {
  const query = certificates.useGetApiV1EhsCertificatesPeopleQuery(certificateAudit);
  const people = useMemo((): SelectOption[] | null => { const parsed = peopleSchema.safeParse(query.data); return parsed.success ? parsed.data.map((person) => ({ value: person.id, label: person.department ? `${person.name} · ${person.department}` : person.name })) : null; }, [query.data]);
  return { people, failed: !query.isFetching && !people };
}
