import { ehsApi } from "@/shared/api/generated/ehs";

export const { useGetApiV1EhsHoursByYearQuery: useHoursQuery, useGetApiV1EhsHoursByYearAndMonthClockedQuery: useClockedHoursQuery, usePutApiV1EhsHoursMutation: useSaveHoursMutation } = ehsApi;

/** What the activity log files the entry under. */
export const hoursAudit = { module: "EHS", subModule: "Hours worked" };
