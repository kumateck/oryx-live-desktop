import { z } from "zod";
import type { DomainEntitiesFormsAcceptanceRule, DomainEntitiesFormsFormSectionLimit } from "@/shared/api/generated/forms";
import { cfuUnits } from "@/shared/microbial/microbial-values";
import { QuestionType, isChoiceQuestion } from "@/shared/questions/question-types";

/** A question of a test whose answer a limit can check. `fieldId` is set once the question is saved. */
export interface LimitQuestion { key: string; fieldId: string | null; label: string; type: QuestionType; options: readonly string[] }
/** Whether the limit boxes are shown, and whether they can be changed. */
export type LimitMode = "hidden" | "read" | "edit";

/** How a result is judged. The numbers are the server's. */
export const LimitRule = { Range: 0, Maximum: 1, Minimum: 2, Target: 3, DeviationFromAverage: 4, EachUnit: 5, Total: 6, Presence: 7, ExpectedAnswer: 8, Descriptive: 9, MicrobialCount: 10 } as const;
export type LimitRule = (typeof LimitRule)[keyof typeof LimitRule];
export const limitRules: readonly { value: LimitRule; label: string; hint: string }[] = [
  { value: 0, label: "Range", hint: "Between two values, such as 95.0% to 110.0%." },
  { value: 1, label: "Maximum", hint: "Not more than a value, such as NMT 0.2%." },
  { value: 2, label: "Minimum", hint: "Not less than a value, such as NLT 3.0 kg/cm²." },
  { value: 3, label: "Target with tolerance", hint: "Close enough to a target, such as 850 mg ± 5%." },
  { value: 4, label: "Deviation from average", hint: "Every unit close enough to the average of all units." },
  { value: 5, label: "Each unit", hint: "Every unit within the limits, not only the average." },
  { value: 6, label: "Total", hint: "The sum of the results within the limits, such as total impurities NMT 1.0%." },
  { value: 7, label: "Presence or absence", hint: "Something found or not found, such as absence of Escherichia coli in 1 g." },
  { value: 8, label: "Expected answer", hint: "One of the approved answers. Any answer not listed goes to a person." },
  { value: 9, label: "Descriptive", hint: "Only a person can judge it. The analyst's decision is used." },
  { value: 10, label: "Microbial count", hint: "The stated count, and the highest count still accepted." },
];
export const limitStages = [{ value: "0", label: "Release" }, { value: "1", label: "Shelf life" }, { value: "2", label: "In-process" }] as const;
export const limitSources = [{ value: "0", label: "BP" }, { value: "1", label: "USP" }, { value: "2", label: "Ph. Eur." }, { value: "3", label: "Ph. Int." }, { value: "4", label: "In-house" }, { value: "5", label: "Other" }] as const;
/** Suggested symbols; any other unit can be typed. */
export const limitUnits = ["%", "% w/w", "% w/v", "% v/v", "ppm", "mg", "g", "kg", "µg", "ml", "l", "mg/ml", "g/ml", "mm", "cm", "kg/cm²", "N", "kp", "°", "°C", "s", "min", "h", "IU", "EU/ml", ...cfuUnits] as const;

/** A limit while it is edited: numbers as typed. `questionKey` is the question in the test whose answer it checks. */
export interface LimitDraft {
  key: string; questionKey: string; kind: LimitRule;
  minimum: string; maximum: string; minimumExclusive: boolean; maximumExclusive: boolean; target: string; tolerance: string; toleranceIsPercent: boolean;
  unit: string; decimalPlaces: string; requiredReadings: string; mustBePresent: boolean; organism: string; quantity: string; quantityUnit: string;
  expected: string[]; failing: string[]; statedLimit: string; maximumAcceptable: string; informationOnly: boolean;
  stage: string; source: string; edition: string; monograph: string;
}

const numeric: readonly LimitRule[] = [0, 1, 2, 3, 4, 5, 6];
const written: readonly QuestionType[] = [QuestionType.ShortAnswer, QuestionType.LongAnswer, QuestionType.Paragraph];
/** The rules that can read the answer of a question of this type; the server refuses the others. */
export function rulesFor(type: QuestionType): readonly LimitRule[] {
  if (written.includes(type)) return limitRules.map((rule) => rule.value);
  if (type === QuestionType.Formula || type === QuestionType.Table) return [...numeric, LimitRule.Descriptive, LimitRule.MicrobialCount];
  if (type === QuestionType.CfuCalculation) return [LimitRule.MicrobialCount, LimitRule.Maximum, LimitRule.Descriptive];
  if (type === QuestionType.GrowthObservation) return [LimitRule.Presence, LimitRule.ExpectedAnswer, LimitRule.Descriptive];
  return isChoiceQuestion(type) ? [LimitRule.ExpectedAnswer, LimitRule.Presence, LimitRule.Descriptive] : [];
}
export const checkable = (question: LimitQuestion) => rulesFor(question.type).length > 0;
/** Whether the rule's settings include a unit for its values. */
export const usesUnit = (kind: LimitRule) => numeric.includes(kind) || kind === LimitRule.MicrobialCount;

