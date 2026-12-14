import { z } from "zod";
import { InputTypes } from "@/shared/forms/input-types";
import type { RowKind } from "../components/rows";
import type { Requirement } from "../lib/api";
import { asNumber, limitText, maybeNumber, needed, optional, orNull, textOrNull } from "../lib/values";

const schema = z.object({ name: needed("Name what is tested", 255), criterion: needed("Write what must be shown", 1000), lower: maybeNumber, upper: maybeNumber, unit: optional(50) })
  .refine((values) => !(values.lower > values.upper), { path: ["upper"], message: "The upper limit must not be below the lower limit" });

export const currentResult = (row: Requirement) => [...(row.results ?? [])].sort((a, b) => (b.entryNumber ?? 0) - (a.entryNumber ?? 0))[0];
/** What validation must show before the method can be signed, such as accuracy, precision and range. */
export const requirementKind: RowKind<Requirement, z.infer<typeof schema>, null> = {
  title: "What validation must show", one: "requirement", empty: "Add each characteristic to prove, such as specificity, accuracy, precision and range.", wide: true,
  columns: () => [{ id: "name", header: "Characteristic", text: (row) => row.name }, { id: "criterion", header: "Criterion", text: (row) => row.criterion }, { id: "limit", header: "Limit", size: 170, text: (row) => limitText(row.lower, row.upper, row.unit) ?? "Judged by the analyst" }],
  schema: () => schema,
  values: (row) => ({ name: row?.name ?? "", criterion: row?.criterion ?? "", lower: asNumber(row?.lower), upper: asNumber(row?.upper), unit: row?.unit ?? "" }),
  fields: () => [{ type: InputTypes.TEXT, name: "name", label: "Characteristic", required: true, placeholder: "Accuracy" }, { type: InputTypes.TEXT, name: "unit", label: "Unit", placeholder: "% recovery" },
    { type: InputTypes.TEXTAREA, name: "criterion", label: "Criterion", required: true, rows: 2, placeholder: "Mean recovery at three levels is 98.0 to 102.0 %", className: "md:col-span-2" },
    { type: InputTypes.NUMBER, name: "lower", label: "Lower limit" }, { type: InputTypes.NUMBER, name: "upper", label: "Upper limit", description: "Without limits, the analyst says whether the criterion was met." }],
  row: (values) => ({ name: values.name, criterion: values.criterion, lower: orNull(values.lower), upper: orNull(values.upper), unit: textOrNull(values.unit) }),
};
