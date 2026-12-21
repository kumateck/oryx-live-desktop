import { describe, expect, it } from "vitest";
import { QuestionType } from "@/shared/ard-view/legacy";
import {
  FormResponseDto,
  FormSectionDto,
} from "@/shared/ard-view/dto";
import { buildCoaCompliancePayload, inferCompliance } from "./coa-compliance";

const section = {
  id: "section-1",
  description: "2 to 4",
  fields: [{ id: "field-1" }],
} as FormSectionDto;

const response = (displayResults?: string) =>
  ({
    id: "response-field-1",
    responseId: "response-1",
    value: JSON.stringify({ result: 100 }),
    formField: {
      id: "field-1",
      question: { type: QuestionType.Formula },
    },
    formulaGoverned: true,
    formulaResultFinalized: true,
    formulaDisplayResultsJson: displayResults,
  }) as FormResponseDto;

describe("governed COA compliance", () => {
  it("uses the stored server result instead of recalculating the response", () => {
    const result = buildCoaCompliancePayload(
      [section],
      [response('[{"key":"result","value":"3.00","unit":null}]')],
    );

    expect(result[0]).toMatchObject({ complies: true, requiresReview: false });
  });

  it("fails closed when a governed result is unavailable", () => {
    const result = buildCoaCompliancePayload([section], [response()]);

    expect(result[0]).toMatchObject({ complies: false, requiresReview: true });
  });

  it("checks every sample against a one-sided limit, as for the Amoximed assays", () => {
    const assay = (description: string) => ({ ...section, description }) as FormSectionDto;
    const results = (...values: string[]) => response(JSON.stringify(values.map((value, index) => ({ key: `sample${index + 1}`, value, unit: null }))));
    const nmt = '<p><span style="color: black; font-size: 12pt;">NMT 120.0% of the label claim</span></p>';
    const nlt = '<p><span style="color: black; font-size: 12pt;">NLT 85% of the label claim</span></p>';

    expect(buildCoaCompliancePayload([assay(nmt)], [results("99.96", "99.97")])[0]).toMatchObject({ complies: true, requiresReview: false });
    expect(buildCoaCompliancePayload([assay(nlt)], [results("91.68", "90.15")])[0]).toMatchObject({ complies: true, requiresReview: false });
    // One failing sample fails the test.
    expect(buildCoaCompliancePayload([assay(nlt)], [results("91.68", "84.9")])[0]).toMatchObject({ complies: false, requiresReview: false });
    expect(buildCoaCompliancePayload([assay(nmt)], [results("99.96", "120.5")])[0]).toMatchObject({ complies: false, requiresReview: false });
  });
});

