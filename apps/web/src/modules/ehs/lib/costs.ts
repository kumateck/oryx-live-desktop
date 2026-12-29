import { formatQuantityNumber } from "@/shared/units/quantity";
import type { Currency, IncidentCost } from "../schemas/cost-schema";

const twoDecimals = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const showMoney = (value: number, currency: Currency) => `${currency.symbol ?? currency.name} ${twoDecimals.format(value)}`;
/** Both were typed in, so they keep every decimal. */
export const rateTimesQuantity = (cost: Pick<IncidentCost, "rate" | "quantity">) => `${formatQuantityNumber(cost.rate, "entered")} × ${formatQuantityNumber(cost.quantity, "entered")}`;

/** The total as the server will work it out: to two decimals, half a cent upwards. It is counted in whole numbers, because 1.005 × 1 would otherwise come out too low. */
export function costTotal(rate: number, quantity: number): number {
  const whole = (value: number) => BigInt(Math.round(value * 10_000));
  return Number((whole(rate) * whole(quantity) + 500_000n) / 1_000_000n) / 100;
}
