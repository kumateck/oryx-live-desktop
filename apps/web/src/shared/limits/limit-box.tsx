import { useState } from "react";
import { ChevronDown, ChevronRight, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { checkable, checkQuestion, limitProblem, limitRules, limitSources, limitStages, limitText, limitsProblem, LimitRule, newLimit, rulesFor, usesUnit, type LimitDraft, type LimitMode, type LimitQuestion } from "./limit-draft";
import { LimitCheck, LimitInput, LimitSelect, LimitValueFields } from "./limit-fields";

/** The limit beside a test's name, so a test without one is seen while it is closed. */
export function LimitLabel({ section }: { section: LimitedTest }) {
  if (!section.limits.length) return <Badge variant="outline" className="text-muted-foreground">No limit set</Badge>;
  if (limitsProblem(section.limits, section.questions)) return <Badge variant="destructive">Limit not finished</Badge>;
  const text = section.limits.map(limitText).join("; ");
  return <Badge variant="secondary" className="max-w-60 shrink" title={text}><span className="truncate">{text}</span></Badge>;
}

/** A test with its limits: a section of a template, or a test of one specification. */
interface LimitedTest { questions: readonly LimitQuestion[]; limits: readonly LimitDraft[] }
const none = "none";
function LimitEditor({ limit, questions, disabled, onChange, onRemove }: { limit: LimitDraft; questions: readonly LimitQuestion[]; disabled: boolean; onChange: (next: LimitDraft) => void; onRemove: () => void }) {
  const [more, setMore] = useState(false);
  const question = questions.find((entry) => entry.key === limit.questionKey);
  const rules = question ? rulesFor(question.type) : [];
  const choices = limitRules.filter((rule) => rules.includes(rule.value) || rule.value === limit.kind);
  const problem = limitProblem(limit, questions);
  const change = (next: Partial<LimitDraft>) => onChange({ ...limit, ...next });
  const bounded = limit.kind === LimitRule.Range || limit.kind === LimitRule.EachUnit || limit.kind === LimitRule.Total;
  return <div className="space-y-3 rounded-md border bg-card p-3">
    <div className="flex items-end gap-3">
      <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
        <LimitSelect label="Limit rule" value={String(limit.kind)} options={choices.map((rule) => ({ value: String(rule.value), label: rule.label }))} disabled={disabled || !question}
          onChange={(value) => { const rule = limitRules.find((entry) => String(entry.value) === value); if (rule) change({ kind: rule.value }); }} />
        <LimitSelect label="Checks the answer to" value={question?.key ?? ""} placeholder="Choose a question" options={questions.filter(checkable).map((entry) => ({ value: entry.key, label: entry.label }))} disabled={disabled}
          onChange={(value) => { const next = questions.find((entry) => entry.key === value); if (next) onChange(checkQuestion(limit, next)); }} />
      </div>
      {disabled ? null : <Button type="button" size="icon-sm" variant="ghost" aria-label="Remove limit" onClick={onRemove}><Trash2 className="text-destructive" /></Button>}
    </div>
    <p className="text-xs text-muted-foreground">{limitRules.find((rule) => rule.value === limit.kind)?.hint}</p>
    <LimitValueFields limit={limit} question={question} disabled={disabled} onChange={change} />
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
      <p aria-live="polite" className={problem ? "text-destructive" : ""}>{problem ?? `Complies when: ${limitText(limit)}`}</p>
      <Button type="button" size="sm" variant="ghost" aria-expanded={more} onClick={() => setMore(!more)}>{more ? <ChevronDown /> : <ChevronRight />}More settings</Button>
    </div>
    {more ? <div className="space-y-3 border-t pt-3">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <LimitSelect label="Applies to" value={limit.stage} options={limitStages} disabled={disabled} onChange={(stage) => change({ stage })} />
        <LimitSelect label="Source" value={limit.source || none} options={[{ value: none, label: "Not stated" }, ...limitSources]} disabled={disabled} onChange={(source) => change({ source: source === none ? "" : source })} />
        <LimitInput label="Edition" value={limit.edition} placeholder="e.g. 2026" disabled={disabled} onChange={(edition) => change({ edition: edition.slice(0, 50) })} />
        <LimitInput label="Monograph" value={limit.monograph} disabled={disabled} onChange={(monograph) => change({ monograph })} />
        {usesUnit(limit.kind) ? <LimitInput number label="Round results to (decimals)" value={limit.decimalPlaces} placeholder="As recorded" disabled={disabled} onChange={(decimalPlaces) => change({ decimalPlaces })} /> : null}
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {bounded || limit.kind === LimitRule.Minimum ? <LimitCheck checked={limit.minimumExclusive} disabled={disabled} onChange={(minimumExclusive) => change({ minimumExclusive })}>A result equal to the lowest value fails</LimitCheck> : null}
        {bounded || limit.kind === LimitRule.Maximum ? <LimitCheck checked={limit.maximumExclusive} disabled={disabled} onChange={(maximumExclusive) => change({ maximumExclusive })}>A result equal to the highest value fails</LimitCheck> : null}
        <LimitCheck checked={limit.informationOnly} disabled={disabled} onChange={(informationOnly) => change({ informationOnly })}>Report the result without judging it</LimitCheck>
      </div>
    </div> : null}
  </div>;
}

/** The acceptance limits of a test: they state when a result complies. `note` says what prints. */
export function LimitBox({ section, mode, note = "States when a result complies. The specification text above still prints.", onChange }: { note?: string; section: LimitedTest; mode: Exclude<LimitMode, "hidden">; onChange: (limits: LimitDraft[]) => void }) {
  const disabled = mode === "read";
  const possible = section.questions.some(checkable);
  const { limits, questions } = section;
  const pair = limits.length > 1 && limits.every((limit) => !limitProblem(limit, questions)) ? limitsProblem(limits, questions) : null;
  return <section aria-label="Acceptance limit" className="space-y-3 rounded-lg border bg-muted/30 p-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div><h3 className="text-sm font-medium">Acceptance limit</h3><p className="text-xs text-muted-foreground">{note}</p></div>
      {disabled ? null : <Button type="button" size="sm" variant="outline" disabled={!possible} onClick={() => onChange([...limits, newLimit(questions, limits)])}><Plus />{limits.length ? "Add another limit" : "Set limit"}</Button>}
    </div>
    {!possible && !limits.length ? <p className="text-xs text-muted-foreground">Add a question whose answer can be checked, then set the limit.</p> : null}
    {limits.map((limit) => <LimitEditor key={limit.key} limit={limit} questions={questions} disabled={disabled}
      onChange={(next) => onChange(limits.map((entry) => entry.key === next.key ? next : entry))} onRemove={() => onChange(limits.filter((entry) => entry.key !== limit.key))} />)}
    {pair ? <p role="alert" className="text-xs text-destructive">{pair}</p> : limits.length > 1 ? <p className="text-xs text-muted-foreground">A result must meet every limit of its stage.</p> : null}
  </section>;
}
