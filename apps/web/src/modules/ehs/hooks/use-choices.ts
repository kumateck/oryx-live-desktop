import { useMemo } from "react";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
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

export function useColleagues(skip = false): SelectOption[] {
  const query = useEhsPeopleQuery(reportAudit, { skip });
  return useMemo(() => {
    const parsed = peopleSchema.safeParse(query.data);
    return parsed.success ? parsed.data.map((person) => ({ value: person.id, label: person.department ? `${person.name} · ${person.department}` : person.name })) : [];
  }, [query.data]);
}
