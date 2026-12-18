import { TriangleAlert } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { coaUnitLabels, CoaUnit, defaultOutputChoice, pendingRevisionMessage, printedOutputs, type CoaReportingField, type OutputChoice } from "./coa-reporting";

const usual = "usual";

/**
 * The outputs of one formula test that print on the certificate, and the output compared with the specification,
 * converted to the specification's unit. Read-only until the dialog is editing.
 */
export function CoaOutputChoice({ field, choice, editing, onChange }: {
  field: CoaReportingField; choice: OutputChoice | null; editing: boolean; onChange: (choice: OutputChoice) => void;
}) {
  const pending = pendingRevisionMessage(field);
  const warning = pending ? <p role="status" className="flex items-start gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-1.5 text-xs">
    <TriangleAlert aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-amber-600 dark:text-amber-400" /><span>{pending}</span></p> : null;
  if (field.outputsError) return <div className="space-y-2 pl-3">{warning}<p className="text-xs text-muted-foreground">Outputs unavailable: {field.outputsError}</p></div>;
  // A test that is not a formula, or a formula with one output, has nothing to choose.
  if (field.outputs.length === 0 || (field.outputs.length < 2 && !editing && !choice)) return warning;
  const current = choice ?? defaultOutputChoice;
  const printed = printedOutputs(field, current);
  const label = field.questionLabel ?? "result";
  const toggle = (key: string, on: boolean) => {
    const keys = field.outputs.map((output) => output.key).filter((item) => item === key ? on : printed.includes(item));
    const compared = current.comparedOutputKey && keys.includes(current.comparedOutputKey) ? current.comparedOutputKey : null;
    onChange({ ...current, reportedOutputKeys: keys, comparedOutputKey: compared, comparedUnit: compared ? current.comparedUnit : CoaUnit.AsRecorded });
  };
  return <div className="space-y-2 rounded-md bg-muted/40 p-2 pl-3 text-xs">
    {warning}
    <fieldset className="space-y-1">
      <legend className="text-muted-foreground">Outputs printed on the COA{field.outputsRevision
        ? <span className="ml-1 text-muted-foreground/80">· from formula revision {field.outputsRevision}</span> : null}</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-1">{field.outputs.map((output) => {
        const id = `coa-output-${field.formFieldId}-${output.key}`;
        return <span key={output.key} className="flex items-center gap-1.5">
          <Checkbox id={id} checked={printed.includes(output.key)} disabled={!editing} onCheckedChange={(checked) => toggle(output.key, checked === true)} />
          <Label htmlFor={id} className="text-xs font-normal">{output.label ?? output.key}{output.unit ? ` (${output.unit})` : ""}</Label>
        </span>;
      })}</div>
    </fieldset>
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-muted-foreground">Compared with the specification</span>
      <Select value={current.comparedOutputKey ?? usual} disabled={!editing}
        onValueChange={(value) => onChange({ ...current, comparedOutputKey: value === usual ? null : value, comparedUnit: value === usual ? CoaUnit.AsRecorded : current.comparedUnit })}>
        <SelectTrigger size="sm" className="w-auto min-w-40 text-xs" aria-label={`Output of ${label} compared with the specification`}><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value={usual}>Usual result</SelectItem>
          {field.outputs.filter((output) => printed.includes(output.key)).map((output) => <SelectItem key={output.key} value={output.key}>{output.label ?? output.key}</SelectItem>)}
        </SelectContent>
      </Select>
      {current.comparedOutputKey ? <Select value={String(current.comparedUnit)} disabled={!editing}
        onValueChange={(value) => onChange({ ...current, comparedUnit: Number(value) === CoaUnit.GramsToMilligrams ? CoaUnit.GramsToMilligrams
          : Number(value) === CoaUnit.MilligramsToGrams ? CoaUnit.MilligramsToGrams : CoaUnit.AsRecorded })}>
        <SelectTrigger size="sm" className="w-auto min-w-40 text-xs" aria-label={`Unit of ${label} compared with the specification`}><SelectValue /></SelectTrigger>
        <SelectContent>{Object.values(CoaUnit).map((unit) => <SelectItem key={unit} value={String(unit)}>{coaUnitLabels[unit]}</SelectItem>)}</SelectContent>
      </Select> : null}
    </div>
  </div>;
}
