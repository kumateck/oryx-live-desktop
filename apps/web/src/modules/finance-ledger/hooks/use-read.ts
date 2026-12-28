import { useMemo } from "react";
import type { z } from "zod";
import { apiErrorMessage } from "@/shared/errors/api-error-message";

interface Answer<TData> { currentData?: TData | undefined; error?: Parameters<typeof apiErrorMessage>[0]; refetch: () => void }

/** An answer of the server, checked. `data` is null while it loads and when it could not be read; then `problem` says why. */
export function useRead<TData, TSchema extends z.ZodType>(query: Answer<TData>, schema: TSchema, unreadable: string): { data: z.infer<TSchema> | null; problem: string | null } {
  const { currentData, error } = query;
  return useMemo(() => {
    if (error) return { data: null, problem: apiErrorMessage(error) };
    if (currentData === undefined) return { data: null, problem: null };
    const parsed = schema.safeParse(currentData);
    return parsed.success ? { data: parsed.data, problem: null } : { data: null, problem: unreadable };
  }, [currentData, error, schema, unreadable]);
}
