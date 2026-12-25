import { useEffect, useMemo } from "react";
import { useSearchParams } from "react-router";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useFinanceGroupsQuery } from "../api/group-api";
import { groupSchema, type FinanceGroup } from "../lib/groups";
import { ledgerAudit } from "../lib/ledger";

export type FinanceGroupState =
  | { status: "loading" }
  | { status: "error"; message: string; retry: () => void }
  | { status: "ready"; groups: FinanceGroup[]; group: FinanceGroup | null; choose: (id: string) => void };

/** The last group opened in this window, so the sidebar links return to it. */
let lastGroup: string | null = null;

/** The groups this person belongs to, and the one the page shows. The address decides; then the last one opened. */
export function useFinanceGroup(): FinanceGroupState {
  const [params, setParams] = useSearchParams();
  const query = useFinanceGroupsQuery(ledgerAudit.groups);
  const parsed = useMemo(() => query.data ? groupSchema.array().safeParse(query.data) : null, [query.data]);
  const asked = params.get("group"); const groups = parsed?.success ? parsed.data : null;
  // A link to a group this person does not belong to must not quietly show another one.
  const group = (asked ? groups?.find((item) => item.id === asked) : groups?.find((item) => item.id === lastGroup) ?? groups?.[0]) ?? null;
  const groupId = group?.id;
  useEffect(() => { if (groupId) lastGroup = groupId; }, [groupId]);
  if (query.isLoading) return { status: "loading" };
  if (query.error || !groups) return { status: "error", message: query.error ? apiErrorMessage(query.error) : "The groups could not be read.", retry: () => void query.refetch() };
  return { status: "ready", groups, group, choose: (id) => setParams({ group: id }) };
}
