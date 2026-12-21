import { answerFilled, storedToAnswer, type AnswerValue } from "@/shared/form-response/answers";
import type { AnswerForm, FormField, FormSection } from "@/shared/form-response/form-model";
import type { StoredAnswers } from "@/shared/form-response/use-answer-form";
import { isChoiceQuestion, isMicrobialQuestion, QuestionType } from "@/shared/questions/question-types";

const plain = (value: string) => value.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").trim().toLowerCase();
interface Placed { section: FormSection; field: FormField }
const placed = (sections: readonly FormSection[]): Placed[] => sections.flatMap((section) => section.fields.map((field) => ({ section, field })));

const microbialSection = 1;
export const isChemical = ({ section, field }: Placed) => section.analysisType !== microbialSection && !isMicrobialQuestion(field.question.type);

/** The one bulk question that is the same as a finished question, or null when there is none or more than one could be. */
function matching(target: Placed, bulk: readonly Placed[], finished: readonly Placed[]): Placed | null {
  const only = (same: (entry: Placed) => boolean) => {
    const found = bulk.filter(same);
    return found.length === 1 && finished.filter(same).length === 1 ? found[0] ?? null : null;
  };
  const section = plain(target.section.name);
  const question = (entry: Placed) => entry.field.question.type === target.field.question.type
    && (target.field.question.id !== null && entry.field.question.id === target.field.question.id || plain(entry.field.question.label) === plain(target.field.question.label));
  return only((entry) => question(entry) && plain(entry.section.name) === section)
    ?? only((entry) => target.field.question.id !== null && entry.field.question.id === target.field.question.id);
}

export interface BulkAnswer { fieldId: string; test: string; label: string; value: AnswerValue }
export interface BulkSkipped { fieldId: string; test: string; label: string; reason: string }

/**
 * The answers of a bulk worksheet that can be put into a finished worksheet of the same batch, for the chemical
 * questions on both. Nothing is saved here: the analyst checks the values and saves them as usual.
 */
export function bulkAnswers(bulkForm: AnswerForm, stored: StoredAnswers, finishedForm: AnswerForm, mine: ReadonlySet<string>): { load: BulkAnswer[]; skipped: BulkSkipped[] } {
  const bulk = placed(bulkForm.sections).filter(isChemical);
  const finished = placed(finishedForm.sections).filter(isChemical);
  const load: BulkAnswer[] = [];
  const skipped: BulkSkipped[] = [];
  for (const target of finished.filter((entry) => mine.has(entry.field.id))) {
    const { field, section } = target;
    const base = { fieldId: field.id, test: section.name, label: field.question.label };
    const skip = (reason: string) => { skipped.push({ ...base, reason }); };
    const type = field.question.type;
    if (type === QuestionType.FileUpload || type === QuestionType.Signature) { skip("Files and signatures must be added again."); continue; }
    const source = matching(target, bulk, finished);
    if (!source) { skip("This question is not on the bulk worksheet."); continue; }
    // Readings only mean the same thing under the same formula or table.
    if ((type === QuestionType.Formula || type === QuestionType.Table) && source.field.question.options[0] !== field.question.options[0]) {
      skip(type === QuestionType.Formula ? "The bulk worksheet used a different formula." : "The bulk worksheet used a different table."); continue;
    }
    const value = storedToAnswer(stored.get(source.field.id)?.value, type, field.question.options);
    if (!answerFilled(value, type)) { skip("The bulk worksheet has no answer."); continue; }
    if (isChoiceQuestion(type)) {
      const chosen = (Array.isArray(value) ? value : [value]).map((entry: unknown) => plain(typeof entry === "string" ? entry : entry && typeof entry === "object" && "value" in entry ? String(entry.value) : ""));
      const choices = new Set(field.question.options.map(plain));
      if (!chosen.every((entry) => choices.has(entry))) { skip("The bulk answer is not a choice on this worksheet."); continue; }
    }
    load.push({ ...base, value });
  }
  return { load, skipped };
}
