import { resultLabel } from "./governed-formula-result";
import type { CoaOutputs } from "./coa-output-choice";

/** A formula test's outputs as its specification chose them for the certificate; the compared one is in the specification's unit. */
export function CoaChosenOutputs({ outputs }: { outputs: CoaOutputs }) {
  if (!outputs.lines.length && !outputs.missing) return <span className="text-sm text-destructive print:text-black">The outputs chosen for the COA are unavailable. Recalculate this test.</span>;
  return <div className="space-y-1 text-sm text-foreground print:text-black">
    {outputs.lines.map((line) => <div key={line.key} className="flex gap-2">
      {outputs.lines.length > 1 ? <span className="font-medium">{resultLabel(line.key)}:</span> : null}
      <span className={line.compared && outputs.lines.length > 1 ? "font-semibold" : undefined}>{line.value}{line.unit ? ` ${line.unit}` : ""}</span>
    </div>)}
    {outputs.missing ? <p role="alert" className="text-xs text-destructive print:text-black">This worksheet's formula has no output the specification compares. Return it to the worksheet or recalculate it with the current formula.</p> : null}
    {outputs.unconverted ? <p role="alert" className="text-xs text-destructive print:text-black">The compared output could not be converted to the specification's unit. Check this test's compliance.</p> : null}
  </div>;
}
