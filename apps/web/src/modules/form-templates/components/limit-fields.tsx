import { useId, type ReactNode } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cfuUnits, organisms, quantityUnits } from "@/shared/microbial/microbial-values";
import { isChoiceQuestion } from "@/shared/questions/question-types";
import { LimitRule, limitUnits, usesUnit, type LimitDraft } from "../lib/limit-draft";
import type { TemplateQuestion } from "../lib/template-model";

type Change = (next: Partial<LimitDraft>) => void;
interface FieldsProps { limit: LimitDraft; question: TemplateQuestion | undefined; disabled: boolean; onChange: Change }

export function LimitSelect({ label, value, options, placeholder, disabled, onChange }: {
  label: string; value: string; options: readonly { value: string; label: string }[]; placeholder?: string; disabled: boolean; onChange: (value: string) => void;
}) {
  const id = useId();
  return <div className="min-w-0 space-y-1"><Label htmlFor={id} className="text-xs">{label}</Label>
    <Select value={value} onValueChange={onChange} disabled={disabled}><SelectTrigger id={id} className="w-full min-w-0"><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>{options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent></Select></div>;
}
/** A short entry. `suggestions` are offered while typing; anything else can still be typed. */
export function LimitInput({ label, value, disabled, onChange, placeholder, number = false, suggestions }: {
  label: string; value: string; disabled: boolean; onChange: (value: string) => void; placeholder?: string; number?: boolean; suggestions?: readonly string[];
}) {
  const id = useId();
  return <div className="min-w-0 space-y-1"><Label htmlFor={id} className="text-xs">{label}</Label>
    <Input id={id} value={value} disabled={disabled} placeholder={placeholder} inputMode={number ? "decimal" : undefined} autoComplete="off" maxLength={number ? 30 : 100} list={suggestions ? `${id}-list` : undefined} onChange={(event) => onChange(event.target.value)} />
    {suggestions ? <datalist id={`${id}-list`}>{suggestions.map((entry) => <option key={entry} value={entry} />)}</datalist> : null}</div>;
}
export function LimitCheck({ checked, disabled, onChange, children }: { checked: boolean; disabled: boolean; onChange: (checked: boolean) => void; children: ReactNode }) {
  const id = useId();
  return <div className="flex items-center gap-2"><Checkbox id={id} checked={checked} disabled={disabled} onCheckedChange={(value) => onChange(value === true)} /><Label htmlFor={id} className="text-xs font-normal">{children}</Label></div>;
}

const answerChoices = [{ value: "approved", label: "Approved" }, { value: "failing", label: "Fails" }, { value: "person", label: "A person decides" }] as const;
const lines = (value: string) => value.split("\n");

function AnswerFields({ limit, question, disabled, onChange }: FieldsProps) {
  const id = useId();
  if (question && isChoiceQuestion(question.type)) return <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{question.options.map((option) => <LimitSelect key={option} label={option} disabled={disabled} options={answerChoices}
    value={limit.expected.includes(option) ? "approved" : limit.failing.includes(option) ? "failing" : "person"}
    onChange={(value) => onChange({ expected: [...limit.expected.filter((entry) => entry !== option), ...(value === "approved" ? [option] : [])], failing: [...limit.failing.filter((entry) => entry !== option), ...(value === "failing" ? [option] : [])] })} />)}</div>;
  return <div className="grid gap-3 sm:grid-cols-2">
    <div className="space-y-1"><Label htmlFor={`${id}-expected`} className="text-xs">Approved answers, one per line</Label><Textarea id={`${id}-expected`} rows={2} disabled={disabled} value={limit.expected.join("\n")} placeholder={"White\nOff-white"} onChange={(event) => onChange({ expected: lines(event.target.value) })} /></div>
    <div className="space-y-1"><Label htmlFor={`${id}-failing`} className="text-xs">Answers that fail, one per line</Label><Textarea id={`${id}-failing`} rows={2} disabled={disabled} value={limit.failing.join("\n")} onChange={(event) => onChange({ failing: lines(event.target.value) })} /></div>
  </div>;
}

/** The values a rule needs, and only those. */
export function LimitValueFields(props: FieldsProps) {
  const { limit, disabled, onChange } = props;
  const value = (label: string, name: "minimum" | "maximum" | "target" | "tolerance" | "requiredReadings" | "statedLimit" | "maximumAcceptable" | "quantity") =>
    <LimitInput number label={label} value={limit[name]} disabled={disabled} onChange={(next) => onChange({ [name]: next })} />;
  const unit = usesUnit(limit.kind) ? <LimitInput label="Unit symbol" value={limit.unit} disabled={disabled} placeholder="e.g. %" suggestions={limit.kind === LimitRule.MicrobialCount ? cfuUnits : limitUnits} onChange={(next) => onChange({ unit: next.slice(0, 40) })} /> : null;
  const lowest = limit.kind === LimitRule.Range || limit.kind === LimitRule.Minimum || limit.kind === LimitRule.EachUnit || limit.kind === LimitRule.Total;
  const highest = limit.kind === LimitRule.Range || limit.kind === LimitRule.Maximum || limit.kind === LimitRule.EachUnit || limit.kind === LimitRule.Total;
  const spread = limit.kind === LimitRule.Target || limit.kind === LimitRule.DeviationFromAverage;
  if (limit.kind === LimitRule.ExpectedAnswer) return <AnswerFields {...props} />;
  if (limit.kind === LimitRule.Descriptive) return <p className="text-xs text-muted-foreground">Only a person can judge this test. The decision the analyst records is used.</p>;
  return <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
    {limit.kind === LimitRule.Presence ? <>
      <LimitSelect label="It must be" value={limit.mustBePresent ? "present" : "absent"} options={[{ value: "absent", label: "Absent" }, { value: "present", label: "Present" }]} disabled={disabled} onChange={(next) => onChange({ mustBePresent: next === "present" })} />
      <LimitInput label="Of what" value={limit.organism} placeholder="e.g. Escherichia coli" suggestions={organisms.map((entry) => entry.label)} disabled={disabled} onChange={(organism) => onChange({ organism })} />
      {value("Quantity tested", "quantity")}
      <LimitInput label="Quantity unit" value={limit.quantityUnit} placeholder="e.g. g" suggestions={quantityUnits} disabled={disabled} onChange={(next) => onChange({ quantityUnit: next.slice(0, 20) })} /></> : null}
    {limit.kind === LimitRule.MicrobialCount ? <>{value("Stated count", "statedLimit")}{value("Maximum acceptable count", "maximumAcceptable")}</> : null}
    {limit.kind === LimitRule.EachUnit || limit.kind === LimitRule.DeviationFromAverage ? value("Units tested", "requiredReadings") : null}
    {lowest ? value("Lowest value", "minimum") : null}
    {highest ? value("Highest value", "maximum") : null}
    {limit.kind === LimitRule.Target ? value("Target", "target") : null}
    {spread ? <>{value("Tolerance ±", "tolerance")}
      <LimitSelect label="Tolerance is in" value={limit.toleranceIsPercent ? "percent" : "unit"} options={[{ value: "percent", label: limit.kind === LimitRule.Target ? "% of the target" : "% of the average" }, { value: "unit", label: limit.unit.trim() || "The unit" }]} disabled={disabled} onChange={(next) => onChange({ toleranceIsPercent: next === "percent" })} /></> : null}
    {unit}
  </div>;
}
