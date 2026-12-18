import { describe, expect, it } from "vitest";
import type { FormulaRevision } from "@/shared/formula/governance-api";
import { QuestionType } from "@/shared/questions/question-types";
import { buildFormulaOptionValue, currentRevision, savedValidationFor, toFormulaValues } from "./formula-question";

const revision = (overrides: Partial<FormulaRevision> = {}): FormulaRevision => ({
  id: "r1", formulaDefinitionId: "d1", questionId: "q1", revision: 1, definitionHash: "a".repeat(64), formulaLanguageVersion: "oryx-formula-v1", numericPolicyVersion: "v1",
  presentationPreset: "Universal", authoringPayload: null, status: 0, statusName: "Draft", definition: null, testCases: [], createdById: null, reviewedById: null, reviewedAt: null,
  approvedById: null, approvedAt: null, effectiveAt: null, ...overrides,
});

describe("formula questions", () => {
  it("loads the revision's authoring payload in preference to the stored option", () => {
    const question = { id: "q1", label: "Assay", type: QuestionType.Formula, isMultiSelect: false, reference: null, description: null, options: [JSON.stringify({ type: 0, expression: ":legacy+1" })] };
    expect(toFormulaValues(question, JSON.stringify({ type: 0, expression: ":corrected+1", variableScopes: { "spl.wt": 1 } }))).toMatchObject({ expression: ":corrected+1", variableScopes: { "spl%2Ewt": { value: "1" } } });
  });
  it("opens an older flat Simple option in the builder with its variables, decimals and percent", () => {
    const flat = JSON.stringify({ expression: "(:wtbg-:wtag)/:wtbg", decimalPlaces: 2, percent: true, type: 0, variables: { wtbg: { value: "", label: "Before" }, wtag: { value: "", label: "After" } }, constants: {} });
    const question = { id: "q1", label: "Friability", type: QuestionType.Formula, isMultiSelect: false, reference: null, description: null, options: [flat] };
    const values = toFormulaValues(question);
    expect(values.expression).toBe(flat);
    expect(values.formulaType?.value).toBe("0");
    expect(JSON.parse(buildFormulaOptionValue(values.expression, 0))).toEqual({ type: 0, expression: flat, variableScopes: {} });
  });
  it("opens a desktop-saved Simple option with the builder's own JSON", () => {
    const inner = JSON.stringify({ expression: ":a+:b", decimalPlaces: 2, percent: false, type: 0, variables: {}, constants: {} });
    const question = { id: "q1", label: "Sum", type: QuestionType.Formula, isMultiSelect: false, reference: null, description: null, options: [JSON.stringify({ type: 0, expression: inner, variableScopes: {} })] };
    expect(toFormulaValues(question).expression).toBe(inner);
  });
  it("stores form-scoped variables by their decoded key", () => {
    expect(JSON.parse(buildFormulaOptionValue(":a*2", 0, "", { [encodeURIComponent("spl.wt")]: { value: "1", label: "Form" } }))).toEqual({ type: 0, expression: ":a*2", variableScopes: { "spl.wt": 1 } });
  });
  it("prefers the just-saved draft over a stale revision list and ties validation to the definition", () => {
    const saved = { questionId: "q1", revision: revision({ definitionHash: "b".repeat(64) }), validation: null };
    expect(currentRevision(revision(), saved)).toBe(saved.revision);
    expect(currentRevision(revision({ revision: 2 }), saved)?.revision).toBe(2);
    expect(savedValidationFor(revision(), saved)).toBeNull();
  });
});
