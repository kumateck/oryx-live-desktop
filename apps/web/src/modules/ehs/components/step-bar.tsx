import { Check, CircleAlert, EyeOff } from "lucide-react";
import { cn } from "cn";
import { stateWords, type Step, type StepId, type StepState } from "../lib/recording-steps";

const marks: Partial<Record<StepState, typeof Check>> = { done: Check, needed: CircleAlert, hidden: EyeOff };

/** The steps with how far each one is. Every step is a button, so the keyboard reaches them in order. */
export function StepBar({ steps, active, states, onSelect }: { steps: readonly Step[]; active: StepId; states: Record<StepId, StepState>; onSelect: (id: StepId) => void }) {
  return <nav aria-label="Steps"><ol className={cn("grid grid-cols-2 gap-2", steps.length === 7 ? "sm:grid-cols-4 xl:grid-cols-7" : "sm:grid-cols-3 xl:grid-cols-6")}>{steps.map((step, place) => {
    const state = states[step.id], Mark = marks[state], current = step.id === active;
    return <li key={step.id} className="min-w-0"><button type="button" aria-current={current ? "step" : undefined} disabled={state === "later"} onClick={() => onSelect(step.id)}
      className={cn("flex h-full w-full min-w-0 items-center gap-2 rounded-lg border bg-card px-2.5 py-2 text-left focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-60", current ? "border-primary bg-primary/5" : "enabled:hover:bg-muted/50")}>
      <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-full border text-xs font-semibold", state === "done" ? "border-primary bg-primary text-primary-foreground" : state === "needed" ? "border-destructive text-destructive" : "text-muted-foreground")}>{Mark ? <Mark className="size-3.5" /> : place + 1}</span>
      <span className="min-w-0"><span className="block text-sm font-medium">{step.label}</span><span className="block text-xs text-muted-foreground">{stateWords[state]}</span></span>
    </button></li>; })}</ol></nav>;
}
