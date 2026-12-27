import type { ReactNode } from "react";
import type { Step, StepId, StepState } from "../lib/recording-steps";
import { StepBar } from "./step-bar";

/** One step under the bar of all of them, with its buttons below. */
export function StepFrame({ steps, step, states, onSelect, footer, children }: { steps: readonly Step[]; step: Step; states: Record<StepId, StepState>; onSelect: (id: StepId) => void; footer: ReactNode; children: ReactNode }) {
  return <div className="min-w-0 space-y-4">
    <StepBar steps={steps} active={step.id} states={states} onSelect={onSelect} />
    <section aria-labelledby="step-title" className="ui-card min-w-0 space-y-4 border bg-card">
      <div><h2 id="step-title" className="text-base font-semibold">{step.title}</h2><p className="text-sm text-muted-foreground">{step.description}</p></div>
      {children}
      <div className="flex flex-wrap items-center gap-2 border-t pt-3">{footer}</div>
    </section>
  </div>;
}
