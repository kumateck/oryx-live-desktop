import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { z } from "zod";
import { rndApi } from "@/shared/api/generated/rnd";
import { InputTypes } from "@/shared/forms/input-types";
import { chosen } from "@/shared/hr/hr-records";
import { ActionForm } from "../components/action-form";
import { keys } from "../lib/access";
import { audit } from "../lib/api";
import { choiceOf, choices, chosenNumber, scales, trialPurposes } from "../lib/labels";
import { useFormulaChoices, useUnitChoices } from "../lib/options";
import { paths } from "../lib/paths";
import { optional, positive, textOrNull } from "../lib/values";
import { departmentNote, useTrialDepartments } from "./department";

const schema = z.object({ purpose: chosen("Choose the purpose"), scale: chosen("Choose the scale"), formula: chosen("Choose the formula"), batchSize: positive("Enter the batch size"), unit: chosen("Choose the unit"), department: chosen("Choose the department"), observations: optional() });
/** A transfer batch is made from the formula being transferred, and is never an ordinary trial. */
export interface TransferBatch { transferId: string; formulaId: string; formulaVersion: number }

export function NewTrialDialog({ projectId, transfer, onClose }: { projectId: string; transfer?: TransferBatch; onClose: () => void }) {
  const navigate = useNavigate();
  const [create] = rndApi.usePostApiV1RndProjectsByRndProjectIdTrialBatchesMutation();
  const units = useUnitChoices();
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { purpose: choiceOf(trialPurposes, transfer ? 1 : 0), scale: choiceOf(scales, transfer ? 1 : 0), formula: transfer ? { value: transfer.formulaId, label: `Version ${transfer.formulaVersion} · Approved` } : null, batchSize: Number.NaN, unit: null, department: null, observations: "" } });
  const { options: departments, maker, problem, loading } = useTrialDepartments(projectId);
  useEffect(() => { if (maker && !form.getValues("department")) form.setValue("department", maker); }, [maker, form]);
  const [purpose, scale] = useWatch({ control: form.control, name: ["purpose", "scale"] });
  const strict = purpose?.value !== "0" || scale?.value !== "0";
  const formulas = useFormulaChoices(projectId, strict);
  return <ActionForm require={keys.createTrial} title={transfer ? "New transfer batch" : "New trial"} description="Plan it now and start it when the team is ready." form={form} submitLabel="Create trial" done="Trial created" onClose={onClose}
    footnote={problem ? <p role="alert" className="text-sm text-destructive">{problem}</p> : <p className="text-sm text-muted-foreground">{strict ? "Pilot, exhibit, scale-up and validation batches need an approved formula and an approved procedure, and a checked weight for every material." : "A lab trial can use a draft formula and stages you write yourself."}</p>}
    fields={[{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "purpose", label: "Purpose", required: true, options: choices(trialPurposes).filter((item) => !transfer || item.value !== "0") }, { type: InputTypes.SELECT, mode: "single", source: "sync", name: "scale", label: "Scale", required: true, options: choices(scales) },
      ...(transfer ? [] : [{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "formula", label: "Formula", required: true, options: formulas, placeholder: formulas.length ? "Select a version" : strict ? "No approved formula yet" : "Add a formula first", className: "md:col-span-2" } as const]),
      { type: InputTypes.NUMBER, name: "batchSize", label: "Batch size", required: true, min: 0 }, { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "unit", label: "Unit", required: true, options: units },
      { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "department", label: "Department", required: true, options: departments, placeholder: loading ? "Loading departments…" : "Select a department", description: departmentNote, className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "observations", label: "What this trial must show", rows: 3, className: "md:col-span-2" }]}
    run={async (values) => {
      const made = await create({ ...audit, rndProjectId: projectId, domainEntitiesRndTrialBatchesCreateRndTrialBatchRequest: { rndFormulationId: values.formula?.value ?? "", scaleType: chosenNumber(scales, values.scale), purpose: chosenNumber(trialPurposes, values.purpose), batchSize: values.batchSize, batchSizeUoMId: values.unit?.value ?? null, departmentId: values.department?.value ?? null, observations: textOrNull(values.observations), rndTechnologyTransferId: transfer?.transferId ?? null } });
      if (made.data) void navigate(paths.trial(made.data));
      return made;
    }} />;
}
