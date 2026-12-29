import { useCallback } from "react";
import { useApiDispatch } from "@/shared/api/use-api-dispatch";
import type { SelectLoader } from "@/shared/forms/form-wizard-types";
import { departmentApi, departmentAudit } from "./departments";

export function useDepartmentOptions(audit: { module: string; subModule: string } = departmentAudit) {
  const dispatch = useApiDispatch();
  return useCallback<SelectLoader>(async (searchQuery, page, signal) => {
    signal.throwIfAborted();
    const request = dispatch(departmentApi.endpoints.getApiV1Department.initiate(
      { ...audit, searchQuery, page, pageSize: 30 }, { subscribe: false, forceRefetch: true },
    ));
    signal.addEventListener("abort", request.abort, { once: true });
    try {
      const result = await request.unwrap();
      return {
        options: (result.data ?? []).flatMap((row) => row.id && row.name ? [{ value: row.id, label: row.name }] : []),
        hasNext: page < (result.pageCount ?? page), hasPrevious: page > 1,
      };
    } finally {
      signal.removeEventListener("abort", request.abort);
    }
  }, [audit, dispatch]);
}
