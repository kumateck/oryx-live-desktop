import { expect, it } from "vitest";
import type { ScheduleLineValues } from "../schemas/schedule-schema";
import { combineDemands, orderScheduleLines, type PlannableDemand } from "./order-lines";
import { mergeOrderLines } from "./schedule-line-merge";

const customer = { value: "c1", label: "Tobinco" };
const demand = (order: string, productId: string, packs: number, change: Partial<PlannableDemand> = {}): PlannableDemand => ({ orderCode: order, customerOrderCode: order, customer,
  productId, productName: productId, packingId: `${productId}-style`, packingName: "Style", packs, ordered: packs, ...change });
const half = (packs: number) => ({ kind: "planned" as const, full: 0, half: true, expectedPacks: packs });
const show = (lines: readonly ScheduleLineValues[]) => lines.map((line) => [line.product?.value, line.sizeType.label, line.count, line.packsNeeded]);

it("adds up orders for the same product, packing style and customer before the batches are worked out", () => {
  const demands = combineDemands([demand("CPO-4", "amox", 300), demand("CPO-4", "amurox", 700), demand("CPO-2", "amox", 300), demand("CPO-2", "amurox", 700)], []);
  expect(demands.map((item) => [item.productId, item.packs, item.customerOrderCode])).toEqual([["amox", 600, "CPO-4, CPO-2"], ["amurox", 1400, "CPO-4, CPO-2"]]);
  expect(show(mergeOrderLines([], orderScheduleLines(demands, [half(10_416), half(5000)]).lines))).toEqual([["amox", "Half", 1, 600], ["amurox", "Half", 1, 1400]]);
});

it("keeps another customer or packing style on its own line", () => {
  const other = { value: "c2", label: "Hospital" };
  expect(combineDemands([demand("A", "amox", 300), demand("B", "amox", 300, { customer: other }), demand("C", "amox", 300, { packingId: "k9" }), demand("D", "amox", 50, { customer: null })], [])).toHaveLength(4);
});

it("joins an order added later to the line already there, and leaves lines counted by hand", () => {
  const first = orderScheduleLines(combineDemands([demand("A", "amox", 300)], []), [half(10_416)]).lines;
  const byHand: ScheduleLineValues = { product: { value: "amurox", label: "" }, packing: { value: "amurox-style", label: "" }, market: customer, sizeType: { value: "1", label: "Half" }, count: 2, packsNeeded: null };
  const current = [...first, byHand];
  const later = combineDemands([demand("B", "amox", 300), demand("B", "amurox", 700)], current);
  expect(later.map((item) => item.packs)).toEqual([600, 700]);
  expect(show(mergeOrderLines(current, orderScheduleLines(later, [{ kind: "planned", full: 1, half: true, expectedPacks: 1 }, half(5000)]).lines)))
    .toEqual([["amurox", "Half", 2, null], ["amox", "Full", 1, 600], ["amox", "Half", 1, null], ["amurox", "Half", 1, 700]]);
});
