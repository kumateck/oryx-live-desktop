import { expect, it } from "vitest";
import { patternsSchema } from "./crew-api";
import { mondayOf, patternRuns, patternText, runDays, spreadStarts } from "./pattern";

const day = (position: number, shiftName: string | null) => ({ position, shiftName, shiftTypeId: shiftName ? shiftName.toLowerCase() : null });
it("reads a pattern as runs of days and writes the same days back", () => {
  const [pattern] = patternsSchema.parse([{ id: "p", name: "Two shifts", averageWeeklyHours: 40, days: [day(4, "Night"), day(1, "Morning"), day(2, "Morning"), day(3, null), day(5, null)] }]);
  const days = pattern?.days ?? [];
  expect(patternText(days)).toBe("2 × Morning, 1 off, 1 × Night, 1 off");
  expect(runDays(patternRuns(days))).toEqual(["morning", "morning", null, "night", null]);
});
it("spreads crews over the cycle and starts a pattern on a Monday", () => {
  expect([spreadStarts(3, 21), spreadStarts(4, 8), spreadStarts(1, 7)]).toEqual([[1, 8, 15], [1, 3, 5, 7], [1]]);
  expect(["2099-01-05T00:00:00Z", "2099-01-11T00:00:00Z", "2099-01-12T00:00:00Z"].map((value) => mondayOf(value).getDate())).toEqual([5, 5, 12]);
});
