import { expect, it } from "vitest";
import { stockInUnit, stockQuantityText } from "./stock-quantity";

it("honours the material's unlimited flag independently of the numeric balance", () => {
  expect(stockQuantityText(5000, { unit: "ml", unlimited: true })).toBe("Unlimited");
  expect(stockQuantityText(5000, { unit: "ml" })).toBe("5 L");
  expect(stockQuantityText(0, { unit: "ml", unlimited: false })).toBe("0 ml");
});

it("keeps the counting unit on physical stock and omits it on unlimited stock", () => {
  expect(stockInUnit(5000, "ml", "entered")).toBe("5,000 ml");
  expect(stockInUnit(1e24, "ml", "entered")).toBe("Unlimited");
  expect(stockInUnit(1e21, "L", "calculated")).toBe("Unlimited");
});
