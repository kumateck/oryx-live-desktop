/** A longer text of a record under its own heading. */
export function Words({ title, text }: { title: string; text: string | null }) {
  return <section className="ui-card border bg-card"><h2 className="mb-2 text-sm font-semibold">{title}</h2><p className={`whitespace-pre-wrap break-words text-sm ${text ? "" : "text-muted-foreground"}`}>{text ?? "–"}</p></section>;
}
