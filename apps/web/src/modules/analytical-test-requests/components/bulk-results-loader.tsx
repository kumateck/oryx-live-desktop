import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { answerFilled, answerFingerprint } from "@/shared/form-response/answers";
import { formFields, type AnswerForm } from "@/shared/form-response/form-model";
import { formatDate } from "@/shared/format/dates";
import type { TestEntryPrefill } from "@/shared/qc/test-entry";
import { RichTextView } from "@/shared/rich-text/rich-text-view";
import { useBulkResults, type BulkWorksheet } from "../hooks/use-bulk-results";
import { bulkAnswers } from "../lib/bulk-results";

const finishedStage = 2;
const count = (total: number) => `${String(total)} ${total === 1 ? "answer" : "answers"}`;

/** Fills a finished worksheet with the chemical inputs of the same batch's checked bulk worksheet, for the analyst to check and save. */
export function BulkResultsLoader({ atr, form, mine, controls }: { atr: { stage: number | null; bmrId: string | null } | null; form: AnswerForm; mine: ReadonlySet<string>; controls: TestEntryPrefill }) {
  const bulk = useBulkResults(atr?.bmrId ?? null);
  const [found, setFound] = useState<BulkWorksheet | null>(null);
  const [message, setMessage] = useState("");
  if (atr?.stage !== finishedStage) return null;

  const open = async () => {
    setMessage("");
    const result = await bulk.find();
    if ("error" in result) setMessage(result.error); else setFound(result);
  };
  const { load, skipped } = found ? bulkAnswers(found.form, found.stored, form, mine) : { load: [], skipped: [] };
  const types = new Map(formFields(form).map((field) => [field.id, field.question.type] as const));
  // Answers already entered that the bulk value would change.
  const replaced = load.filter(({ fieldId, value }) => {
    const type = types.get(fieldId);
    const entered = controls.values[fieldId];
    return type !== undefined && answerFilled(entered, type) && answerFingerprint(entered, type) !== answerFingerprint(value, type);
  });
  const apply = (answers: typeof load) => {
    controls.apply(answers);
    setFound(null);
    toast.success(`${count(answers.length)} loaded. Check them, then save.`);
  };
  const kept = load.filter((answer) => !replaced.includes(answer));

  return <div className="flex flex-wrap items-center justify-end gap-2">
    {message ? <p role="alert" className="min-w-0 flex-1 text-sm text-destructive">{message}</p> : null}
    <Button type="button" size="sm" variant="outline" disabled={controls.disabled || bulk.loading} onClick={() => void open()}>{bulk.loading ? <><Spinner />Loading…</> : "Load bulk results"}</Button>
    {found ? <Dialog open onOpenChange={(next) => { if (!next) setFound(null); }}><DialogContent className="sm:max-w-2xl">
      <DialogHeader><DialogTitle>Load bulk results</DialogTitle>
        <DialogDescription>{[found.arNumber ? `Bulk test ${found.arNumber}` : "Bulk test", `checked ${formatDate(found.checkedAt) ?? ""}`.trim()].join(", ")}. Nothing is saved until you save it on the worksheet.</DialogDescription></DialogHeader>
      <DialogBody><div className="space-y-4 text-sm">
        <Answers title={`To load (${String(load.length)})`} rows={load.map((answer) => ({ ...answer, note: replaced.includes(answer) ? "Replaces your answer" : "" }))} />
        {skipped.length ? <Answers title={`To enter yourself (${String(skipped.length)})`} rows={skipped.map((answer) => ({ ...answer, note: answer.reason }))} /> : null}
      </div></DialogBody>
      <DialogFooter><Button type="button" variant="outline" onClick={() => setFound(null)}>Cancel</Button>
        {replaced.length && kept.length ? <Button type="button" variant="outline" onClick={() => apply(kept)}>Keep my answers</Button> : null}
        <Button type="button" disabled={load.length === 0} onClick={() => apply(load)}>{replaced.length ? `Load and replace ${String(replaced.length)}` : "Load results"}</Button></DialogFooter>
    </DialogContent></Dialog> : null}
  </div>;
}

function Answers({ title, rows }: { title: string; rows: readonly { fieldId: string; test: string; label: string; note: string }[] }) {
  return <section><h3 className="mb-1 font-semibold">{title}</h3>
    {rows.length ? <ul className="divide-y rounded-md border">{rows.map((row) => <li key={row.fieldId} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-3 py-2">
      <span className="min-w-0 break-words"><RichTextView html={row.test} className="inline font-medium" /> <span className="text-muted-foreground">{row.label}</span></span>
      {row.note ? <span className="text-xs text-muted-foreground">{row.note}</span> : null}</li>)}</ul> : <p className="text-muted-foreground">None of your questions are on the bulk worksheet.</p>}
  </section>;
}
