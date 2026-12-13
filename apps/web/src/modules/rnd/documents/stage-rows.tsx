import { z } from "zod";
import { InputTypes } from "@/shared/forms/input-types";
import { chosen } from "@/shared/hr/hr-records";
import type * as Rnd from "@/shared/api/generated/rnd";
import type { RowKind } from "../components/rows";
import type { ProcedureStage } from "../lib/api";
import { choiceOf, choices, chosenNumber, stageScopes, word } from "../lib/labels";
import { amount, asNumber, keyPattern, limitText, maybeNumber, needed, nextKey, optional, orNull, textOrNull } from "../lib/values";

export type Equipment = Rnd.DomainEntitiesRndDocumentsRndStageEquipment;
export type Parameter = Rnd.DomainEntitiesRndDocumentsRndStageParameter;
export type Calculation = Rnd.DomainEntitiesRndDocumentsRndStageCalculation;

const stageSchema = z.object({ name: needed("Name the stage", 255), scope: chosen("Choose where the stage is used"), area: optional(255), instructions: needed("Write what is done", 4000), samplingInstructions: optional(),
  needsLineClearance: z.boolean(), needsSecondCheck: z.boolean(), needsRelease: z.boolean(), hasYield: z.boolean(), maxWaitHours: maybeNumber, theoretical: maybeNumber, yieldUnit: optional(50), lowerPercent: maybeNumber, upperPercent: maybeNumber })
  .superRefine((values, context) => {
    if (values.maxWaitHours <= 0) context.addIssue({ code: "custom", path: ["maxWaitHours"], message: "Enter more than zero, or leave it empty" });
    if (!values.hasYield) return;
    if (!(values.theoretical > 0)) context.addIssue({ code: "custom", path: ["theoretical"], message: "Enter the theoretical yield" });
    if (!(values.lowerPercent >= 0)) context.addIssue({ code: "custom", path: ["lowerPercent"], message: "Enter the lowest percentage" });
    if (!(values.upperPercent > 0) || values.upperPercent < values.lowerPercent) context.addIssue({ code: "custom", path: ["upperPercent"], message: "Enter a percentage that is not below the lowest" });
  });
export type StageValues = z.infer<typeof stageSchema>;

const demands = (stage: ProcedureStage) => [stage.needsLineClearance && "line clearance", stage.needsSecondCheck && "second check", stage.needsRelease && "QC release"].filter(Boolean).join(", ");
export const stageKind: RowKind<ProcedureStage, StageValues, null> = {
  title: "Stages", one: "stage", empty: "Add the stages in the order they are done. Then add equipment, parameters, calculations and tests to each.", wide: true,
  columns: () => [{ id: "name", header: "Stage", text: (row) => row.name }, { id: "scope", header: "Used in", size: 150, text: (row) => word(stageScopes, row.scope) }, { id: "area", header: "Area", text: (row) => row.area },
    { id: "needs", header: "Needs", text: (row) => demands(row) || "Nothing extra" }, { id: "records", header: "Recorded", size: 120, text: (row) => `${(row.parameters?.length ?? 0) + (row.equipment?.length ?? 0)} entries` }, { id: "tests", header: "Tests", size: 90, text: (row) => row.tests?.length ?? 0 }],
  schema: () => stageSchema,
  values: (row) => ({ name: row?.name ?? "", scope: choiceOf(stageScopes, row?.scope ?? 0), area: row?.area ?? "", instructions: row?.instructions ?? "", samplingInstructions: row?.samplingInstructions ?? "", needsLineClearance: row?.needsLineClearance ?? true, needsSecondCheck: row?.needsSecondCheck ?? false,
    needsRelease: row?.needsRelease ?? false, hasYield: Boolean(row?.yield), maxWaitHours: asNumber(row?.maxWaitHours), theoretical: asNumber(row?.yield?.theoretical), yieldUnit: row?.yield?.unit ?? "", lowerPercent: row?.yield ? asNumber(row.yield.lowerPercent) : 95, upperPercent: row?.yield ? asNumber(row.yield.upperPercent) : 100 }),
  fields: (values) => [
    { type: InputTypes.TEXT, name: "name", label: "Stage", required: true, placeholder: "Granulation" }, { type: InputTypes.SELECT, mode: "single", source: "sync", name: "scope", label: "Used in", required: true, options: choices(stageScopes), description: "Development-only stages are left out of the production procedure." },
    { type: InputTypes.TEXT, name: "area", label: "Room or area" }, { type: InputTypes.NUMBER, name: "maxWaitHours", label: "Longest wait before it, in hours", min: 0, description: "Counted from the end of the stage before." },
    { type: InputTypes.TEXTAREA, name: "instructions", label: "Instructions", required: true, rows: 6, className: "md:col-span-2" },
    { type: InputTypes.TEXTAREA, name: "samplingInstructions", label: "How samples are taken", rows: 2, className: "md:col-span-2" },
    { type: InputTypes.CHECKBOX, name: "needsLineClearance", label: "Line clearance before work starts" }, { type: InputTypes.CHECKBOX, name: "needsSecondCheck", label: "A second person checks the record" },
    { type: InputTypes.CHECKBOX, name: "needsRelease", label: "QC must release a sample before the next stage" }, { type: InputTypes.CHECKBOX, name: "hasYield", label: "The yield is recorded" },
    ...(values.hasYield ? [{ type: InputTypes.NUMBER, name: "theoretical", label: "Theoretical yield", required: true, min: 0 } as const, { type: InputTypes.TEXT, name: "yieldUnit", label: "Yield unit", placeholder: "kg" } as const,
      { type: InputTypes.NUMBER, name: "lowerPercent", label: "Lowest, %", required: true, min: 0 } as const, { type: InputTypes.NUMBER, name: "upperPercent", label: "Highest, %", required: true, min: 0 } as const] : []),
  ],
  row: (values, before) => ({ equipment: before?.equipment ?? [], parameters: before?.parameters ?? [], calculations: before?.calculations ?? [], tests: before?.tests ?? [], name: values.name, scope: chosenNumber(stageScopes, values.scope), area: textOrNull(values.area), instructions: values.instructions, samplingInstructions: textOrNull(values.samplingInstructions),
    needsLineClearance: values.needsLineClearance, needsSecondCheck: values.needsSecondCheck, needsRelease: values.needsRelease, maxWaitHours: orNull(values.maxWaitHours),
    ...(values.hasYield ? { yield: { theoretical: values.theoretical, unit: textOrNull(values.yieldUnit), lowerPercent: values.lowerPercent, upperPercent: values.upperPercent } } : {}) }),
};

