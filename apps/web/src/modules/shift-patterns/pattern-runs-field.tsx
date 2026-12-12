import { useMemo } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useController, useFormState } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { shiftApi, shiftAudit, shiftTypeRowsSchema } from "@/modules/shift-types/shifts";
import type { CustomFieldProps } from "@/shared/forms/form-wizard";
import { dayOff, type PatternRun } from "@/shared/shifts/pattern";
import type { PatternFormValues } from "./pattern-form";

/** The pattern as people say it: so many days of a shift, so many off, and round again. */
export default function PatternRunsField({ id, control, disabled, describedBy, invalid }: CustomFieldProps<PatternFormValues>) {
  const { field } = useController({ control, name: "runs" });
  const runs = field.value;
  const update = (index: number, run: PatternRun) => field.onChange(runs.map((item, position) => position === index ? run : item));
  const { errors } = useFormState({ control, name: "runs" });
  const types = shiftApi.useGetApiV1ShiftTypeQuery({ ...shiftAudit.types, page: 1, pageSize: 500 });
  const options = useMemo(() => {
    const parsed = shiftTypeRowsSchema.safeParse(types.data?.data ?? []);
    return [{ value: dayOff, label: "Day off" }, ...(parsed.success ? parsed.data.map((type) => ({ value: type.id, label: `${type.name} · ${type.startTime}–${type.endTime}` })) : [])];
  }, [types.data]);
  const length = runs.reduce((sum, run) => sum + (Number.isFinite(run.days) ? run.days : 0), 0);
  return <div id={id} role="group" aria-describedby={describedBy} aria-invalid={invalid} className="space-y-2">
    {types.error ? <p role="alert" className="text-sm text-destructive">The shift types could not be loaded. Close and try again.</p> : null}
    <ol className="space-y-2">
      {runs.map((run, index) => {
        const problem = errors.runs?.[index]?.shift?.message ?? errors.runs?.[index]?.days?.message;
        return <li key={index} className="space-y-1">
          <div className="flex items-center gap-2">
            <Input type="number" min={1} inputMode="numeric" aria-label={`Days in part ${index + 1}`} className="w-20 shrink-0" disabled={disabled} value={Number.isFinite(run.days) ? run.days : ""}
              onChange={(event) => update(index, { ...run, days: event.target.valueAsNumber })} />
            <span className="shrink-0 text-sm text-muted-foreground">days of</span>
            <Select disabled={disabled} value={run.shift?.value ?? ""} onValueChange={(value) => update(index, { ...run, shift: options.find((option) => option.value === value) ?? null })}>
              <SelectTrigger aria-label={`Shift in part ${index + 1}`} className="min-w-0 flex-1"><SelectValue placeholder={types.isLoading ? "Loading shift types…" : "Select a shift or a day off"} /></SelectTrigger>
              <SelectContent>{options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
            </Select>
            <Button type="button" variant="ghost" size="icon" aria-label={`Remove part ${index + 1}`} disabled={disabled || runs.length === 1} onClick={() => field.onChange(runs.filter((_, position) => position !== index))}><Trash2 /></Button>
          </div>
          {problem ? <p role="alert" className="text-sm text-destructive">{problem}</p> : null}
        </li>;
      })}
    </ol>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => field.onChange([...runs, { shift: null, days: 1 }])}><Plus />Add days</Button>
      <p className="text-sm text-muted-foreground">Repeats every {length} {length === 1 ? "day" : "days"}</p>
    </div>
  </div>;
}
