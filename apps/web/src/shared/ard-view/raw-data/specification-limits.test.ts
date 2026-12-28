import { describe, expect, it } from "vitest";
import { QuestionType } from "@/shared/ard-view/legacy";
import type { FormResponseDto, FormSectionDto } from "@/shared/ard-view/dto";
import { buildCoaCompliancePayload, inferCompliance, recheckCompliance, recordedCoaCompliance, undecidedTests } from "./coa-compliance";

const complies = { complies: true, isCertain: true }, fails = { complies: false, isCertain: true }, undecided = { complies: false, isCertain: false };
const maximum = (count: number, accepted: number) => `${count} cfu/ml (Maximum Acceptable count = ${accepted}cfu/ml)`;

describe("microbial counts", () => {
  it.each([
    // The three tests of the reported certificate.
    [maximum(100, 200), "<10cfu/ml", complies], [maximum(10, 20), "<10cfu/ml", complies], ["Absent", "Absent", complies],
    [maximum(100, 200), "10", complies], [maximum(100, 200), "100", complies], [maximum(100, 200), "150 cfu/ml", complies], [maximum(100, 200), "200", complies],
    [maximum(100, 200), "200.5", fails], [maximum(100, 200), "201", fails], [maximum(100, 200), ">200", fails], [maximum(100, 200), "≥200", undecided],
    [maximum(100, 200), "≤200", complies], [maximum(100, 200), "<250", undecided], [maximum(100, 200), ">150", undecided],
    [maximum(100, 200), "", undecided], [maximum(100, 200), "not readable", undecided], [maximum(100, 200), "Too numerous to count", fails],
    ["NMT 100 cfu/ml (maximum acceptable count: 200 cfu/ml)", "150", complies],
    ["<p>10<sup>2</sup> CFU/mL (Maximum acceptable count is 200 CFU/mL)</p>", "&lt; 10 CFU/mL", complies],
    [maximum(1000, 2000), "2 x 10^3 cfu/ml", complies], [maximum(1000, 2000), "2.1 × 10³ cfu/ml", fails],
  ])("%s with %s", (specification, result, expected) => { expect(inferCompliance(specification, result)).toEqual(expected); });

  it("adds no tolerance to a count without a stated maximum: above it a person decides", () => {
    for (const specification of ["100 cfu/ml", "10² cfu/ml", "10<sup>2</sup> cfu/ml", "10^2 cfu/ml"]) {
      expect(inferCompliance(specification, "<10")).toEqual(complies);
      expect(inferCompliance(specification, "100")).toEqual(complies);
      expect(inferCompliance(specification, "150")).toEqual(undecided);
    }
    // A stated maximum is applied as written.
    expect(inferCompliance("NMT 10² cfu/ml", "150")).toEqual(fails);
  });

  it("compares only counts of the same basis", () => {
    expect(inferCompliance(maximum(100, 200), "<10 cfu/g")).toEqual(undecided);
    expect(inferCompliance("NMT 200 cfu/g", "10 cfu per gram")).toEqual(complies);
    expect(inferCompliance("NMT 200 cfu/g", "10 cfu")).toEqual(complies);
    expect(inferCompliance("NMT 200 cfu/g", "10 mg")).toEqual(undecided);
  });
});

describe("absence and presence", () => {
  it.each([
    ["Absent", "Present", fails], ["Absent", "Not detected", complies], ["Absent", "Detected", fails], ["Absence of Escherichia coli in 1 g", "Absent", complies],
    ["Absence of Escherichia coli in 1 g", "Present", fails], ["Must not be present in 10 ml", "Absent", complies], ["Present", "Absent", fails], ["Absent", "", undecided],
    ["Absent", "<10 cfu/ml", undecided],
    // An absence does not answer a count.
    ["NMT 100 cfu/ml, Escherichia coli absent", "Absent", undecided],
  ])("%s with %s", (specification, result, expected) => { expect(inferCompliance(specification, result)).toEqual(expected); });
});

describe("limits of other tests", () => {
  it.each([
    ["< 0.5%", "0.49", complies], ["< 0.5%", "0.5", fails], ["< 0.5%", "<0.5", complies], ["＜0.5%", "0.6", fails], ["Less than 5", "4", complies], ["Greater than 5", "5", fails], ["> 5 and < 10", "7", complies], ["> 5 and < 10", "10", fails],
    ["Not less than 80% within less than 60 minutes", "97", complies], ["≥ 5", ">4", undecided], ["NLT 85%", ">90", complies], ["NLT 85%", "<80", fails], ["NMT 0.2%", "<0.1", complies], ["0 to 1.0", "<0.5", complies],
    ["2 to 4", "<10", undecided], ["2 to 4", "<2", fails], ["1.00 to 1.30 GM/ML", "1.04", complies], ["1.00–1.30 g/ml", "1.31", fails], ["Between 4.0 and 7.0", "5.1", complies], ["At 25°C: 4.0 to 7.0", "5.1", complies], ["4.0 to 7.0 at 25°C", "7.0", complies],
    ["-5 to 5", "-4", complies], ["NMT 0.5 g", "400 mg", complies], ["NMT 0.5 g", "600 mg", fails], ["NLT 85%", "90 mg", undecided],
    // Two numbers nothing joins are not a range.
    ["100 mg per tablet, code 200", "10", undecided],
  ])("%s with %s", (specification, result, expected) => { expect(inferCompliance(specification, result)).toEqual(expected); });
});

