import { expect, it } from "vitest";
import { dollarsPer, materialQuantity, usdPer } from "./lib/material-units";

it("shows a material quantity in the largest unit that fits", () => {
  expect(materialQuantity(2_280_000, "mg")).toBe("2.28 kg");
  expect(materialQuantity(-2_850_000, "mg")).toBe("-2.85 kg");
  expect(materialQuantity(0.5, "kg")).toBe("500 g");
  expect(materialQuantity(1_500, "ml")).toBe("1.5 L");
  expect(materialQuantity(-11, "piece")).toBe("-11 piece");
  expect(materialQuantity(12, null)).toBe("12");
});

it("shows a unit cost in the unit it was entered in, without converting it", () => {
  expect(dollarsPer(12.5, "kg")).toBe("$ 12.50 / kg");
  expect(dollarsPer(0.0125, "g")).toBe("$ 0.0125 / g");
  expect(dollarsPer(3, "L")).toBe("$ 3.00 / L");
  expect(usdPer(0.0625, "piece")).toBe("0.0625 / piece");
  expect(usdPer(4, null)).toBe("4.00");
  expect(dollarsPer(null, "kg")).toBe("–");
});
