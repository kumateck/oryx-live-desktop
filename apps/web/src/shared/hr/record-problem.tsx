import { Button } from "@/components/ui/button";
import { PageHeader } from "@/shared/navigation/page-header";

/** Shown in place of a record that could not be read. */
export function RecordProblem({ title, list, message, onRetry }: { title: string; list: { label: string; to: string }; message: string; onRetry?: (() => void) | undefined }) {
  return <section className="page-fill"><PageHeader title={title} crumbs={[list, { label: title }]} />
    <div role="alert" className="space-y-3"><p>{message}</p>{onRetry ? <Button type="button" variant="outline" onClick={onRetry}>Retry</Button> : null}</div></section>;
}

/** A titled block of text in a record. */
export function RecordText({ title, text }: { title: string; text: string | null }) {
  return <section aria-label={title} className="min-w-0 space-y-1"><h2 className="text-sm font-semibold">{title}</h2><p className="whitespace-pre-wrap break-words text-sm">{text ?? "Nothing recorded"}</p></section>;
}
