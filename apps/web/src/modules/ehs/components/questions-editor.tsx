import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useFieldArray, useWatch, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { compliance, hasOptions, questionTypeOption, questionTypes } from "../lib/inspections";
import type { ChecklistValues } from "../schemas/inspection-schema";

type Form = UseFormReturn<ChecklistValues>;
const types = questionTypes.map((item) => ({ value: String(item.value), label: item.label }));

function QuestionCard({ form, place, count, editable, onMove, onRemove }: { form: Form; place: number; count: number; editable: boolean; onMove: (to: number) => void; onRemove: () => void }) {
  const type = useWatch({ control: form.control, name: `questions.${place}.type` });
  const at = `questions.${place}` as const, disabled = !editable;
  const fields: WizardField<ChecklistValues>[] = [
    { type: InputTypes.TEXTAREA, name: `${at}.text`, label: `Question ${place + 1}`, required: true, rows: 2, disabled, className: "md:col-span-2" },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: `${at}.type`, label: "Answered with", required: true, options: types, disabled },
    { type: InputTypes.TEXT, name: `${at}.section`, label: "Section", disabled, placeholder: "For example: fire safety" },
    ...(type && hasOptions(Number(type.value)) ? [{ type: InputTypes.TEXTAREA, name: `${at}.options`, label: "Options", required: true, rows: 4, disabled, className: "md:col-span-2", description: "One on each line." }] satisfies WizardField<ChecklistValues>[] : []),
    { type: InputTypes.SWITCH, name: `${at}.required`, label: "Must be answered", disabled },
  ];
  return <li className="flex items-start gap-2 rounded-lg border p-3">
    <FormWizard form={form} fields={fields} className="min-w-0 flex-1 md:grid-cols-2" />
    {editable ? <div className="flex shrink-0 flex-col gap-0.5">
      <Button type="button" size="icon-sm" variant="ghost" aria-label={`Move question ${place + 1} up`} disabled={place === 0} onClick={() => onMove(place - 1)}><ArrowUp /></Button>
      <Button type="button" size="icon-sm" variant="ghost" aria-label={`Move question ${place + 1} down`} disabled={place === count - 1} onClick={() => onMove(place + 1)}><ArrowDown /></Button>
      <Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove question ${place + 1}`} disabled={count === 1} onClick={onRemove}><Trash2 /></Button>
    </div> : null}
  </li>;
}

export const newQuestion = (section = ""): ChecklistValues["questions"][number] => ({ questionId: null, section, text: "", type: questionTypeOption(compliance), options: "", required: true });

/** The questions in their order. A new one starts in the section of the last. */
export function QuestionsEditor({ form, editable }: { form: Form; editable: boolean }) {
  const questions = useFieldArray({ control: form.control, name: "questions", keyName: "key" });
  const error = form.formState.errors.questions as { message?: string; root?: { message?: string } } | undefined;
  const add = () => questions.append(newQuestion(form.getValues("questions").at(-1)?.section));
  return <section className="space-y-2">
    <h2 className="text-sm font-semibold">Questions ({questions.fields.length})</h2>
    <ol className="space-y-2">{questions.fields.map((field, place) => <QuestionCard key={field.key} form={form} place={place} count={questions.fields.length} editable={editable} onMove={(to) => questions.move(place, to)} onRemove={() => questions.remove(place)} />)}</ol>
    {error?.message ?? error?.root?.message ? <p role="alert" className="text-sm text-destructive">{error?.message ?? error?.root?.message}</p> : null}
    {editable ? <Button type="button" size="sm" variant="outline" disabled={questions.fields.length >= 200} onClick={add}><Plus />Add question</Button> : null}
  </section>;
}
