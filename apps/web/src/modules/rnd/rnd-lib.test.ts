import { expect, it } from "vitest";
import { daysLate, pullState } from "./stability/pulls";
import { chosenNumber, dispositions, word } from "./lib/labels";
import { columnWidths } from "./components/tables";
import { bomChanges, bomDefs } from "./transfers/bom";

it("counts a pull from its due day and says whether its window has passed", () => {
  const now = new Date(), day = (offset: number) => { const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12); return date.toISOString(); };
  expect([daysLate({ dueDate: day(-10) }), daysLate({ dueDate: day(5) })]).toEqual([10, -5]);
  expect([pullState({ dueDate: day(-10), windowDays: 7 }), pullState({ dueDate: day(-3), windowDays: 7 }), pullState({ dueDate: day(30), windowDays: 7 }), pullState({ dueDate: day(-10), windowDays: 7, missedReason: "Chamber failed" })])
    .toEqual(["10 days late", "Due now", "Due in 30 days", "Missed: Chamber failed"]);
});

it("turns a chosen option into the server's number and never guesses", () => {
  expect(chosenNumber(dispositions, { value: "4" })).toBe(4);
  expect(() => chosenNumber(dispositions, { value: "9" })).toThrow();
  expect(() => chosenNumber(dispositions, null)).toThrow();
  expect([word(dispositions, 0), word(dispositions, 9), word(dispositions, null)]).toEqual(["Retained", "Unknown", "Not recorded"]);
});

it("says what a draft bill of materials changes", () => {
  const line = (materialId: string, baseQuantity: number) => ({ materialId, materialName: materialId, baseQuantity, unit: "mg" });
  expect(bomChanges([line("A", 5)], [line("A", 5)])).toEqual([]);
  const changes = bomChanges([line("A", 6), line("B", 1)], [line("A", 5), line("C", 2)]).join("\n");
  for (const name of ["A", "B", "C"]) expect(changes).toContain(name);
  expect(bomChanges([line("A", 5), { ...line("Carton", 1), isPackaging: true }], [line("A", 5)])).toEqual([]);
});

it("fits every table beside the side menu on a small screen", () => {
  const sum = (widths: number[]) => widths.reduce((total, width) => total + width, 0);
  expect(sum(columnWidths([170, undefined, 160, 160, 150, 130, 190], true)) + 56).toBeLessThanOrEqual(832);
  expect(columnWidths([100, undefined], false)).toEqual([100, 200]);
});

it("shows the full batch of a bill of materials in the unit a store would read", () => {
  const batch = bomDefs.find((column) => column.id === "batch");
  expect(batch?.text?.({ materialId: "m", unit: "mg", prescribedQuantity: 178_500_000 })).toBe("178.5 kg");
  expect(batch?.text?.({ materialId: "m", unit: "pc", prescribedQuantity: 3500 })).toBe("3,500 pc");
});
