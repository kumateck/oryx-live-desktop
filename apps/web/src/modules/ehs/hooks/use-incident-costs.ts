import { useMemo } from "react";
import { useAccess } from "@/shared/auth/use-access";
import { reportAudit, useIncidentCostsQuery } from "../api/report-api";
import { costKeys, incident } from "../lib/reports";
import type { Report } from "../schemas/report-schema";
import { costsSchema } from "../schemas/cost-schema";

/** What an incident cost. An observation has none. It is not even asked for without the key to see costs. */
export function useIncidentCosts({ id, kind }: Pick<Report, "id" | "kind">) {
  const allowed = useAccess().has(costKeys.view) && kind === incident;
  const query = useIncidentCostsQuery({ ...reportAudit, id }, { skip: !allowed });
  const costs = useMemo(() => { const parsed = costsSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  return { allowed, query, costs };
}
