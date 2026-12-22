import { useCallback, useMemo, useRef, useState } from "react";
import { useCurrentUser } from "@/shared/auth/session-provider";
import type { SelectLoader, SelectOption } from "@/shared/forms/form-wizard-types";
import { useGetApiV1CustomersQuery, useLazyGetApiV1ProductQuery } from "../api/schedule-api";
import { audit } from "../lib/schedule-access";
import type { ProductFacts } from "../lib/schedule-products";

/** Product options are labelled "code - name"; the list is searched by the code. */
const searchOf = (label: string) => label.split(" - ")[0]?.trim() || label;

const none: readonly SelectOption[] = [];

/** The products and market types a schedule's lines choose from. */
export function useScheduleOptions() {
  const departmentId = useCurrentUser()?.departmentId ?? null;
  const [load] = useLazyGetApiV1ProductQuery();
  const customers = useGetApiV1CustomersQuery({ ...audit, pageSize: 1000 });
  // The batch size of every product offered, so a line can show its quantity without another request.
  const seen = useRef(new Map<string, ProductFacts>());

  const loadProducts = useCallback<SelectLoader>(async (search, page, signal) => {
    const request = load({ ...audit, searchQuery: search, page, pageSize: 20, ...(departmentId ? { departmentId } : {}) });
    signal.addEventListener("abort", () => request.abort(), { once: true });
    const result = await request.unwrap();
    const current = result.pageIndex ?? page;
    return {
      options: (result.data ?? []).flatMap((product) => {
        if (!product.id) return [];
        seen.current.set(product.id, { fullBatchSize: product.fullBatchSize ?? null, unit: product.baseUoM?.symbol?.trim() || null });
        return [{ value: product.id, label: product.code ? `${product.code} - ${product.name ?? ""}` : product.name ?? "Unnamed product" }];
      }),
      hasNext: current < (result.pageCount ?? current), hasPrevious: current > 1,
    };
  }, [load, departmentId]);

  // Products that came from an order were never offered by the picker, so their batch size is read here.
  const [unread, setUnread] = useState<ReadonlySet<string>>(new Set());
  const loadFacts = useCallback(async (products: readonly (SelectOption | null)[]) => {
    const missing = new Map(products.flatMap((product) => product && !seen.current.has(product.value) ? [[product.value, product.label] as const] : []));
    if (missing.size === 0) return;
    await Promise.all([...missing].map(async ([id, label]) => {
      const answer = await load({ ...audit, searchQuery: searchOf(label), page: 1, pageSize: 100 });
      const product = answer.data?.data?.find((item) => item.id === id);
      if (product) seen.current.set(id, { fullBatchSize: product.fullBatchSize ?? null, unit: product.baseUoM?.symbol?.trim() || null });
    }));
    setUnread(new Set([...missing.keys()].filter((id) => !seen.current.has(id))));
  }, [load]);

  const customerRows = customers.data?.data;
  return {
    loadProducts,
    facts: useCallback((productId: string | undefined) => productId ? seen.current.get(productId) ?? null : null, []),
    loadFacts, unread,
    markets: useMemo(() => customerRows ? customerRows.flatMap((customer) => customer.id ? [{ value: customer.id, label: customer.name?.trim() || "Unnamed" }] : []) : none, [customerRows]),
    marketsUnavailable: Boolean(customers.error),
    retryMarkets: () => { void customers.refetch(); },
  };
}
export type ScheduleOptions = ReturnType<typeof useScheduleOptions>;
