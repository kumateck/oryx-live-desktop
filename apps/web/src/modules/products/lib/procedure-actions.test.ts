import { describe, expect, it } from "vitest";
import { ardStageOptions } from "./procedure-actions";

describe("ardStageOptions", () => {
  it("always lists all three stages, greying out those without analytical raw data", () => {
    const options = ardStageOptions([{ id: "a", stage: 1, stpNumber: "QCD/STP/FP/142" }]);
    expect(options.map((option) => [option.label, option.disabled ?? false])).toEqual([
      ["Intermediate (no analytical raw data yet)", true],
      ["QCD/STP/FP/142 (Bulk)", false],
      ["Finished (no analytical raw data yet)", true],
    ]);
  });

  it("keeps every record of a stage and appends records without a stage", () => {
    const options = ardStageOptions([
      { id: "f", stage: 2, stpNumber: "F" }, { id: "x", stage: null, stpNumber: "X" },
      { id: "i1", stage: 0, stpNumber: "I1" }, { id: "i2", stage: 0, stpNumber: "I2" },
    ]);
    expect(options.map((option) => option.value)).toEqual(["i1", "i2", "no-ard-stage-1", "f", "x"]);
  });
});
