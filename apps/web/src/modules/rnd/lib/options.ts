import { useCallback, useEffect, useMemo } from "react";
import { identityApi } from "@/shared/api/generated/identity";
import { productsApi } from "@/shared/api/generated/products";
import { rndApi } from "@/shared/api/generated/rnd";
import { settingsApi } from "@/shared/api/generated/settings";
import type { SelectLoader, SelectOption } from "@/shared/forms/form-wizard-types";
import { audit } from "./api";
import { FormulaStatus, formulaStatuses, word } from "./labels";

export const labelled = (code: string | null | undefined, name: string | null | undefined): string => [code, name].filter(Boolean).join(" · ") || "Unnamed";

/** Units of measure. The server gives them through a POST, so they are asked for once per form. */
export function useUnitChoices(): readonly SelectOption[] {
  const [load, result] = settingsApi.usePostApiV1CollectionUomPaginatedMutation();
  useEffect(() => { void load({ ...audit, domainEntitiesBaseFilterUnitOfMeasure: { pageSize: 200 } }); }, [load]);
  return useMemo(() => (result.data?.data ?? []).flatMap((unit) => unit.id ? [{ value: unit.id, label: unit.symbol ? `${unit.name ?? ""} (${unit.symbol})`.trim() : unit.name ?? "Unnamed" }] : []), [result.data]);
}

export function useProductChoices(): SelectLoader {
  const [load] = productsApi.useLazyGetApiV1ProductQuery();
  return useCallback<SelectLoader>(async (search, page, signal) => {
    const request = load({ ...audit, searchQuery: search, page, pageSize: 20 });
    signal.addEventListener("abort", () => request.abort(), { once: true });
    const result = await request.unwrap();
    return { options: (result.data ?? []).flatMap((item) => item.id ? [{ value: item.id, label: labelled(item.code, item.name) }] : []), hasPrevious: page > 1, hasNext: page < (result.pageCount ?? page) };
  }, [load]);
}

/** Only the departments that make products. */
export function useProductionDepartmentChoices(): readonly SelectOption[] {
  const query = identityApi.useGetApiV1DepartmentQuery({ ...audit, page: 1, pageSize: 200, type: 0 });
  return useMemo(() => (query.data?.data ?? []).flatMap((item) => item.id ? [{ value: item.id, label: item.name ?? "Unnamed" }] : []), [query.data]);
}

/** The project's formula versions that can still be used. */
export function useFormulaChoices(projectId: string, approvedOnly = false) {
  const query = rndApi.useGetApiV1RndProjectsByRndProjectIdFormulationsQuery({ ...audit, rndProjectId: projectId, page: 1, pageSize: 100 });
  return useMemo(() => (query.data?.data ?? []).flatMap((item) => item.id && (approvedOnly ? item.status === FormulaStatus.approved : item.status !== FormulaStatus.superseded)
    ? [{ value: item.id, label: `Version ${item.version} · ${word(formulaStatuses, item.status)}` }] : []), [query.data, approvedOnly]);
}
