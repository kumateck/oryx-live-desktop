import { describe, expect, it } from "vitest";
import { QuestionType } from "@/shared/questions/question-types";
import { checkQuestion, formLimitsSchema, limitBody, limitDraft, limitProblem, LimitRule, limitsFingerprint, limitsProblem, limitText, newLimit, rulesFor, type LimitDraft } from "./limit-draft";
import type { TemplateQuestion } from "./template-model";

const question = (key: string, type: QuestionType, options: string[] = []): TemplateQuestion => ({ key, fieldId: `field-${key}`, questionId: key, label: key, type, options, required: false, reportOnCoa: true, description: "" });
const result = question("result", QuestionType.Formula), look = question("look", QuestionType.Dropdown, ["Do not Comply", "Complies"]), cfu = question("cfu", QuestionType.CfuCalculation, ["cfu/g"]), signed = question("signed", QuestionType.Signature), note = question("note", QuestionType.ShortAnswer);
const questions = [signed, result, look, cfu, note];
const limit = (next: Partial<LimitDraft>): LimitDraft => ({ ...newLimit([]), ...next });

describe("a template's limits", () => {
  it.each([
    [{ kind: LimitRule.Range, minimum: "95.0", maximum: "110.0", unit: "%" }, "95.0% to 110.0%"],
    [{ kind: LimitRule.Range, minimum: "1", maximum: "2", maximumExclusive: true, unit: "mg" }, "NLT 1 mg and Less than 2 mg"],
    [{ kind: LimitRule.Maximum, maximum: "0.2", unit: "%" }, "NMT 0.2%"],
    [{ kind: LimitRule.Minimum, minimum: "3.0", unit: "kg/cm²" }, "NLT 3.0 kg/cm²"],
    [{ kind: LimitRule.Target, target: "850", tolerance: "5", unit: "mg" }, "850 mg ± 5%"],
    [{ kind: LimitRule.Target, target: "34", tolerance: "1", toleranceIsPercent: false, unit: "°C" }, "34 °C ± 1 °C"],
    [{ kind: LimitRule.DeviationFromAverage, tolerance: "7.5", requiredReadings: "20" }, "Each within ± 7.5% of the average"],
    [{ kind: LimitRule.EachUnit, minimum: "90", maximum: "110", requiredReadings: "10", unit: "mg" }, "Each unit 90 mg to 110 mg"],
    [{ kind: LimitRule.Total, maximum: "1.0", unit: "%" }, "Total NMT 1.0%"],
    [{ kind: LimitRule.Presence, organism: "Escherichia coli", quantity: "1", quantityUnit: "g" }, "Absence of Escherichia coli in 1 g"],
    [{ kind: LimitRule.ExpectedAnswer, expected: ["White", "Off-white"] }, "White or Off-white"],
    [{ kind: LimitRule.Descriptive }, "Judged by a person"],
    [{ kind: LimitRule.MicrobialCount, statedLimit: "100", maximumAcceptable: "200", unit: "cfu/mL" }, "100 cfu/mL (Maximum acceptable count = 200 cfu/mL)"],
  ])("states a finished rule %#", (next, text) => {
    expect(limitProblem(limit(next), [note])).toBe("Choose the question whose answer this limit checks.");
    const finished = limit({ ...next, questionKey: "note" });
    expect(limitProblem(finished, questions)).toBeNull();
    expect(limitText(finished)).toBe(text);
  });

  it.each([
    [{ kind: LimitRule.Range, minimum: "95" }, "lowest and the highest"],
    [{ kind: LimitRule.Range, minimum: "95%", maximum: "110" }, "as numbers"],
    [{ kind: LimitRule.Range, minimum: "110", maximum: "95" }, "above the highest"],
    [{ kind: LimitRule.Maximum }, "highest value"],
    [{ kind: LimitRule.Target, target: "5" }, "tolerance"],
    [{ kind: LimitRule.EachUnit, maximum: "5" }, "how many units"],
    [{ kind: LimitRule.DeviationFromAverage, tolerance: "5", requiredReadings: "1" }, "at least 2"],
    [{ kind: LimitRule.Presence, quantity: "1" }, "quantity tested and its unit"],
    [{ kind: LimitRule.ExpectedAnswer, expected: [""] }, "approved answer"],
    [{ kind: LimitRule.ExpectedAnswer, expected: ["Clear"], failing: ["clear."] }, "both approved and failing"],
    [{ kind: LimitRule.MicrobialCount, statedLimit: "100", maximumAcceptable: "50", unit: "cfu/g" }, "below the stated count"],
    [{ kind: LimitRule.MicrobialCount, statedLimit: "100", unit: "%" }, "unit of the count"],
  ])("says what is missing %#", (next, message) => {
    expect(limitProblem(limit({ ...next, questionKey: "note" }), questions)).toContain(message);
  });

  it("offers only rules that can read the question, and starts with the usual one", () => {
    expect(rulesFor(QuestionType.Signature)).toEqual([]);
    expect(newLimit([signed, look])).toMatchObject({ questionKey: "look", kind: LimitRule.ExpectedAnswer });
    expect(newLimit([signed, cfu])).toMatchObject({ kind: LimitRule.MicrobialCount, unit: "cfu/g" });
    expect(newLimit([signed])).toMatchObject({ questionKey: "" });
    expect(checkQuestion(limit({ kind: LimitRule.Range, expected: ["White", "Complies"] }), look)).toMatchObject({ kind: LimitRule.ExpectedAnswer, expected: ["Complies"] });
  });

  it("refuses two limits of one kind on the same question and stage, but allows another stage", () => {
    const release = limit({ questionKey: "result", kind: LimitRule.Minimum, minimum: "95" });
    expect(limitsProblem([release, { ...release, key: "b" }], questions)).toContain("Keep one");
    expect(limitsProblem([release, { ...release, key: "b", stage: "1" }], questions)).toBeNull();
  });

  it("sends only the settings its rule uses and reads the same limit back", () => {
    const edited = limit({ questionKey: "result", kind: LimitRule.Maximum, minimum: "5", maximum: "0.20", expected: ["White"], unit: "%", source: "0", edition: "2026" });
    const body = limitBody(edited, "field-result");
    expect(body).toEqual({ formFieldId: "field-result", rule: { kind: 1, maximum: 0.2, maximumExclusive: false, unit: "%", decimalPlaces: null, informationOnly: false }, appliesTo: 0, source: 0, edition: "2026", monograph: null });
    const saved = formLimitsSchema.parse({ specifications: 2, sections: [{ formSectionId: "s", revision: 3, limits: [{ limit: body, text: "NMT 0.2%" }] }] }).sections[0]?.limits[0];
    if (!saved) throw new Error("not read");
    const read = limitDraft(saved, () => "result");
    expect(limitsFingerprint([read], questions)).toBe(limitsFingerprint([edited], questions));
    expect(limitProblem(limitDraft(saved, () => undefined), questions)).toContain("Choose the question");
  });
});
