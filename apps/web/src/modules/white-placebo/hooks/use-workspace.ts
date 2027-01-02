import { useMemo } from "react";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useGetWhitePlaceboWorkspaceQuery } from "../api/white-placebo-api";
import type { ZodType } from "zod";
import { recipeWorkspaceSchema, workspaceSchema } from "../schemas/white-placebo";
import { audit } from "../lib/white-placebo";

export function useWorkspace() {
  return useParsedWorkspace(workspaceSchema);
}

export function useRecipeWorkspace() {
  return useParsedWorkspace(recipeWorkspaceSchema);
}

function useParsedWorkspace<T>(schema: ZodType<T>) {
  const query = useGetWhitePlaceboWorkspaceQuery(audit);
  const parsed = useMemo(() => query.currentData ? schema.safeParse(query.currentData) : null, [query.currentData, schema]);
  return { data: parsed?.success ? parsed.data : null, loading: query.isLoading,
    error: query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? `Invalid White Placebo data at ${parsed.error.issues[0]?.path.join(".") || "workspace"}.` : "",
    retry: () => { void query.refetch(); } };
}
