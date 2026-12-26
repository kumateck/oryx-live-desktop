import { z } from "zod";
import type { DomainEntitiesFormsSaveFormSectionLimitsRequest } from "@/shared/api/generated/analytical";
import { isQuestionType } from "@/shared/questions/question-types";
import { limitBody, limitDraft, limitSchema, limitsFingerprint, limitsProblem, newLimit, type LimitDraft, type LimitQuestion } from "./limit-draft";

const text = z.string().nullish().transform((value) => value?.trim() ? value.trim() : null);
const limits = z.array(z.object({ limit: limitSchema, text })).nullish().transform((value) => value ?? []);
const testSchema = z.object({
  formSectionId: z.string(), name: text, revision: z.number(), reason: text, savedBy: text, savedAt: text, templateLimits: limits, limits,
  questions: z.array(z.object({ formFieldId: z.string(), label: text, type: z.number(), options: z.array(z.string()).nullish(), microbialLimit: text })).nullish().transform((value) => value ?? []),
}).transform(({ questions, name, ...test }) => ({
  ...test, name: name ?? "Unnamed test",
  // A question with a microbial limit is judged by that limit, so no second one is offered for it.
  questions: questions.flatMap((question): LimitQuestion[] => question.microbialLimit || !isQuestionType(question.type) ? []
    : [{ key: question.formFieldId, fieldId: question.formFieldId, label: question.label ?? "Result", type: question.type, options: question.options ?? [] }]),
  microbialLimits: questions.flatMap((question) => question.microbialLimit ? [question.microbialLimit] : []),
}));
export const specificationLimitsSchema = z.object({ tests: z.array(testSchema).nullish().transform((value) => value ?? []) });
export type LimitedTest = z.infer<typeof testSchema>;
/** The specification's own limits while they are edited, by test. An empty list uses the template's. */
export type OwnLimits = Readonly<Record<string, readonly LimitDraft[]>>;

const drafts = (test: LimitedTest, saved: LimitedTest["limits"]) =>
  saved.map(({ limit }) => limitDraft(limit, (fieldId) => test.questions.find((question) => question.fieldId === fieldId)?.key));
export const ownLimits = (tests: readonly LimitedTest[]): OwnLimits => Object.fromEntries(tests.map((test) => [test.formSectionId, drafts(test, test.limits)]));
/** Where a changed test starts: the template's limits, or an empty limit when it has none that can be used here. */
export function startOwnLimits(test: LimitedTest): LimitDraft[] {
  const copied = drafts(test, test.templateLimits).filter((limit) => limit.questionKey);
  return copied.length ? copied : [newLimit(test.questions)];
}
export const printedLimits = (saved: LimitedTest["limits"]) => saved.flatMap((entry) => entry.text ? [entry.text] : []).join("; ");

/** The tests whose limits differ from the saved ones, as the server takes them, or the first problem with them. */
export function limitChanges(tests: readonly LimitedTest[], own: OwnLimits): { sections: DomainEntitiesFormsSaveFormSectionLimitsRequest[] } | { problem: string } {
  const sections: DomainEntitiesFormsSaveFormSectionLimitsRequest[] = [];
  for (const test of tests) {
    const next = own[test.formSectionId] ?? [];
    if (limitsFingerprint(next, test.questions) === limitsFingerprint(drafts(test, test.limits), test.questions)) continue;
    const problem = limitsProblem(next, test.questions);
    if (problem) return { problem: `${test.name}: ${problem}` };
    sections.push({ formSectionId: test.formSectionId, revision: test.revision, limits: next.map((limit) => limitBody(limit, limit.questionKey)) });
  }
  return { sections };
}
