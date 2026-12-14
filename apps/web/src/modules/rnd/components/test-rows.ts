import { z } from "zod";
import { InputTypes } from "@/shared/forms/input-types";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { choiceSchema, chosen } from "@/shared/hr/hr-records";
import type { TestDefinition } from "../lib/api";
import { LimitType, choiceOf, choices, chosenNumber, limitTypes } from "../lib/labels";
import { asNumber, limitText, maybeNumber, needed, optional, orNull, textOrNull } from "../lib/values";
import type { RowKind } from "./rows";

/** The project's own analytical methods a test may name instead of a written method. */
export interface TestContext { methods: readonly SelectOption[] }

const schema = z.object({ name: needed("Name the test", 255), limitType: chosen("Choose how the result is judged"), lower: maybeNumber, upper: maybeNumber, requirement: optional(1000), unit: optional(50), rndMethod: choiceSchema.nullable(), method: optional(255) })
  .superRefine((values, context) => {
    const type = Number(values.limitType?.value);
    if ((type === LimitType.minimum || type === LimitType.range) && Number.isNaN(values.lower)) context.addIssue({ code: "custom", path: ["lower"], message: "Enter the lower limit" });
    if ((type === LimitType.maximum || type === LimitType.range) && Number.isNaN(values.upper)) context.addIssue({ code: "custom", path: ["upper"], message: "Enter the upper limit" });
    if (type === LimitType.range && values.lower > values.upper) context.addIssue({ code: "custom", path: ["upper"], message: "The upper limit must not be below the lower limit" });
    if (type === LimitType.description && !values.requirement.trim()) context.addIssue({ code: "custom", path: ["requirement"], message: "Say what must be seen" });
    if (!values.rndMethod && !values.method.trim()) context.addIssue({ code: "custom", path: ["method"], message: "Choose a project method or write the method's name" });
  });
export type TestValues = z.infer<typeof schema>;

/** What a test must show, in words. */
export const requirementText = (test: Pick<TestDefinition, "limitType" | "lowerLimit" | "upperLimit" | "requirement" | "unit">): string =>
  (test.limitType === LimitType.description ? test.requirement : limitText(test.lowerLimit, test.upperLimit, test.unit)) || test.requirement || "Report the result";

export const testKind: RowKind<TestDefinition, TestValues, TestContext> = {
  title: "Tests", one: "test", empty: "No tests.", wide: true,
  columns: ({ methods }) => [
    { id: "name", header: "Test", text: (row) => row.name },
    { id: "requirement", header: "Requirement", text: requirementText },
    { id: "method", header: "Method", text: (row) => methods.find((item) => item.value === row.rndAnalyticalMethodId)?.label ?? row.method ?? (row.rndAnalyticalMethodId ? "Project method" : null) },
  ],
  schema: () => schema,
  values: (row) => ({ name: row?.name ?? "", limitType: choiceOf(limitTypes, row?.limitType ?? LimitType.range), lower: asNumber(row?.lowerLimit), upper: asNumber(row?.upperLimit), requirement: row?.requirement ?? "", unit: row?.unit ?? "",
    rndMethod: row?.rndAnalyticalMethodId ? { value: row.rndAnalyticalMethodId, label: "Project method" } : null, method: row?.method ?? "" }),
  fields: (values, { methods }) => {
    const type = Number(values.limitType?.value);
    const low = type === LimitType.minimum || type === LimitType.range, high = type === LimitType.maximum || type === LimitType.range;
    return [
      { type: InputTypes.TEXT, name: "name", label: "Test", required: true, placeholder: "Assay" },
      { type: InputTypes.SELECT, mode: "single", source: "sync", name: "limitType", label: "Judged by", required: true, options: choices(limitTypes) },
      ...(low ? [{ type: InputTypes.NUMBER, name: "lower", label: "Lower limit", required: true } as const] : []),
      ...(high ? [{ type: InputTypes.NUMBER, name: "upper", label: "Upper limit", required: true } as const] : []),
      ...(type === LimitType.description ? [] : [{ type: InputTypes.TEXT, name: "unit", label: "Unit", placeholder: "%" } as const]),
      { type: InputTypes.TEXT, name: "requirement", label: type === LimitType.description ? "What must be seen" : "Requirement in words", required: type === LimitType.description },
      { type: InputTypes.SELECT, mode: "single", source: "sync", name: "rndMethod", label: "Project method", options: methods, placeholder: methods.length ? "Select a method" : "The project has no methods yet" },
      { type: InputTypes.TEXT, name: "method", label: "Method", description: "Write the pharmacopoeia or STP reference when no project method is chosen." },
    ];
  },
  row: (values) => {
    const limitType = chosenNumber(limitTypes, values.limitType);
    return { name: values.name.trim(), limitType, requirement: textOrNull(values.requirement), unit: limitType === LimitType.description ? null : textOrNull(values.unit), rndAnalyticalMethodId: values.rndMethod?.value ?? null, method: textOrNull(values.method),
      lowerLimit: limitType === LimitType.minimum || limitType === LimitType.range ? orNull(values.lower) : null, upperLimit: limitType === LimitType.maximum || limitType === LimitType.range ? orNull(values.upper) : null };
  },
};
