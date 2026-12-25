import { useMemo } from "react";
import { z } from "zod";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { useActionPeopleQuery } from "../api/action-api";
import { auditAudit, useAuditChecklistsQuery, useAuditorsQuery } from "../api/audit-api";
import { inspectionAudit, useChecklistChoicesQuery, useInspectorsQuery } from "../api/inspection-api";
import { reportAudit, useEhsOptionsQuery, useEhsPeopleQuery } from "../api/report-api";
import { choice, optionsSchema, peopleSchema, type Choice, type TypeChoice } from "../schemas/report-schema";

export const optionOf = (item: Choice): SelectOption => ({ value: item.id, label: item.name });
/** What can be chosen now, and before it what the record has that can no longer be chosen. */
export const withKept = (options: readonly SelectOption[], kept: readonly SelectOption[]) => [...kept.filter((item) => !options.some((option) => option.value === item.value)), ...options];
/** What can be chosen now: the choices that are on, and those the record already has. */
export function openChoices(choices: readonly TypeChoice[], chosen: readonly Choice[] = []): SelectOption[] {
  return choices.filter((offered) => offered.active || chosen.some((item) => item.id === offered.id)).map(optionOf);
}

export function useEhsOptions() {
  const query = useEhsOptionsQuery(reportAudit);
  const options = useMemo(() => { const parsed = optionsSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  return { options, failed: !query.isFetching && !options, retry: () => { void query.refetch(); } };
}

const personOptions = (data: unknown): SelectOption[] => {
  const parsed = peopleSchema.safeParse(data);
  return parsed.success ? parsed.data.map((person) => ({ value: person.id, label: person.department ? `${person.name} · ${person.department}` : person.name })) : [];
};
export function useColleagues(skip = false): SelectOption[] {
  const { data } = useEhsPeopleQuery(reportAudit, { skip });
  return useMemo(() => personOptions(data), [data]);
}
/** The users who can be given an action. These are not the employees: an action needs somebody who can sign in. */
export function useResponsiblePeople(): SelectOption[] {
  const { data } = useActionPeopleQuery(reportAudit);
  return useMemo(() => personOptions(data), [data]);
}
/** The users who can be given an inspection. */
export function useInspectors(): SelectOption[] {
  const { data } = useInspectorsQuery(inspectionAudit);
  return useMemo(() => personOptions(data), [data]);
}
/** The users who can lead an audit or be in its team. */
export function useAuditors(): SelectOption[] {
  const { data } = useAuditorsQuery(auditAudit);
  return useMemo(() => personOptions(data), [data]);
}
const choiceOptions = (data: unknown): SelectOption[] => { const parsed = z.array(choice).safeParse(data); return parsed.success ? parsed.data.map(optionOf) : []; };
/** The checklists a new audit can use. */
export function useAuditChecklists(skip = false): SelectOption[] {
  const { data } = useAuditChecklistsQuery(auditAudit, { skip });
  return useMemo(() => choiceOptions(data), [data]);
}
/** The checklists a new inspection can use. */
export function useChecklistChoices(skip = false): SelectOption[] {
  const { data } = useChecklistChoicesQuery(inspectionAudit, { skip });
  return useMemo(() => choiceOptions(data), [data]);
}