const blank: Omit<LimitDraft, "key"> = { questionKey: "", kind: 0, minimum: "", maximum: "", minimumExclusive: false, maximumExclusive: false, target: "", tolerance: "", toleranceIsPercent: true, unit: "", decimalPlaces: "",
  requiredReadings: "", mustBePresent: false, organism: "", quantity: "", quantityUnit: "", expected: [], failing: [], statedLimit: "", maximumAcceptable: "", informationOnly: false, stage: "0", source: "", edition: "", monograph: "" };
let counter = 0;
const limitKey = () => `limit-${String(++counter)}`;

/** The limit pointed at a question: a rule its answer cannot be read by is replaced, and answers that belong to another question are dropped. */
export function checkQuestion(limit: LimitDraft, question: LimitQuestion): LimitDraft {
  const rules = rulesFor(question.type);
  const kind = rules.includes(limit.kind) ? limit.kind : rules[0] ?? limit.kind;
  const listed = (answer: string) => !isChoiceQuestion(question.type) || question.options.includes(answer);
  const unit = question.type === QuestionType.CfuCalculation ? limit.unit || question.options[0]?.trim() || cfuUnits[0] : limit.unit;
  return { ...limit, questionKey: question.key, kind, unit, expected: limit.expected.filter(listed), failing: limit.failing.filter(listed) };
}
export function newLimit(questions: readonly LimitQuestion[], taken: readonly LimitDraft[] = []): LimitDraft {
  const limit = { ...blank, key: limitKey() };
  const choices = questions.filter(checkable);
  const question = choices.find((entry) => !taken.some((other) => other.questionKey === entry.key)) ?? choices[0];
  return question ? checkQuestion(limit, question) : limit;
}

const amount = z.number().nullish().transform((value) => value === null || value === undefined ? "" : String(value));
const text = z.string().nullish().transform((value) => value ?? "");
const flag = z.boolean().nullish().transform((value) => value ?? false);
const answers = z.array(z.string()).nullish().transform((value) => value ?? []);
const kind = z.number().transform((value, context): LimitRule => {
  const rule = limitRules.find((entry) => entry.value === value);
  if (rule) return rule.value;
  context.addIssue({ code: "custom", message: "Unknown limit rule" });
  return z.NEVER;
});
const ruleSchema = z.object({ kind, minimum: amount, maximum: amount, minimumExclusive: flag, maximumExclusive: flag, target: amount, tolerance: amount, toleranceIsPercent: flag, unit: text, decimalPlaces: amount, requiredReadings: amount,
  mustBePresent: flag, organism: text, quantity: amount, quantityUnit: text, expectedAnswers: answers, failingAnswers: answers, statedLimit: amount, maximumAcceptable: amount, informationOnly: flag });
export const limitSchema = z.object({ formFieldId: z.string(), rule: ruleSchema, appliesTo: z.number().nullish(), source: z.number().nullish(), edition: text, monograph: text });
export const formLimitsSchema = z.object({ specifications: z.number().nullish().transform((value) => value ?? 0),
  sections: z.array(z.object({ formSectionId: z.string(), revision: z.number(), limits: z.array(z.object({ limit: limitSchema })).nullish().transform((value) => (value ?? []).map((entry) => entry.limit)) })).nullish().transform((value) => value ?? []) });
export type SavedLimits = z.infer<typeof formLimitsSchema>;

/** A saved limit for editing. `questionOf` finds the question of a saved field; a removed one leaves the limit unfinished. */
export function limitDraft(saved: z.infer<typeof limitSchema>, questionOf: (fieldId: string) => string | undefined): LimitDraft {
  const { expectedAnswers, failingAnswers, ...rule } = saved.rule;
  return { ...rule, key: limitKey(), questionKey: questionOf(saved.formFieldId) ?? "", expected: expectedAnswers, failing: failingAnswers, stage: String(saved.appliesTo ?? 0), source: saved.source === null || saved.source === undefined ? "" : String(saved.source),
    edition: saved.edition, monograph: saved.monograph };
}

