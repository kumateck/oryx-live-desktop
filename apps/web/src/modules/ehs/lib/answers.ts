import type { UseFormReturn } from "react-hook-form";
import type { Audit } from "../schemas/audit-schema";
import type { AnsweredQuestion, AnswersValues, Inspection } from "../schemas/inspection-schema";
import { dayDate, dayValue, showDay } from "./actions";
import { checkbox, compliance, complianceLabels, dateAnswer, dropdown, isFiled, singleChoice } from "./inspections";

type AnswerValues = AnswersValues["answers"][number];
const empty: AnswerValues = { version: 0, text: "", day: null, choice: "", option: null, ticks: [], comment: "" };

export const answersOf = (inspection: Inspection): AnswersValues => ({ version: inspection.version, answers: inspection.questions.map((question) => {
  const { answer } = question, base = { ...empty, version: question.version, comment: question.comment ?? "" };
  switch (question.type) {
    case compliance: case singleChoice: return { ...base, choice: answer ?? "" };
    case dropdown: return { ...base, option: answer ? { value: answer, label: answer } : null };
    case checkbox: return { ...base, ticks: question.choices.map((item) => ({ value: item, label: item })) };
    case dateAnswer: return { ...base, day: answer ? dayDate(answer) : null };
    default: return isFiled(question.type) ? base : { ...base, text: answer ?? "" };
  }
}) });

/** One answer as the server takes it. */
export function sentAnswer(question: AnsweredQuestion, values: AnswerValues = empty) {
  const answer = question.type === compliance || question.type === singleChoice ? values.choice : question.type === dropdown ? values.option?.value : question.type === dateAnswer ? values.day && dayValue(values.day) : question.type === checkbox || isFiled(question.type) ? null : values.text.trim();
  return { questionId: question.id, answer: answer || null, choices: question.type === checkbox ? values.ticks.map((item) => item.value) : [], comment: values.comment.trim() || null };
}

const same = (question: AnsweredQuestion, one: AnswerValues | undefined, other: AnswerValues | undefined) => JSON.stringify(sentAnswer(question, one)) === JSON.stringify(sentAnswer(question, other));
/** The places of the answers that were changed here. */
export const changedPlaces = (questions: readonly AnsweredQuestion[], now: AnswersValues, before: AnswersValues) => questions.flatMap((question, place) => same(question, now.answers[place], before.answers[place]) ? [] : [place]);

/**
 * Brings what the others saved into the form without losing what is typed here. An answer that was changed here stays; when somebody else answered the
 * same question since, it also keeps its old version, so that saving it is refused until this person decides. With `theirs` those go back to what the others saved.
 * Returns what the changes here are now measured against.
 */
export function followAudit(form: UseFormReturn<AnswersValues>, before: AnswersValues, audit: Audit, theirs = false): AnswersValues {
  const now = form.getValues(), server = answersOf(audit);
  const typed = changedPlaces(audit.questions, now, before), overtaken = (place: number) => audit.questions[place] !== undefined && audit.questions[place].version > (before.answers[place]?.version ?? 0);
  const kept = typed.filter((place) => !(theirs && overtaken(place)));
  const base = { version: server.version, answers: server.answers.map((answer, place) => kept.includes(place) && overtaken(place) ? before.answers[place] ?? answer : answer) };
  form.reset(base);
  for (const place of kept) { const mine = now.answers[place]; if (mine) form.setValue(`answers.${place}`, { ...mine, version: base.answers[place]?.version ?? mine.version }, { shouldDirty: true }); }
  return base;
}

/** An answer in words. Files show on their own. */
export function shownAnswer({ type, answer, choices }: AnsweredQuestion): string | null {
  if (type === checkbox) return choices.join(", ") || null;
  if (answer === null) return null;
  return type === compliance ? complianceLabels[answer as keyof typeof complianceLabels] ?? answer : type === dateAnswer ? showDay(answer) : answer;
}

/** The questions under the heading of their section, in their order. `place` is the place in the whole inspection. */
export function bySection<T extends { section: string | null }>(questions: readonly T[]) {
  const parts: { section: string | null; questions: { question: T; place: number }[] }[] = [];
  questions.forEach((question, place) => {
    const last = parts.at(-1);
    if (last && last.section === question.section) last.questions.push({ question, place }); else parts.push({ section: question.section, questions: [{ question, place }] });
  });
  return parts;
}
