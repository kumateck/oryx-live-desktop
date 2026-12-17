// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { QuestionType } from "@/shared/ard-view/legacy";
import type { FormResponseDto, FormSectionDto } from "@/shared/ard-view/dto";
import { renderSpecificationResult } from "@/shared/ard-view/templates/render";
import { buildCoaCompliancePayload } from "./coa-compliance";
import { coaOutputs, shiftDecimal } from "./coa-output-choice";

afterEach(cleanup);

// The capsule in the reported COA: 20 capsules, content weighed in g, specification written in mg.
const results = JSON.stringify([
  { key: "contentWeight", value: "12.3687", unit: null }, { key: "averageContentWeight", value: "0.6184", unit: null },
  { key: "averageCapsuleWeight", value: "0.7142", unit: null }, { key: "plusDeviation", value: "2.2329", unit: "%" },
  { key: "minusDeviation", value: "-0.9317", unit: "%" },
]);
const section = { id: "uniformity", description: "591.38mg – 653.63mg", fields: [{ id: "field-1" }] } as FormSectionDto;
const answer = (choice: FormResponseDto["coaOutputChoice"] | null) => ({
  id: "answer-1", responseId: "response-1", value: "{}", formField: { id: "field-1", question: { type: QuestionType.Formula } },
  formulaGoverned: true, formulaResultFinalized: true, formulaDisplayResultsJson: results, ...(choice ? { coaOutputChoice: choice } : {}),
}) as FormResponseDto;
const inMilligrams = { reportedOutputKeys: ["averageContentWeight", "plusDeviation", "minusDeviation"], comparedOutputKey: "averageContentWeight", comparedUnit: 1 as const };

describe("shiftDecimal", () => {
  it.each([["0.6184", 3, "618.4"], ["12.3687", -3, "0.0123687"], ["618", -3, "0.618"], ["-0.5", 3, "-500"], ["0", 3, "0"], ["1,234.5", 3, "1234500"], ["n/a", 3, null]] as const)(
    "%s moved %i places is %s", (value, places, expected) => expect(shiftDecimal(value, places)).toBe(expected));
});

describe("the specification's COA output choice", () => {
  it("compares only the chosen output, converted to the specification's unit", () => {
    expect(buildCoaCompliancePayload([section], [answer(inMilligrams)])[0]).toMatchObject({ complies: true, requiresReview: false });
    // Without a choice every output is checked against the mg range, so the grams fail.
    expect(buildCoaCompliancePayload([section], [answer(null)])[0]).toMatchObject({ complies: false });
  });

  it("fails a chosen output outside the specification", () => {
    const low = { ...answer(inMilligrams), formulaDisplayResultsJson: results.replace('"0.6184"', '"0.5801"') } as FormResponseDto;
    expect(buildCoaCompliancePayload([section], [low])[0]).toMatchObject({ complies: false, requiresReview: false });
  });

  it("needs review when the compared output cannot be converted", () => {
    const odd = { ...answer(inMilligrams), formulaDisplayResultsJson: results.replace('"0.6184"', '"about 0.6"') } as FormResponseDto;
    expect(coaOutputs(odd)?.unconverted).toBe(true);
    expect(buildCoaCompliancePayload([section], [odd])[0]).toMatchObject({ requiresReview: true });
  });

  it("needs review when the worksheet's formula predates the compared output", () => {
    const pinned = { ...answer(inMilligrams), formulaDisplayResultsJson: JSON.stringify(JSON.parse(results).filter((result: { key: string }) => result.key !== "averageContentWeight")) } as FormResponseDto;
    expect(coaOutputs(pinned)?.missing).toBe(true);
    expect(buildCoaCompliancePayload([section], [pinned])[0]).toMatchObject({ complies: false, requiresReview: true });
    render(renderSpecificationResult(pinned, { id: "field-1" }, { certificate: true }));
    expect(screen.getByRole("alert").textContent).toMatch(/no output the specification compares/);
  });

  it("prints only the chosen outputs, with the compared one in mg", () => {
    render(renderSpecificationResult(answer(inMilligrams), { id: "field-1" }, { certificate: true }));
    expect(screen.getByText("618.4 mg")).toBeTruthy();
    expect(screen.getByText("2.2329 %")).toBeTruthy();
    expect(screen.queryByText(/0\.7142/)).toBeNull();
    expect(screen.queryByText(/12\.3687/)).toBeNull();
  });

  it("leaves the worksheet showing every output", () => {
    render(renderSpecificationResult(answer(inMilligrams), { id: "field-1" }, { worksheet: true }));
    expect(screen.queryByText("618.4 mg")).toBeNull();
  });
});