describe("specification limits", () => {
  it.each([
    ["NMT 120.0% of the label claim", "120", true],
    ["Not more than 2.0%", "2.1", false],
    ["NLT 85% of the label claim", "85", true],
    ["Not less than 90.0%", "89.99", false],
    ["NLT 90.0% and NMT 110.0%", "105", true],
    ["NLT 90.0% and NMT 110.0%", "111", false],
    ["4.0 to 7.0", "5.12", true],
  ])("%s with %s", (specification, result, complies) => {
    expect(inferCompliance(specification, result)).toEqual({ complies, isCertain: true });
  });

  it("still asks for review when the specification states no number", () => {
    expect(inferCompliance("Free flowing light pink powder", "12")).toMatchObject({ isCertain: false });
  });

  it.each([
    ["±5.00%", "-2.90 +2.40", true],
    ["+/- 5.00%", "-2.90 +2.40", true],
    ["±5.00%", "-2.90 / +2.40", true],
    ["±5.00%", "-2.90 to +2.40", true],
    ["±5.00%", "−2.90 ＋2.40", true],
    ["±5.00%", "-2.90 to +5.40", false],
    ["<p>&plusmn;5.00%</p>", "−5.00% +5.00%", true],
    ["±5.00%", "-2.90 +5.01", false],
    ["±5.00%", "-5.01 +2.40", false],
    ["±5.00%", "2.40", true],
  ])("checks all deviations for %s with %s", (specification, result, complies) => {
    expect(inferCompliance(specification, result)).toEqual({ complies, isCertain: true });
  });

  it("asks for review when a deviation result cannot be read in full", () => {
    expect(inferCompliance("±5.00%", "-2.90 pending")).toEqual({ complies: false, isCertain: false });
  });

  it.each([
    ["850.0mg ±5.0%", "852.7", true],
    ["850.0mg ±5.0%", "807.5", true],
    ["850.0mg ±5.0%", "892.5", true],
    ["850.0mg ±5.0%", "807.4", false],
    ["850.0mg ±5.0%", "892.6", false],
    ["<p>850.0 mg &plusmn; 5.0%</p>", "852.7 mg", true],
    ["850 mg +/- 5%", "900", false],
    ["250 mg ± 12.5 mg", "262.5", true],
    ["250 mg ± 12.5 mg", "263", false],
    ["98.0% ± 2.0%", "100.0", true],
    ["98.0% ± 2.0%", "100.1", false],
  ])("reads %s as a nominal with a tolerance, with %s", (specification, result, complies) => {
    expect(inferCompliance(specification, result)).toEqual({ complies, isCertain: true });
  });

  it("reads a hyphen between two numbers as a range, as for Weight per ml (1.00-1.300) g/ml", () => {
    expect(inferCompliance("(1.00-1.300) g/ml", "1.13")).toEqual({ complies: true, isCertain: true });
    expect(inferCompliance("(1.00-1.300) g/ml", "1.31")).toEqual({ complies: false, isCertain: true });
    expect(inferCompliance("2 - 4", "3")).toEqual({ complies: true, isCertain: true });
    // A real negative limit is still read as negative.
    expect(inferCompliance("-5 to 5", "-4")).toEqual({ complies: true, isCertain: true });
  });
});

describe("results without an average", () => {
  const formula = (id: string, value: unknown) => ({ id: `answer-${id}`, value: JSON.stringify(value), formField: { id, question: { type: QuestionType.Formula } } }) as FormResponseDto;
  const samples = (...results: number[]) => ({ standardInputs: { weight: "0.02" }, tableData: [["1", "2"]], results: results.map((result, sampleIndex) => ({ sampleIndex, result })) });
  const test = (description: string, fields: FormSectionDto["fields"] = [{ id: "field-1", question: { type: QuestionType.Formula } }]) => ({ id: "section-1", description, fields }) as FormSectionDto;
  const check = (section: FormSectionDto, ...answers: FormResponseDto[]) => buildCoaCompliancePayload([section], answers)[0];

  it.each([
    ["NLT 80% of the label claim", [97.22, 97.45], true],
    ["not less than 80%(Q) of the labelled amount of amoxicillin should dissolve within 60 minutes", [99.04, 104.15, 98.34, 98.26, 98.56, 98.4], true],
    ["1.00 to 1.30 GM/ML", [1.04], true],
    ["NLT 80% of the label claim", [97.22, 79.9], false],
    ["NMT 120.0% of the label claim", [97.49, 120.4], false],
  ])("checks the samples shown on the certificate: %s", (specification, results, complies) => {
    expect(check(test(specification), formula("field-1", samples(...results)))).toMatchObject({ complies, requiresReview: false });
  });

  it("asks for review when the formula has no result, instead of comparing its inputs", () => {
    expect(check(test("NLT 1%"), formula("field-1", { standardInputs: { weight: "20" } }))).toMatchObject({ complies: false, requiresReview: true });
  });

  it("does not compare answers the certificate does not show as results", () => {
    const section = test("NLT 80% of the label claim", [{ id: "field-1", question: { type: QuestionType.Formula } }, { id: "instrument", question: { type: QuestionType.Instrument } }, { id: "table", question: { type: QuestionType.Table } }]);
    const other = (id: string, type: number, value: string) => ({ id, value, formField: { id, question: { type } } }) as FormResponseDto;
    expect(check(section, formula("field-1", samples(97.22)), other("instrument", QuestionType.Instrument, "HPLC-01"), other("table", QuestionType.Table, '[["0.5"]]')))
      .toMatchObject({ complies: true, requiresReview: false });
  });
});
