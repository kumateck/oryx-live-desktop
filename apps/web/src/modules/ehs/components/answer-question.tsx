import { useState } from "react";
import { MessageSquarePlus, PenLine } from "lucide-react";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/shared/auth/use-access";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { sentAnswer } from "../lib/answers";
import { checkbox, compliance, complianceLabels, dateAnswer, dropdown, isFiled, notCompliant, shortAnswer, signature, singleChoice } from "../lib/inspections";
import { fileKeys } from "../lib/reports";
import { problemOf, type AnsweredQuestion, type AnswersValues } from "../schemas/inspection-schema";
import { ReportFiles } from "./report-files";
import { SignDialog } from "./sign-dialog";

const compliances = Object.entries(complianceLabels).map(([value, label]) => ({ value, label }));

function fieldOf(question: AnsweredQuestion, place: number): WizardField<AnswersValues> {
  const label = `${place + 1}. ${question.text}`, { required } = question, options = question.options.map((item) => ({ value: item, label: item }));
  switch (question.type) {
    case compliance: return { type: InputTypes.RADIO, name: `answers.${place}.choice`, label, required, options: compliances };
    case singleChoice: return { type: InputTypes.RADIO, name: `answers.${place}.choice`, label, required, options };
    case dropdown: return { type: InputTypes.SELECT, mode: "single", source: "sync", name: `answers.${place}.option`, label, required, options, placeholder: "Choose one" };
    case checkbox: return { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: `answers.${place}.ticks`, label, required, options, placeholder: "Choose one or more" };
    case dateAnswer: return { type: InputTypes.DATE, name: `answers.${place}.day`, label, required };
    case shortAnswer: return { type: InputTypes.TEXT, name: `answers.${place}.text`, label, required };
    default: return { type: InputTypes.TEXTAREA, name: `answers.${place}.text`, label, required, rows: 3 };
  }
}

/** One question while it is answered. Files and signatures are sent at once; the rest goes with the form. `tried` shows what still keeps the inspection from being submitted. */
export function AnswerQuestion({ form, inspectionId, question, place, tried }: { form: UseFormReturn<AnswersValues>; inspectionId: string; question: AnsweredQuestion; place: number; tried: boolean }) {
  const { has } = useAccess();
  const values = useWatch({ control: form.control, name: `answers.${place}` });
  const [commenting, setCommenting] = useState(question.comment !== null), [signing, setSigning] = useState(false);
  const sent = sentAnswer(question, values), problem = tried ? problemOf(question, sent) : null;
  const mustExplain = question.type === compliance && sent.answer === notCompliant, comment = commenting || mustExplain;
  const clearable = !question.required && (question.type === compliance || question.type === singleChoice) && values.choice !== "";
  return <li className="space-y-2 py-4 first:pt-0 last:pb-0">
    {isFiled(question.type) ? <>
      <p className="break-words text-sm font-medium">{place + 1}. {question.text}{question.required ? <span className="text-destructive"> *</span> : null}</p>
      {question.type === signature && question.files.length === 0 ? (has(fileKeys.add) ? <Button type="button" size="sm" variant="outline" onClick={() => setSigning(true)}><PenLine />Sign</Button> : <p className="text-sm text-muted-foreground">You may not add files, so you cannot sign.</p>)
        : <ReportFiles owner="Inspection" recordId={inspectionId} questionId={question.id} askInjury={false} files={question.files} open addable={question.type !== signature} title={question.type === signature ? "Signature" : "Files"} />}
    </> : <FormWizard form={form} fields={[fieldOf(question, place)]} />}
    {comment ? <FormWizard form={form} fields={[{ type: InputTypes.TEXTAREA, name: `answers.${place}.comment`, label: mustExplain ? "What is not compliant?" : "Comment", required: mustExplain, rows: 2 }]} /> : null}
    <div className="flex flex-wrap gap-2">{comment ? null : <Button type="button" size="sm" variant="ghost" aria-label={`Comment on question ${place + 1}`} onClick={() => setCommenting(true)}><MessageSquarePlus />Comment</Button>}
      {clearable ? <Button type="button" size="sm" variant="ghost" aria-label={`Clear the answer to question ${place + 1}`} onClick={() => form.setValue(`answers.${place}.choice`, "", { shouldDirty: true })}>Clear answer</Button> : null}</div>
    {problem ? <p role="alert" className="text-sm text-destructive">{problem}</p> : null}
    {signing ? <SignDialog inspectionId={inspectionId} questionId={question.id} question={question.text} onClose={() => setSigning(false)} /> : null}
  </li>;
}
