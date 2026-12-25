import { ListPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AttachmentOpener } from "@/shared/attachments/attachment-opener";
import { useEhsFile } from "../api/report-api";
import { bySection, shownAnswer } from "../lib/answers";
import { notCompliant } from "../lib/inspections";
import type { AnsweredQuestion } from "../schemas/inspection-schema";

/** The answers to read. With `onFinding` the EHS team records what follows from one. */
export function InspectionAnswers({ questions, onFinding }: { questions: readonly AnsweredQuestion[]; onFinding?: ((questionId: string) => void) | undefined }) {
  const fileOf = useEhsFile();
  return <div className="space-y-4">{bySection(questions).map((part) => <section key={part.questions[0]?.place ?? 0} className="ui-card border bg-card">
    {part.section ? <h2 className="mb-2 text-sm font-semibold">{part.section}</h2> : null}
    <ol className="divide-y">{part.questions.map(({ question, place }) => { const shown = shownAnswer(question); return <li key={question.id} className="flex flex-wrap items-start justify-between gap-2 py-3 text-sm">
      <div className="min-w-0 flex-1 space-y-1"><p className="break-words font-medium">{place + 1}. {question.text}</p>
        {question.answer === notCompliant ? <Badge variant="destructive">{shown}</Badge> : shown ? <p className="whitespace-pre-wrap break-words">{shown}</p> : question.files.length ? null : <p className="text-muted-foreground">Not answered</p>}
        {question.files.length ? <ul className="flex flex-wrap gap-x-4 gap-y-1">{question.files.map((file) => <li key={file.id}><AttachmentOpener file={fileOf(file)} /></li>)}</ul> : null}
        {question.comment ? <p className="whitespace-pre-wrap break-words text-muted-foreground">Comment: {question.comment}</p> : null}</div>
      {onFinding ? <Button type="button" size="sm" variant="ghost" aria-label={`Add a finding from question ${place + 1}`} onClick={() => onFinding(question.id)}><ListPlus />Add finding</Button> : null}
    </li>; })}</ol></section>)}</div>;
}
