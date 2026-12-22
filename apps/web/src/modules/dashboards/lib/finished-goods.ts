import { z } from "zod";
import { departmentTransferSchema } from "./department-transfers";

const count = z.number().nullish().transform((value) => value ?? 0);
const text = z.string().nullish().transform((value) => value?.trim() || null);
const list = <T extends z.ZodType>(item: T) => z.array(item).nullish().transform((value) => value ?? []);

export const finishedGoodsSchema = z.object({
  transfersAwaitingReceipt: count, packsAwaitingReceipt: count, oldestAwaitingReceiptDays: count, repackagingOpen: count, packsToRepackage: count,
  packingListsToCost: count, ordersToDocument: count, ordersToCostAgain: count, ordersAwaitingApproval: count, ordersToSend: count, ordersAwaitingCustomerPo: count,
  ordersReadyToLoad: count, waybillsToDispatch: count, waybillsInTransit: count, dispatchedPacks: count, unconvertedTransfers: count, transfers: list(departmentTransferSchema),
  stock: list(z.object({ departmentId: text, departmentName: text, products: count, batches: count, onHand: count, reserved: count, available: count, shippers: count, loose: count })),
});

export const finishedGoodsPeriods = [{ value: "week", label: "This week" }, { value: "month", label: "This month" }, { value: "last", label: "Last month" }, { value: "all", label: "All" }] as const;
export type FinishedGoodsPeriod = (typeof finishedGoodsPeriods)[number]["value"];

/** The first and last day of a period as plain dates, so the server never shifts them to another day. Weeks start on Monday. */
export function periodDays(period: FinishedGoodsPeriod, now: Date = new Date()): { startDate?: string; endDate?: string } {
  if (period === "all") return {};
  const day = (date: Date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
  const [year, month, today] = [now.getFullYear(), now.getMonth(), now.getDate()];
  if (period === "last") return { startDate: day(new Date(year, month - 1, 1)), endDate: day(new Date(year, month, 0)) };
  return { startDate: day(period === "month" ? new Date(year, month, 1) : new Date(year, month, today - ((now.getDay() + 6) % 7))), endDate: day(now) };
}