const equipmentSchema = z.object({ name: needed("Name the equipment", 255), needsCalibration: z.boolean() });
export const equipmentKind: RowKind<Equipment, z.infer<typeof equipmentSchema>, null> = {
  title: "Equipment", one: "equipment", empty: "No equipment.",
  columns: () => [{ id: "name", header: "Equipment", text: (row) => row.name }, { id: "calibration", header: "Calibration", size: 190, text: (row) => row.needsCalibration ? "Checked before use" : "Not checked" }],
  schema: () => equipmentSchema, values: (row) => ({ name: row?.name ?? "", needsCalibration: row?.needsCalibration ?? true }),
  fields: () => [{ type: InputTypes.TEXT, name: "name", label: "Equipment", required: true, className: "md:col-span-2" }, { type: InputTypes.CHECKBOX, name: "needsCalibration", label: "Its calibration must be in date", className: "md:col-span-2" }],
  row: (values, before) => ({ key: before?.key ?? null, ...values }),
};

/** Parameters and calculations share one set of short names, because a calculation reads both. */
interface NamesContext { taken: readonly string[]; hasYield: boolean }
const shortName = (others: readonly { key?: string | null }[], { taken }: NamesContext) => z.string().trim().regex(keyPattern, "Use letters, numbers and underscores, starting with a letter")
  .refine((value) => value.toLowerCase() !== "yield", "The recorded yield already uses this name").refine((value) => !taken.includes(value) && !others.some((item) => item.key === value), "This name is already used at this stage");
