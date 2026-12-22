import { useProductWorkspace } from "./use-product-workspace";
import { useCallback, useState } from "react";
import type { SelectLoader, SelectOption } from "@/shared/forms/form-wizard-types";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { useLazyGetApiV1ProductQuery, usePostApiV1ProductByProductIdRoutesMutation } from "../api/product-api";
import { toRoutesRequest, type ProcedureStep } from "../lib/procedure";
import { procedureAudit } from "./use-procedure";

export interface CopyOutcome { product: string; error: string | null }

/** Copies a procedure onto selected products in one chosen department, and reports each result. */
export function useCopyProcedure(sourceProductId: string) {
  const [load] = useLazyGetApiV1ProductQuery();
  const [save] = usePostApiV1ProductByProductIdRoutesMutation();
  const { save: saveRequirement, context } = useProductWorkspace();
  // Copying writes the target's procedure: the server requires the key for each kind of change it makes there.
  const permission = usePermissionAction(saveRequirement("procedure"));
  const [copying, setCopying] = useState(false);
  const [outcomes, setOutcomes] = useState<CopyOutcome[] | null>(null);

  const loadProducts = useCallback((departmentId: string | null): SelectLoader => async (search, page, signal) => {
    if (!departmentId) return { options: [], hasNext: false, hasPrevious: false };
    const request = load({ ...procedureAudit, searchQuery: search, page, pageSize: 20, departmentId });
    signal.addEventListener("abort", () => request.abort(), { once: true });
    const result = await request.unwrap();
    const current = result.pageIndex ?? page;
    return {
      options: (result.data ?? []).flatMap((item) => item.id && item.id !== sourceProductId
        ? [{ value: item.id, label: item.code ? `${item.code} · ${item.name ?? "Unnamed"}` : item.name ?? "Unnamed" }] : []),
      hasNext: current < (result.pageCount ?? current), hasPrevious: current > 1,
    };
  }, [load, sourceProductId]);

  /** Saves each product's own steps, with its ATRs already linked by useCopyAtrs. The server refuses any other product's ATR. */
  const copy = async (plans: readonly { product: SelectOption; steps: readonly ProcedureStep[] }[]) => {
    setCopying(true);
    const results = await Promise.all(plans.map(async ({ product, steps }): Promise<CopyOutcome> => {
      const denied = permission.check();
      if (denied) return { product: product.label, error: denied };
      const result = await save({ ...procedureAudit, ...context, productId: product.value, body: toRoutesRequest(steps) });
      return { product: product.label, error: "error" in result ? apiErrorMessage(result.error) : null };
    }));
    setOutcomes(results);
    setCopying(false);
    return results;
  };

  return { loadProducts, copy, copying, outcomes };
}
