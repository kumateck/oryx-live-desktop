import { z } from "zod";
import { shipperSplit } from "@/shared/packing/packs";

export const approvedProductsPath = "/warehouse/approved-products";
export const approvedProductPath = (id: string) => `${approvedProductsPath}/${id}`;
export const viewPermission = "CanViewApprovedProducts";
export const audit = { module: "Warehouse", subModule: "Approved Products" } as const;

const text = z.string().nullish().transform((value) => value?.trim() || null);
const amount = z.number().nullish().transform((value) => typeof value === "number" && Number.isFinite(value) ? value : 0);
const stock = z.object({ transferNoteId: z.string(), productPackingId: text, packingStyle: text, baseUnit: text, quantityPerPack: amount, packsPerShipper: z.number().nullish(),
  sent: amount, received: amount, physical: amount, reserved: amount, available: amount });
const product = z.object({ product: z.object({ id: z.string().nullish(), code: text, name: text, division: z.number().nullish(), department: z.object({ id: z.string().nullish() }).nullish() }).nullish(), stocks: z.array(stock).default([]) });

/** A stock quantity in packs, or null when the packing style does not say how many units fill a pack. */
export interface PackTotal { packs: number | null; perShipper: number | null }
export const quantities = ["sent", "received", "physical", "reserved", "available"] as const;
export type Quantity = (typeof quantities)[number];

/**
 * One row per product and packing style: a product packed two ways is two rows, so packs of different sizes are
 * never added together. Each quantity is the sum of that style's transfers, in packs.
 */
export const approvedRowsSchema = z.array(product).nullish().transform((value) => (value ?? []).flatMap((entry) => {
  const id = entry.product?.id;
  if (!id) return [];
  const groups = new Map<string, { packing: string | null; perShipper: number | null; unitsPerPack: number; totals: Record<Quantity, number> }>();
  for (const item of entry.stocks) {
    const key = `${item.productPackingId}/${item.quantityPerPack}/${item.packsPerShipper ?? ""}`;
    const group = groups.get(key) ?? { packing: item.packingStyle, perShipper: item.packsPerShipper ?? null, unitsPerPack: item.quantityPerPack, totals: { sent: 0, received: 0, physical: 0, reserved: 0, available: 0 } };
    for (const part of quantities) group.totals[part] += item[part];
    groups.set(key, group);
  }
  return [...groups].map(([key, group]) => {
    const packs = (units: number) => group.unitsPerPack > 0 ? Math.round((units / group.unitsPerPack) * 10_000) / 10_000 : null;
    const totals = Object.fromEntries(quantities.map((part) => [part, { packs: packs(group.totals[part]), perShipper: group.perShipper }])) as Record<Quantity, PackTotal>;
    return { key: `${id}/${key}`, id, code: entry.product?.code ?? null, name: entry.product?.name ?? "Unnamed product", division: entry.product?.division ?? null, departmentId: entry.product?.department?.id ?? null, packing: group.packing, perShipper: group.perShipper, ...totals };
  });
}));
export type ApprovedProduct = z.infer<typeof approvedRowsSchema>[number];

/** Whole shippers and loose packs in a pack count. */
export const shippersOf = (total: PackTotal) => total.packs === null ? null : shipperSplit(Math.floor(total.packs), total.perShipper);