describe("signed ranges and approximate values", () => {
  it.each([
    ["-0.2o to +0.2o", "0.1", complies], ["-0.2<sup>o</sup> to +0.2<sup>o</sup>", "+0.2", complies], ["–0.2° to +0.2°", "-0.1", complies], ["-0.2o to +0.2o", "-0.3", fails], ["-0.2o to +0.2o", "0.3", fails],
    ["+5.0° to +7.0°", "+6.1°", complies], ["+5.0° to +7.0°", "-6.1°", fails], ["-0.2o to +0.2o", "0.1 to 0.5", undecided], ["-0.2o to +0.2o", "-0.1 to 0.1", complies],
    ["About 34oC", "34", complies], ["About 34<sup>o</sup>C", "34.0 °C", complies], ["Approximately 34 ºC", "34oC", complies],
    // The specification gives no tolerance, so any other value is for a person.
    ["About 34oC", "35", undecided], ["About 34oC", "33", undecided], ["About 34oC", "34 to 36", undecided], ["About 34oC, with decomposition", "34", undecided],
    ["NMT 35", "34 to 36", undecided], ["1.00 to 1.30 g/ml", "1.04-1.06 g/ml", complies],
  ])("%s with %s", (specification, result, expected) => { expect(inferCompliance(specification, result)).toEqual(expected); });
});

describe("certificates", () => {
  const field = (id: string, type: number) => ({ id, question: { type } });
  const section = (id: string, description: string, type: number = QuestionType.ShortAnswer) => ({ id, description, fields: [field(`f-${id}`, type)] }) as FormSectionDto;
  const answer = (id: string, value: string, type: number = QuestionType.ShortAnswer, saved?: boolean) => ({ id: `a-${id}`, value, ...(saved === undefined ? {} : { complies: saved }), formField: field(`f-${id}`, type) }) as FormResponseDto;

  it("reads the count from a calculated answer, not its plate average or dilution", () => {
    const stored = (result: number, tooNumerousToCount = false) => JSON.stringify({ average: 3, factor: 10, result, tooNumerousToCount, unit: "cfu/mL" });
    const check = (value: string) => buildCoaCompliancePayload([section("tamc", "NMT 200 cfu/mL", QuestionType.CfuCalculation)], [answer("tamc", value, QuestionType.CfuCalculation)])[0];
    expect(check(stored(30))).toMatchObject({ complies: true, requiresReview: false });
    expect(check(stored(300))).toMatchObject({ complies: false, requiresReview: false });
    expect(check(stored(0, true))).toMatchObject({ complies: false, requiresReview: false });
    expect(check("{}")).toMatchObject({ complies: false, requiresReview: true });
  });

  it("sets aside a number that repeats a condition of a descriptive specification once another answer decides the test", () => {
    const solubility = "Practically insoluble in water, very soluble in ethanol (96%) and in light petroleum, very slightly soluble in glycerol";
    const check = (specification: string, ...values: string[]) => buildCoaCompliancePayload(
      [{ id: "s", description: specification, fields: values.map((_value, index) => field(`f-${index}`, QuestionType.ShortAnswer)) } as FormSectionDto],
      values.map((value, index) => answer(String(index), value)))[0];
    expect(check(solubility, "complies", "96")).toMatchObject({ complies: true, requiresReview: false });
    expect(check(solubility, "does not comply", "96")).toMatchObject({ complies: false, requiresReview: false });
    expect(check(solubility, "96")).toMatchObject({ requiresReview: true });
    expect(check(solubility, "complies", "50")).toMatchObject({ requiresReview: true });
    expect(check(solubility, "complies", "insoluble in ethanol")).toMatchObject({ requiresReview: true });
    expect(check("NMT 96%", "complies", "97")).toMatchObject({ complies: false, requiresReview: false });
  });

  it("leaves a test it cannot decide for a person and counts it", () => {
    const items = buildCoaCompliancePayload([section("a", maximum(100, 200)), section("b", maximum(100, 200))], [answer("a", "<10"), answer("b", "<250")]);
    expect(items.map((item) => [item.complies, item.requiresReview])).toEqual([[true, false], [false, true]]);
    expect(undecidedTests(items)).toBe(1);
  });

  it("keeps a submitted certificate's saved decision and corrects it only when the preparer edits it", () => {
    const sections = [section("a", maximum(100, 200))], answers = [answer("a", "<10cfu/ml", QuestionType.ShortAnswer, false)];
    const saved = recordedCoaCompliance(sections, answers);
    expect(saved[0]?.complies).toBe(false);
    expect(recheckCompliance(saved, buildCoaCompliancePayload(sections, answers))[0]).toMatchObject({ complies: true, saved: false });
  });
});
