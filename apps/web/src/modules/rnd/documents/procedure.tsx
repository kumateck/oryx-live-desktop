import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { rndApi } from "@/shared/api/generated/rnd";
import { useAccess } from "@/shared/auth/use-access";
import { InputTypes } from "@/shared/forms/input-types";
import { Details } from "../components/details";
import { usePrintMode } from "../components/print-mode";
import { Facts } from "../components/record";
import { Rows } from "../components/rows";
import { testKind } from "../components/test-rows";
import { keys } from "../lib/access";
import { audit, type ProcedureStage } from "../lib/api";
import { amount, asNumber, limitText, maybeNumber, nextKey, optional, orNull, textOrNull } from "../lib/values";
import type { EditorProps } from "./editor-types";
import { calculationKind, equipmentKind, parameterKind, stageKind } from "./stage-rows";

const schema = z.object({ batchSize: maybeNumber, batchSizeUnit: optional(50), scope: optional(4000), safety: optional(4000) });

/** The project's analytical methods, for tests that name one. A reader without access to methods still sees the test. */
export function useMethodChoices(projectId: string) {
  const allowed = useAccess().allows(keys.viewMethods);
  const query = rndApi.useGetApiV1RndProjectsByRndProjectIdAnalyticalMethodsQuery({ ...audit, rndProjectId: projectId, page: 1, pageSize: 100 }, { skip: !allowed || !projectId });
  return useMemo(() => (query.data?.data ?? []).flatMap((item) => item.id ? [{ value: item.id, label: item.methodName ?? "Unnamed method" }] : []), [query.data]);
}

export function StageView({ stage, projectId, onChange }: { stage: ProcedureStage; projectId: string; onChange?: ((stage: ProcedureStage) => void) | undefined }) {
  const methods = useMethodChoices(projectId);
  const { parameters = [], calculations = [], equipment = [], tests = [] } = stage;
  const change = onChange ? (part: Partial<ProcedureStage>) => onChange({ ...stage, ...part }) : null;
  const named = (rows: readonly { key?: string | null }[] | null) => (rows ?? []).flatMap((item) => item.key ? [item.key] : []);
  const hasYield = Boolean(stage.yield);
  return <div className="min-w-0 space-y-5">
    <Facts facts={[["Instructions", stage.instructions], ["Sampling", stage.samplingInstructions], ["Longest wait before it", stage.maxWaitHours ? `${amount(stage.maxWaitHours)} hours` : "No limit"],
      ["Yield", stage.yield ? `${limitText(stage.yield.lowerPercent, stage.yield.upperPercent, "%") ?? ""} of ${amount(stage.yield.theoretical, stage.yield.unit) ?? ""}` : "Not recorded"]]} />
    <Rows kind={equipmentKind} context={null} rows={equipment ?? []} onChange={change ? (rows) => change({ equipment: rows.map((row) => row.key ? row : { ...row, key: nextKey("e", rows.map((item) => item.key)) }) }) : undefined} />
    <Rows kind={parameterKind} context={{ taken: named(calculations), hasYield }} rows={parameters ?? []} onChange={change ? (rows) => change({ parameters: rows }) : undefined} />
    <Rows kind={calculationKind} context={{ taken: named(parameters), hasYield, parameters: parameters ?? [] }} rows={calculations ?? []} onChange={change ? (rows) => change({ calculations: rows }) : undefined} />
    <Rows kind={testKind} context={{ methods }} rows={tests ?? []} onChange={change ? (rows) => change({ tests: rows }) : undefined} />
  </div>;
}

export default function ProcedureEditor({ content, projectId, onChange }: EditorProps) {
  const procedure = content.procedure ?? {};
  const stages = procedure.stages ?? [];
  const [open, setOpen] = useState<number | null>(stages.length ? 0 : null);
  const printing = usePrintMode();
  const change = onChange ? (part: Partial<typeof procedure>) => onChange({ ...content, procedure: { ...procedure, ...part } }) : null;
  return <div className="min-w-0 space-y-6">
    <Details title="About this procedure" schema={schema} onSave={change ? (values) => change({ batchSize: orNull(values.batchSize), batchSizeUnit: textOrNull(values.batchSizeUnit), scope: textOrNull(values.scope), safety: textOrNull(values.safety) }) : undefined}
      values={{ batchSize: asNumber(procedure.batchSize), batchSizeUnit: procedure.batchSizeUnit ?? "", scope: procedure.scope ?? "", safety: procedure.safety ?? "" }}
      facts={[["Written for a batch of", amount(procedure.batchSize, procedure.batchSizeUnit)], ["Scope", procedure.scope], ["Safety", procedure.safety]]}
      fields={[{ type: InputTypes.NUMBER, name: "batchSize", label: "Batch size it is written for", min: 0 }, { type: InputTypes.TEXT, name: "batchSizeUnit", label: "Unit", placeholder: "kg" },
        { type: InputTypes.TEXTAREA, name: "scope", label: "Scope", rows: 3, className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "safety", label: "Safety", rows: 3, className: "md:col-span-2", description: "Protective equipment, hazards and what to do in a spill." }]} />
    <Rows kind={stageKind} context={null} rows={stages} onChange={change ? (rows) => change({ stages: rows }) : undefined} />
    {printing ? stages.map((stage, index) => <section key={index}><h2>{index + 1}. {stage.name}</h2><StageView stage={stage} projectId={projectId} /></section>) : stages.map((stage, index) => <section key={index} aria-label={stage.name ?? "Stage"} className="min-w-0 ui-card border">
      <Button type="button" variant="ghost" className="h-auto w-full justify-start whitespace-normal text-left" aria-expanded={open === index} onClick={() => setOpen(open === index ? null : index)}>{open === index ? <ChevronDown /> : <ChevronRight />}{index + 1}. {stage.name}</Button>
      {open === index ? <div className="pt-3"><StageView stage={stage} projectId={projectId} onChange={change ? (next) => change({ stages: stages.map((item, at) => at === index ? next : item) }) : undefined} /></div> : null}
    </section>)}
  </div>;
}