const isNumber = (value: string) => /^-?(\d+(\.\d*)?|\.\d+)$/.test(value.trim());
const numberOf = (value: string) => value.trim() ? Number(value) : null;
const whole = (value: string, least: number) => /^\d+$/.test(value.trim()) && Number(value) >= least;
const plain = (value: string) => value.replace(/\s+/g, " ").trim().replace(/\.+$/, "").toLowerCase();

function boundsProblem(limit: LimitDraft): string | null {
  const min = numberOf(limit.minimum), max = numberOf(limit.maximum);
  if (min === null || max === null) return null;
  if (min > max) return "The lowest value is above the highest value.";
  return min === max && (limit.minimumExclusive || limit.maximumExclusive) ? "No result can meet these limits." : null;
}

/** What is still missing or wrong in a limit, or null when it can be saved. The server applies the same rules. */
export function limitProblem(limit: LimitDraft, questions: readonly LimitQuestion[]): string | null {
  const question = questions.find((entry) => entry.key === limit.questionKey);
  if (!question) return "Choose the question whose answer this limit checks.";
  if (!rulesFor(question.type).includes(limit.kind)) return "This rule cannot check the answer to the chosen question.";
  const used = usesUnit(limit.kind) ? [limit.minimum, limit.maximum, limit.target, limit.tolerance, limit.statedLimit, limit.maximumAcceptable] : [limit.quantity];
  if (used.some((value) => value.trim() && !isNumber(value))) return "Enter the values as numbers, without units or commas.";
  if (limit.decimalPlaces.trim() && (!whole(limit.decimalPlaces, 0) || Number(limit.decimalPlaces) > 10)) return "Round results to between 0 and 10 decimal places.";
  const tolerance = limit.tolerance.trim() && Number(limit.tolerance) >= 0 ? null : "Enter the tolerance as zero or more.";
  const either = limit.minimum.trim() || limit.maximum.trim() ? boundsProblem(limit) : "Enter the lowest value, the highest value or both.";
  switch (limit.kind) {
    case LimitRule.Range: return limit.minimum.trim() && limit.maximum.trim() ? boundsProblem(limit) : "Enter the lowest and the highest value.";
    case LimitRule.Maximum: return limit.maximum.trim() ? null : "Enter the highest value.";
    case LimitRule.Minimum: return limit.minimum.trim() ? null : "Enter the lowest value.";
    case LimitRule.Target: return limit.target.trim() ? tolerance : "Enter the target value.";
    case LimitRule.DeviationFromAverage: return whole(limit.requiredReadings, 2) ? tolerance : "Enter how many units are tested, at least 2.";
    case LimitRule.EachUnit: return whole(limit.requiredReadings, 1) ? either : "Enter how many units are tested.";
    case LimitRule.Total: return either;
    case LimitRule.Presence: return !limit.quantity.trim() && !limit.quantityUnit.trim() || Number(limit.quantity) > 0 && limit.quantityUnit.trim() ? null : "Enter the quantity tested and its unit.";
    case LimitRule.ExpectedAnswer: {
      const expected = limit.expected.map(plain).filter(Boolean), failing = limit.failing.map(plain).filter(Boolean);
      if (!expected.length) return "Choose at least one approved answer.";
      return expected.some((answer) => failing.includes(answer)) ? "An answer cannot be both approved and failing." : null;
    }
    case LimitRule.MicrobialCount:
      if (!limit.statedLimit.trim() || Number(limit.statedLimit) < 0) return "Enter the stated count as zero or more.";
      if (limit.maximumAcceptable.trim() && Number(limit.maximumAcceptable) < Number(limit.statedLimit)) return "The maximum acceptable count is below the stated count.";
      return /^cfu/i.test(limit.unit.trim()) ? null : "Choose the unit of the count, such as cfu/mL.";
    case LimitRule.Descriptive: return null;
  }
}
/** The first problem among the limits of a test, or null when all can be saved. */
export function limitsProblem(limits: readonly LimitDraft[], questions: readonly LimitQuestion[]): string | null {
  for (const limit of limits) { const problem = limitProblem(limit, questions); if (problem) return problem; }
  return new Set(limits.map((limit) => [limit.questionKey, limit.stage, limit.kind].join())).size < limits.length ? "Two limits of the same kind check the same question. Keep one." : null;
}

