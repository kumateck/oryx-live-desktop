import { useMemo } from "react";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { useActionPeopleQuery } from "../api/action-api";
import { reportAudit, useEhsOptionsQuery, useEhsPeopleQuery } from "../api/report-api";
import { optionsSchema, peopleSchema, type Choice, type TypeChoice } from "../schemas/report-schema";

export const optionOf = (choice: Choice): SelectOption => ({ value: choice.id, label: choice.name });
/** What can be chosen now: the choices that are on, and those the record already has. */
export function openChoices(choices: readonly TypeChoice[], chosen: readonly Choice[] = []): SelectOption[] {
  return choices.filter((choice) => choice.active || chosen.some((item) => item.id === choice.id)).map(optionOf);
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
