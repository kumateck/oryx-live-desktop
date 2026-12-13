import { z } from "zod";
import { InputTypes } from "@/shared/forms/input-types";
import type { SelectLoader, SelectOption } from "@/shared/forms/form-wizard-types";
import { choiceSchema, chosen } from "@/shared/hr/hr-records";
import type { RowKind } from "../components/rows";
import { Two } from "../components/tables";
import type { Formula, FormulaItemRequest } from "../lib/api";
import { labelled } from "../lib/options";
import { amount, asNumber, maybeNumber, optional, orNull, textOrNull } from "../lib/values";

/** A line as the person sees it: the chosen material and unit keep their names until the formula is saved. */
export interface FormulaLine { material: SelectOption; unit: SelectOption | null; materialTypeId: string | null; grade: string | null; casNumber: string | null; function: string | null; baseQuantity: number; percentage: number | null; overagePercent: number | null; overageReason: string | null; isSubstitutable: boolean; substitutes: readonly string[] }
interface LineContext { raw: SelectLoader; packaging: SelectLoader; units: readonly SelectOption[] }

export const toLines = (formula: Formula): FormulaLine[] => [...(formula.items ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).flatMap((item) => item.material?.id ? [{
  material: { value: item.material.id, label: labelled(item.material.code, item.material.name) }, unit: item.baseUoM?.id ? { value: item.baseUoM.id, label: item.baseUoM.symbol ?? item.baseUoM.name ?? "Unit" } : null, materialTypeId: item.materialType?.id ?? null, grade: item.grade ?? null, casNumber: item.casNumber ?? null, function: item.function ?? null,
  baseQuantity: item.baseQuantity ?? 0, percentage: item.percentage ?? null, overagePercent: item.overagePercent ?? null, overageReason: item.overageReason ?? null, isSubstitutable: item.isSubstitutable ?? false, substitutes: item.substituteMaterialIds ?? [] }] : []);
export const toItems = (lines: readonly FormulaLine[]): FormulaItemRequest[] => lines.map((line, index) => ({ materialId: line.material.value, materialTypeId: line.materialTypeId, grade: line.grade, casNumber: line.casNumber, order: index + 1, isSubstitutable: line.isSubstitutable, baseQuantity: line.baseQuantity, baseUoMId: line.unit?.value ?? null,
  percentage: line.percentage, function: line.function, overagePercent: line.overagePercent, overageReason: line.overageReason, substituteMaterialIds: [...line.substitutes] }));

/** The short unit, without its long name: "Milligram (mg)" is "mg". */
const symbol = (unit: SelectOption | null) => unit ? /\(([^()]+)\)$/.exec(unit.label)?.[1] ?? unit.label : null;
const notBelowZero = (value: number) => !(value < 0);
const schema = z.object({ kind: z.enum(["raw", "packaging"]), raw: choiceSchema.nullable(), packaging: choiceSchema.nullable(), unit: chosen("Choose the unit"), function: optional(255), grade: optional(255), casNumber: optional(100),
  baseQuantity: maybeNumber.refine(notBelowZero, "Enter zero or more"), percentage: maybeNumber.refine((value) => !(value < 0 || value > 100), "Enter 0 to 100"), overagePercent: maybeNumber.refine(notBelowZero, "Enter zero or more"), overageReason: optional(), isSubstitutable: z.boolean() })
  .refine((values) => values[values.kind] !== null, { path: ["raw"], message: "Choose the material" }).refine((values) => values[values.kind] !== null, { path: ["packaging"], message: "Choose the material" })
  .refine((values) => !(values.overagePercent > 0) || values.overageReason.trim() !== "", { path: ["overageReason"], message: "Say why the overage is needed" });

export const lineKind: RowKind<FormulaLine, z.infer<typeof schema>, LineContext> = {
  title: "Materials", one: "material", empty: "Add every material the formula uses.", wide: true,
  columns: () => [
    { id: "material", header: "Material", text: (row) => row.material.label, cell: (row) => <Two main={row.material.label} sub={[row.grade, row.casNumber ? `CAS ${row.casNumber}` : null].filter(Boolean).join(", ")} /> }, { id: "function", header: "Function", size: 160, text: (row) => row.function },
    { id: "unit", header: "Per unit", size: 130, text: (row) => amount(row.baseQuantity, symbol(row.unit)) }, { id: "percent", header: "% of unit", size: 100, text: (row) => amount(row.percentage) },
    { id: "overage", header: "Overage", text: (row) => row.overagePercent ? `${amount(row.overagePercent) ?? ""} %: ${row.overageReason ?? ""}` : "None" }],
  schema: () => schema,
  values: (row) => ({ kind: "raw", raw: row?.material ?? null, packaging: null, unit: row?.unit ?? null, function: row?.function ?? "", grade: row?.grade ?? "", casNumber: row?.casNumber ?? "", baseQuantity: asNumber(row?.baseQuantity), percentage: asNumber(row?.percentage), overagePercent: asNumber(row?.overagePercent), overageReason: row?.overageReason ?? "", isSubstitutable: row?.isSubstitutable ?? false }),
  fields: (values, { raw, packaging, units }) => [
    { type: InputTypes.RADIO, name: "kind", label: "Kind of material", options: [{ value: "raw", label: "Raw material" }, { value: "packaging", label: "Packaging material" }], className: "md:col-span-2" },
    values.kind === "raw" ? { type: InputTypes.SELECT, mode: "single", source: "async", name: "raw", label: "Material", required: true, loadOptions: raw, placeholder: "Search for a raw material", className: "md:col-span-2" }
      : { type: InputTypes.SELECT, mode: "single", source: "async", name: "packaging", label: "Material", required: true, loadOptions: packaging, placeholder: "Search for a packaging material", className: "md:col-span-2" },
    { type: InputTypes.TEXT, name: "function", label: "Function", placeholder: "Binder" }, { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "unit", label: "Unit", required: true, options: units },
    { type: InputTypes.NUMBER, name: "baseQuantity", label: "Amount in one unit", min: 0, description: "One composition unit of the product, such as one tablet or 5 ml. What a batch needs is worked out from this." },
    { type: InputTypes.NUMBER, name: "percentage", label: "% of the unit", min: 0, max: 100, description: "Used to work out a batch that is weighed, such as 20 kg." }, { type: InputTypes.TEXT, name: "grade", label: "Grade", placeholder: "BP, USP" }, { type: InputTypes.TEXT, name: "casNumber", label: "CAS number" },
    { type: InputTypes.NUMBER, name: "overagePercent", label: "Overage, %", min: 0 }, { type: InputTypes.TEXTAREA, name: "overageReason", label: "Why the overage is needed", rows: 2, className: "md:col-span-2" }, { type: InputTypes.CHECKBOX, name: "isSubstitutable", label: "Another material may replace it", className: "md:col-span-2" },
  ],
  row: (values, before) => ({ material: values[values.kind] ?? { value: "", label: "" }, unit: values.unit, materialTypeId: before?.materialTypeId ?? null, grade: textOrNull(values.grade), casNumber: textOrNull(values.casNumber), function: textOrNull(values.function), baseQuantity: orNull(values.baseQuantity) ?? 0,
    percentage: orNull(values.percentage), overagePercent: orNull(values.overagePercent), overageReason: textOrNull(values.overageReason), isSubstitutable: values.isSubstitutable, substitutes: values.isSubstitutable ? before?.substitutes ?? [] : [] }),
};