const parameterShape = { key: z.string(), name: needed("Name the parameter", 255), isText: z.boolean(), unit: optional(50), lower: maybeNumber, target: maybeNumber, upper: maybeNumber, isCritical: z.boolean() };
const parameterSchema = z.object(parameterShape);
type ParameterValues = z.infer<typeof parameterSchema>;
export const parameterKind: RowKind<Parameter, ParameterValues, NamesContext> = {
  title: "Parameters", one: "parameter", empty: "No parameters.", wide: true,
  columns: () => [{ id: "name", header: "Parameter", text: (row) => row.name }, { id: "key", header: "Short name", size: 140, text: (row) => row.key }, { id: "target", header: "Target", size: 140, text: (row) => row.isText ? "In words" : amount(row.target, row.unit) },
    { id: "limits", header: "Limits", text: (row) => row.isText ? null : limitText(row.lower, row.upper, row.unit) ?? "No limit" }, { id: "critical", header: "Critical", size: 110, text: (row) => row.isCritical ? "Critical" : "No" }],
  schema: (context, others) => z.object({ ...parameterShape, key: shortName(others, context) }).superRefine((values, issues) => {
    if (values.isText) return;
    if (values.lower > values.upper) issues.addIssue({ code: "custom", path: ["upper"], message: "The upper limit must not be below the lower limit" });
    if (values.target < values.lower || values.target > values.upper) issues.addIssue({ code: "custom", path: ["target"], message: "The target must be between the limits" });
    if (values.isCritical && Number.isNaN(values.lower) && Number.isNaN(values.upper)) issues.addIssue({ code: "custom", path: ["lower"], message: "A critical parameter needs a limit" });
  }),
  values: (row, rows, { taken }) => ({ key: row?.key ?? nextKey("p", [...rows.map((item) => item.key), ...taken]), name: row?.name ?? "", isText: row?.isText ?? false, unit: row?.unit ?? "", lower: asNumber(row?.lower), target: asNumber(row?.target), upper: asNumber(row?.upper), isCritical: row?.isCritical ?? false }),
  fields: (values) => [
    { type: InputTypes.TEXT, name: "name", label: "Parameter", required: true, placeholder: "Inlet temperature" }, { type: InputTypes.TEXT, name: "key", label: "Short name", required: true, description: "Used in calculations, for example gross - tare." },
    { type: InputTypes.CHECKBOX, name: "isText", label: "Recorded in words, not as a number" }, { type: InputTypes.CHECKBOX, name: "isCritical", label: "Critical process parameter" },
    ...(values.isText ? [] : [{ type: InputTypes.TEXT, name: "unit", label: "Unit", placeholder: "°C" } as const, { type: InputTypes.NUMBER, name: "target", label: "Target" } as const, { type: InputTypes.NUMBER, name: "lower", label: "Lower limit" } as const, { type: InputTypes.NUMBER, name: "upper", label: "Upper limit" } as const]),
  ],
  row: (values) => ({ key: values.key, name: values.name, isText: values.isText, isCritical: values.isCritical, unit: values.isText ? null : textOrNull(values.unit), lower: values.isText ? null : orNull(values.lower), target: values.isText ? null : orNull(values.target), upper: values.isText ? null : orNull(values.upper) }),
};

const calculationShape = { key: z.string(), name: needed("Name the calculation", 255), expression: needed("Write the calculation", 1000), unit: optional(50), lower: maybeNumber, upper: maybeNumber };
const calculationSchema = z.object(calculationShape);
export interface CalculationContext extends NamesContext { readonly parameters: readonly Parameter[] }
export const calculationKind: RowKind<Calculation, z.infer<typeof calculationSchema>, CalculationContext> = {
  title: "Calculations", one: "calculation", empty: "No calculations.", wide: true,
  columns: () => [{ id: "name", header: "Calculation", text: (row) => row.name }, { id: "key", header: "Short name", size: 140, text: (row) => row.key }, { id: "expression", header: "Worked out as", text: (row) => row.expression, cell: (row) => <code className="break-words text-sm">{row.expression}</code> },
    { id: "limits", header: "Limits", text: (row) => limitText(row.lower, row.upper, row.unit) ?? (row.unit ? `No limit, ${row.unit}` : "No limit") }],
  schema: (context, others) => z.object({ ...calculationShape, key: shortName(others, context) }).refine((values) => !(values.lower > values.upper), { path: ["upper"], message: "The upper limit must not be below the lower limit" }),
  values: (row, rows, { taken }) => ({ key: row?.key ?? nextKey("c", [...rows.map((item) => item.key), ...taken]), name: row?.name ?? "", expression: row?.expression ?? "", unit: row?.unit ?? "", lower: asNumber(row?.lower), upper: asNumber(row?.upper) }),
  fields: (_values, { parameters, hasYield }) => [
    { type: InputTypes.TEXT, name: "name", label: "Calculation", required: true, placeholder: "Net weight" }, { type: InputTypes.TEXT, name: "key", label: "Short name", required: true },
    { type: InputTypes.TEXT, name: "expression", label: "Worked out as", required: true, placeholder: "gross - tare", className: "md:col-span-2",
      description: `Use + - * / and brackets with these names: ${[...parameters.filter((item) => !item.isText).map((item) => item.key), ...(hasYield ? ["yield"] : [])].join(", ") || "add a number parameter first"}. Earlier calculations can be used too.` },
    { type: InputTypes.TEXT, name: "unit", label: "Unit" }, { type: InputTypes.NUMBER, name: "lower", label: "Lower limit" }, { type: InputTypes.NUMBER, name: "upper", label: "Upper limit" }],
  row: (values) => ({ key: values.key, name: values.name, expression: values.expression, unit: textOrNull(values.unit), lower: orNull(values.lower), upper: orNull(values.upper) }),
};
