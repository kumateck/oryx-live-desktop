import { toLargestUnit, type QuantityOrigin } from "@/shared/units/quantity";
import { unitDollars } from "./landed-costs";
import { unitUsd } from "./material-schedule";

/** A material quantity in the largest unit that keeps it at 1 or more: 2,280,000 mg is 2.28 kg. */
export const materialQuantity = (quantity: number, unit: string | null, origin: QuantityOrigin = "calculated") => toLargestUnit(quantity, unit, origin)?.text ?? "–";

/**
 * A unit cost with the unit it is for. The price is never converted: the server costs a material in the unit its price was
 * entered in, so that unit is shown as it is.
 */
const per = (amount: number | null, unit: string | null, show: (amount: number) => string) =>
  amount === null ? "–" : `${show(amount)}${unit ? ` / ${unit}` : ""}`;
export const dollarsPer = (amount: number | null, unit: string | null) => per(amount, unit, unitDollars);
/** Without the dollar sign, for tables that have it in the heading. */
export const usdPer = (amount: number | null, unit: string | null) => per(amount, unit, unitUsd);