const withUnit = (value: string, unit: string) => { const symbol = unit.trim(); return !symbol ? value.trim() : symbol.startsWith("%") || symbol === "°" ? value.trim() + symbol : `${value.trim()} ${symbol}`; };
function boundsText(limit: LimitDraft): string {
  const min = limit.kind === LimitRule.Maximum ? "" : limit.minimum.trim(), max = limit.kind === LimitRule.Minimum ? "" : limit.maximum.trim();
  const lower = min ? `${limit.minimumExclusive ? "More than" : "NLT"} ${withUnit(min, limit.unit)}` : "", upper = max ? `${limit.maximumExclusive ? "Less than" : "NMT"} ${withUnit(max, limit.unit)}` : "";
  if (!lower || !upper) return lower || upper;
  return limit.minimumExclusive || limit.maximumExclusive ? `${lower} and ${upper}` : `${withUnit(min, limit.unit)} to ${withUnit(max, limit.unit)}`;
}
/** A finished limit as a specification states it. */
export function limitText(limit: LimitDraft): string {
  const tolerance = withUnit(limit.tolerance, limit.toleranceIsPercent ? "%" : limit.unit);
  switch (limit.kind) {
    case LimitRule.Target: return `${withUnit(limit.target, limit.unit)} ± ${tolerance}`;
    case LimitRule.DeviationFromAverage: return `Each within ± ${tolerance} of the average`;
    case LimitRule.EachUnit: return `Each unit ${boundsText(limit)}`;
    case LimitRule.Total: return `Total ${boundsText(limit)}`;
    case LimitRule.Presence: {
      const named = limit.organism.trim();
      const found = named ? `${limit.mustBePresent ? "Presence" : "Absence"} of ${named}` : limit.mustBePresent ? "Present" : "Absent";
      return limit.quantity.trim() ? `${found} in ${withUnit(limit.quantity, limit.quantityUnit)}` : found;
    }
    case LimitRule.ExpectedAnswer: return limit.expected.filter((answer) => answer.trim()).join(" or ");
    case LimitRule.Descriptive: return "Judged by a person";
    case LimitRule.MicrobialCount: return withUnit(limit.statedLimit, limit.unit) + (limit.maximumAcceptable.trim() ? ` (Maximum acceptable count = ${withUnit(limit.maximumAcceptable, limit.unit)})` : "");
    default: return boundsText(limit);
  }
}

/** A limit as the server takes it: only the settings its rule uses, so a value left over from another rule is not saved. */
export function limitBody(limit: LimitDraft, fieldId: string): DomainEntitiesFormsFormSectionLimit {
  const bounds = { ...(limit.kind === LimitRule.Maximum ? {} : { minimum: numberOf(limit.minimum), minimumExclusive: limit.minimumExclusive }), ...(limit.kind === LimitRule.Minimum ? {} : { maximum: numberOf(limit.maximum), maximumExclusive: limit.maximumExclusive }) };
  const tolerance = { tolerance: numberOf(limit.tolerance), toleranceIsPercent: limit.toleranceIsPercent };
  const listed = (values: readonly string[]) => values.map((value) => value.trim()).filter(Boolean);
  const settings: Record<LimitRule, Omit<DomainEntitiesFormsAcceptanceRule, "kind">> = {
    0: bounds, 1: bounds, 2: bounds, 3: { target: numberOf(limit.target), ...tolerance }, 4: tolerance, 5: bounds, 6: bounds,
    7: { mustBePresent: limit.mustBePresent, organism: limit.organism.trim() || null, quantity: numberOf(limit.quantity), quantityUnit: limit.quantityUnit.trim() || null },
    8: { expectedAnswers: listed(limit.expected), failingAnswers: listed(limit.failing) }, 9: {},
    10: { statedLimit: numberOf(limit.statedLimit), maximumAcceptable: numberOf(limit.maximumAcceptable) },
  };
  const source = limitSources.findIndex((entry) => entry.value === limit.source), stage = limitStages.findIndex((entry) => entry.value === limit.stage);
  return {
    formFieldId: fieldId,
    rule: { kind: limit.kind, ...settings[limit.kind], ...(usesUnit(limit.kind) ? { unit: limit.unit.trim() || null, decimalPlaces: numberOf(limit.decimalPlaces) } : {}),
      ...(limit.kind === LimitRule.DeviationFromAverage || limit.kind === LimitRule.EachUnit ? { requiredReadings: numberOf(limit.requiredReadings) } : {}), informationOnly: limit.informationOnly },
    appliesTo: stage === 1 ? 1 : stage === 2 ? 2 : 0,
    ...(source === 0 || source === 1 || source === 2 || source === 3 || source === 4 || source === 5 ? { source } : {}),
    edition: limit.edition.trim() || null, monograph: limit.monograph.trim() || null,
  };
}
/** The limits of a test in one string, to see whether an edit changed them. A question that is not saved yet counts as a change. */
export const limitsFingerprint = (limits: readonly LimitDraft[], questions: readonly LimitQuestion[]) =>
  JSON.stringify(limits.map((limit) => limitBody(limit, questions.find((question) => question.key === limit.questionKey)?.fieldId ?? limit.questionKey)));
