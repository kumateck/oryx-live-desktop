import { useMemo } from "react";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { licenceAudit, regulationAudit, useLicenceOptionsQuery, useRegulationOptionsQuery } from "../api/compliance-api";
import { licenceOptionsSchema, regulationOptionsSchema } from "../schemas/compliance-schema";
import type { Colleague } from "../schemas/report-schema";

/** What a regulation can have, or null while it is loading. */
export function useRegulationOptions() {
  const { data } = useRegulationOptionsQuery(regulationAudit);
  return useMemo(() => { const parsed = regulationOptionsSchema.safeParse(data); return parsed.success ? parsed.data : null; }, [data]);
}
export function useLicenceOptions() {
  const { data } = useLicenceOptionsQuery(licenceAudit);
  return useMemo(() => { const parsed = licenceOptionsSchema.safeParse(data); return parsed.success ? parsed.data : null; }, [data]);
}
export const personOption = (person: Colleague): SelectOption => ({ value: person.id, label: person.department ? `${person.name} · ${person.department}` : person.name });
