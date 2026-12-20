import { useCallback, useState } from "react";
import { productsApi } from "@/shared/api/generated/products";
import type { SelectLoader, SelectOption } from "@/shared/forms/form-wizard-types";
import { audit } from "../lib/quotations";

export interface PackingOption extends SelectOption { perShipper: number }

const { useLazyGetApiV1ProductQuery, useLazyGetApiV1ProductByProductIdPackingQuery } = productsApi;

/** Products to choose from, searched on the server, and each product's packing styles with their packs per shipper. */
export function useProductChoices() {
  const [loadProducts] = useLazyGetApiV1ProductQuery();
  const [loadPacking] = useLazyGetApiV1ProductByProductIdPackingQuery();
  const [packings, setPackings] = useState<Record<string, PackingOption[]>>({});
  const products = useCallback<SelectLoader>(async (search, page) => {
    const result = await loadProducts({ ...audit, searchQuery: search, page, pageSize: 20 });
    const data = result.data;
    return { options: (data?.data ?? []).flatMap((product) => product.id ? [{ value: product.id, label: [product.name, product.code].filter(Boolean).join(" · ") || "Unnamed product" }] : []),
      hasNext: (data?.pageIndex ?? 1) < (data?.pageCount ?? 1), hasPrevious: (data?.pageIndex ?? 1) > 1 };
  }, [loadProducts]);
  const ensurePacking = useCallback(async (productId: string): Promise<PackingOption[]> => {
    if (!productId) return [];
    const result = await loadPacking({ ...audit, productId }, true);
    const options = (result.data ?? []).flatMap((item) => item.id ? [{ value: item.id, label: item.name?.trim() || "Unnamed packing style", perShipper: item.packPerShipper ?? 0 }] : []);
    setPackings((current) => ({ ...current, [productId]: options }));
    return options;
  }, [loadPacking]);
  const packingsOf = useCallback((productId: string | undefined) => productId ? packings[productId] ?? [] : [], [packings]);
  return { products, ensurePacking, packingsOf };
}
export type ProductChoices = ReturnType<typeof useProductChoices>;
