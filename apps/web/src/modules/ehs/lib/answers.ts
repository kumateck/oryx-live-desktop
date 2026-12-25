import type { AnsweredQuestion, AnswersValues, Inspection } from "../schemas/inspection-schema";
import { dayDate, dayValue, showDay } from "./actions";
import { checkbox, compliance, complianceLabels, dateAnswer, dropdown, isFiled, singleChoice } from "./inspections";

type AnswerValues = AnswersValues["answers"][number];
const empty: AnswerValues = { text: "", day: null, choice: "", option: null, ticks: [], comment: "" };

export const answersOf = (inspection: Inspection): AnswersValues => ({ version: inspection.version, answers: inspection.questions.map((question) => {
  const { answer } = question, base = { ...empty, comment: question.comment ?? "" };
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
