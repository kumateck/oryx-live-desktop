import { useState } from "react";
import type { DomainEntitiesRoutesProcedureAtrMatchDto } from "@/shared/api/generated/products";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { useLazyGetApiV1ProductByProductIdProcedureAtrMatchesQuery, usePostApiV1ProductByProductIdProcedureAtrRequestsMutation } from "../api/product-api";
import type { ProcedureStep } from "../lib/procedure";
import { atrItems, stepsForProduct, type AtrItem } from "../lib/procedure-atr";
import { procedureAudit } from "./use-procedure";
import { useProductWorkspace } from "./use-product-workspace";

export interface CopyTarget {
  product: SelectOption;
  matches: DomainEntitiesRoutesProcedureAtrMatchDto[];
  /** Set when the product's ATRs could not be read; the copy stays blocked until they are. */
  error: string | null;
}
const noneRemoved: ReadonlySet<string> = new Set();

/** Finds each receiving product's own ATRs before a copy, and keeps what the user decides about those it does not have. */
export function useCopyAtrs() {
  const [load] = useLazyGetApiV1ProductByProductIdProcedureAtrMatchesQuery();
  const [request] = usePostApiV1ProductByProductIdProcedureAtrRequestsMutation();
  const { save: saveRequirement, context } = useProductWorkspace();
  const permission = usePermissionAction(saveRequirement("procedure"));
  const [steps, setSteps] = useState<readonly ProcedureStep[]>([]);
  const [targets, setTargets] = useState<CopyTarget[]>([]);
  const [removed, setRemoved] = useState<Record<string, ReadonlySet<string>>>({});
  const [asked, setAsked] = useState<Record<string, "sending" | "sent" | { error: string }>>({});
  const [checking, setChecking] = useState(false);

  const check = async (nextSteps: readonly ProcedureStep[], products: readonly SelectOption[]) => {
    setChecking(true);
    const sourceArdIds = [...new Set(atrItems(nextSteps).flatMap((item) => item.ardId ? [item.ardId] : []))];
    const found = await Promise.all(products.map(async (product): Promise<CopyTarget> => {
      if (sourceArdIds.length === 0) return { product, matches: [], error: null };
      const result = await load({ ...procedureAudit, productId: product.value, sourceArdIds });
      return result.error ? { product, matches: [], error: apiErrorMessage(result.error) } : { product, matches: result.data ?? [], error: null };
    }));
    setSteps(nextSteps);
    setTargets(found);
    setChecking(false);
  };

  const removedFor = (productId: string) => removed[productId] ?? noneRemoved;
  const setItemRemoved = (productId: string, key: string, remove: boolean) => setRemoved((current) => {
    const next = new Set(current[productId]);
    if (remove) next.add(key); else next.delete(key);
    return { ...current, [productId]: next };
  });
  const askedKey = (productId: string, ardId: string | null) => `${productId}:${ardId ?? ""}`;
  const ask = async (productId: string, item: AtrItem) => {
    if (!item.ardId) return;
    const key = askedKey(productId, item.ardId);
    const denied = permission.check();
    if (denied) { setAsked((current) => ({ ...current, [key]: { error: denied } })); return; }
    setAsked((current) => ({ ...current, [key]: "sending" }));
    const result = await request({ ...procedureAudit, ...context, productId, domainEntitiesRoutesRequestProcedureAtrRequest: { sourceArdIds: [item.ardId] } });
    setAsked((current) => ({ ...current, [key]: "error" in result ? { error: apiErrorMessage(result.error) } : "sent" }));
  };

  /** What to save on each product, or null while any product still has an undecided ATR. */
  const plans = targets.map((target) => ({ product: target.product, steps: target.error ? null : stepsForProduct(steps, target.matches, removedFor(target.product.value)) }));
  const ready = plans.length > 0 ? plans.flatMap((plan) => plan.steps ? [{ product: plan.product, steps: plan.steps }] : []) : [];
  return {
    steps, targets, checking, check, removedFor, setItemRemoved, ask,
    askedState: (productId: string, item: AtrItem) => asked[askedKey(productId, item.ardId)],
    recheck: () => check(steps, targets.map((target) => target.product)),
    plans: ready.length > 0 && ready.length === plans.length ? ready : null,
  };
}
export type CopyAtrs = ReturnType<typeof useCopyAtrs>;
