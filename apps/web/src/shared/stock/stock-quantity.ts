import { formatQuantityNumber, isUnlimitedWaterStock, toLargestUnit, type QuantityOrigin } from "@/shared/units/quantity";

/** For stock balances only. Requests, reservations and consumption remain measured quantities. */
export function stockQuantityText(value: number, material: { unit: string | null; unlimited?: boolean }) {
  if (material.unlimited) return "Unlimited";
  return toLargestUnit(value, material.unit, "calculated")?.text ?? "–";
}

/** Physical counts must stay in the unit shown on the input. */
export function stockInUnit(value: number, unit: string | null | undefined, origin: QuantityOrigin) {
  if (isUnlimitedWaterStock(value, unit)) return "Unlimited";
  return `${formatQuantityNumber(value, origin)} ${unit ?? ""}`.trim();
}
