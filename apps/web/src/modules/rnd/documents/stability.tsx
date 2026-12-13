import { z } from "zod";
import type * as Rnd from "@/shared/api/generated/rnd";
import { InputTypes } from "@/shared/forms/input-types";
import { chosen } from "@/shared/hr/hr-records";
import { Details } from "../components/details";
import { Rows, type RowKind } from "../components/rows";
import { requirementText, testKind, type TestContext } from "../components/test-rows";
import { choiceOf, choices, chosenNumber, conditionTypes, stabilityPurposes, word } from "../lib/labels";
import { amount, asNumber, maybeNumber, nextKey, optional, orNull, textOrNull } from "../lib/values";
import type { EditorProps } from "./editor-types";
import { useMethodChoices } from "./procedure";

type Content = Rnd.DomainEntitiesRndDocumentsRndStabilityProtocolContent;
type Condition = Rnd.DomainEntitiesRndDocumentsRndStabilityConditionPlan;
type TestPlan = Rnd.DomainEntitiesRndDocumentsRndStabilityTestPlan;

/** Reads "0, 3, 6, 9" as months. Null when something else was typed. */
export function readMonths(text: string): number[] | null {
  const parts = text.split(/[\s,;]+/).filter(Boolean);
  const months = parts.map(Number);
  return months.length && months.every((month) => Number.isInteger(month) && month >= 0 && month <= 120) && new Set(months).size === months.length ? months.sort((a, b) => a - b) : null;
}
export const conditionText = (row: Pick<Condition, "temperature" | "humidity">): string => `${amount(row.temperature) ?? "?"} °C${row.humidity === null || row.humidity === undefined ? "" : `, ${amount(row.humidity) ?? ""} % RH`}`;
/** Where ICH Q1 studies usually start from: temperature, humidity and months. */
const usual: Readonly<Record<number, { temperature: number; humidity: number; months: string }>> = {
  0: { temperature: 30, humidity: 75, months: "0, 3, 6, 9, 12, 18, 24, 36" }, 1: { temperature: 30, humidity: 65, months: "0, 6, 9, 12" }, 2: { temperature: 40, humidity: 75, months: "0, 3, 6" } };

const conditionSchema = z.object({ type: chosen("Choose the condition"), temperature: z.number("Enter the temperature"), humidity: maybeNumber, windowDays: z.number("Enter 0 to 60 days").int("Enter whole days").min(0, "Enter 0 to 60 days").max(60, "Enter 0 to 60 days"),
  months: z.string().refine((value) => readMonths(value) !== null, "Enter different months from 0 to 120, separated by commas").refine((value) => { const months = readMonths(value); return !months || months.includes(0) && months.length > 1; }, "Start at month 0 and add at least one later month") });
const conditionKind: RowKind<Condition, z.infer<typeof conditionSchema>, null> = {
  title: "Storage conditions", one: "condition", empty: "Add the long-term and accelerated conditions.",
  columns: () => [{ id: "type", header: "Condition", text: (row) => word(conditionTypes, row.type) }, { id: "store", header: "Stored at", text: conditionText }, { id: "months", header: "Months", text: (row) => row.months?.join(", ") }, { id: "window", header: "Pulled within", size: 140, text: (row) => `${row.windowDays ?? 0} days` }],
  schema: () => conditionSchema,
  values: (row, rows) => { const type = row?.type ?? (rows.some((item) => item.type === 0) ? 2 : 0); return { type: choiceOf(conditionTypes, type), temperature: row?.temperature ?? usual[type]?.temperature ?? Number.NaN, humidity: row ? asNumber(row.humidity) : usual[type]?.humidity ?? Number.NaN, windowDays: row?.windowDays ?? 7, months: row?.months?.join(", ") ?? usual[type]?.months ?? "0, 3" }; },
  fields: () => [{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "type", label: "Condition", required: true, options: choices(conditionTypes), className: "md:col-span-2" },
    { type: InputTypes.NUMBER, name: "temperature", label: "Temperature, °C", required: true }, { type: InputTypes.NUMBER, name: "humidity", label: "Humidity, % RH", min: 0, max: 100 },
    { type: InputTypes.TEXT, name: "months", label: "Months", required: true, placeholder: "0, 3, 6, 9, 12" }, { type: InputTypes.NUMBER, name: "windowDays", label: "Days a pull may be early or late", required: true, min: 0, max: 60, step: 1 }],
  row: (values, before) => ({ key: before?.key ?? null, type: chosenNumber(conditionTypes, values.type), temperature: values.temperature, humidity: orNull(values.humidity), months: readMonths(values.months) ?? [], windowDays: values.windowDays }),
};

// A stability test is an ordinary test with one more question: what counts as a significant change.
const planSchema = (context: TestContext) => testKind.schema(context, []).and(z.object({ significantChange: maybeNumber.refine((value) => !(value <= 0), "Enter more than zero") }));
type PlanValues = z.infer<ReturnType<typeof planSchema>>;
const planKind: RowKind<TestPlan, PlanValues, TestContext> = {
  title: "Tests", one: "test", empty: "List the tests done at every time point.", wide: true,
  columns: () => [{ id: "name", header: "Test", text: (row) => row.test?.name }, { id: "requirement", header: "Requirement", text: (row) => row.test ? requirementText(row.test) : null }, { id: "method", header: "Method", text: (row) => row.test?.method ?? "Project method" },
    { id: "change", header: "Significant change", size: 170, text: (row) => row.significantChangePercent ? `${amount(row.significantChangePercent) ?? ""} % from the start` : "Outside its limit" }],
  schema: (context) => planSchema(context),
  values: (row, _rows, context) => ({ ...testKind.values(row?.test ?? null, [], context), significantChange: asNumber(row?.significantChangePercent) }),
  fields: (values, context) => [
    ...planFields(values, context),
    { type: InputTypes.NUMBER, name: "significantChange", label: "Significant change, % from the start", min: 0, description: "5 for assay. Leave empty to use the limit only." },
  ],
  row: (values, before) => ({ key: before?.key ?? null, test: testKind.row(values, before?.test ?? null), significantChangePercent: orNull(values.significantChange) }),
};
// The test's own fields are a subset of this form's, so the same declarations apply to it.
function planFields(values: PlanValues, context: TestContext) { return testKind.fields(values, context) as ReturnType<RowKind<TestPlan, PlanValues, TestContext>["fields"]>; }

const schema = z.object({ purpose: chosen("Choose the purpose"), objective: optional(4000), containerClosure: optional(2000), productionBatchSize: maybeNumber, proposedShelfLifeMonths: maybeNumber, storageStatement: optional(500), justification: optional(4000) });

export default function StabilityProtocolEditor({ content, projectId, onChange }: EditorProps) {
  const methods = useMethodChoices(projectId);
  const protocol: Content = content.stabilityProtocol ?? {};
  const change = onChange ? (part: Partial<Content>) => onChange({ ...content, stabilityProtocol: { ...protocol, ...part } }) : null;
  return <div className="min-w-0 space-y-6">
    <Details title="About this study" schema={schema} onSave={change ? (values) => change({ purpose: chosenNumber(stabilityPurposes, values.purpose), objective: textOrNull(values.objective), containerClosure: textOrNull(values.containerClosure), productionBatchSize: orNull(values.productionBatchSize),
      proposedShelfLifeMonths: orNull(values.proposedShelfLifeMonths), storageStatement: textOrNull(values.storageStatement), justification: textOrNull(values.justification) }) : undefined}
      values={{ purpose: choiceOf(stabilityPurposes, protocol.purpose ?? 0), objective: protocol.objective ?? "", containerClosure: protocol.containerClosure ?? "", productionBatchSize: asNumber(protocol.productionBatchSize), proposedShelfLifeMonths: asNumber(protocol.proposedShelfLifeMonths), storageStatement: protocol.storageStatement ?? "", justification: protocol.justification ?? "" }}
      facts={[["Purpose", word(stabilityPurposes, protocol.purpose)], ["Planned production batch size", amount(protocol.productionBatchSize)], ["Proposed shelf life", protocol.proposedShelfLifeMonths ? `${protocol.proposedShelfLifeMonths} months` : null], ["Container and closure", protocol.containerClosure], ["Storage statement", protocol.storageStatement], ["Objective", protocol.objective], ["Justification", protocol.justification]]}
      fields={[{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "purpose", label: "Purpose", required: true, options: choices(stabilityPurposes) }, { type: InputTypes.NUMBER, name: "productionBatchSize", label: "Planned production batch size", min: 0, description: "Needed for registration and commitment studies. Enter it in the same unit as the trial batch." },
        { type: InputTypes.NUMBER, name: "proposedShelfLifeMonths", label: "Proposed shelf life, months", min: 1, step: 1 }, { type: InputTypes.TEXT, name: "storageStatement", label: "Storage statement", placeholder: "Store below 30 °C" },
        { type: InputTypes.TEXTAREA, name: "objective", label: "Objective", rows: 3, className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "containerClosure", label: "Container and closure", rows: 2, className: "md:col-span-2" },
        { type: InputTypes.TEXTAREA, name: "justification", label: "Justification", rows: 3, className: "md:col-span-2", description: "Say why any usual month is left out." }]} />
    <Rows kind={conditionKind} context={null} rows={protocol.conditions ?? []} onChange={change ? (rows) => change({ conditions: rows.map((row) => row.key ? row : { ...row, key: nextKey("C", rows.map((item) => item.key)) }) }) : undefined} />
    <Rows kind={planKind} context={{ methods }} rows={protocol.tests ?? []} onChange={change ? (rows) => change({ tests: rows.map((row) => row.key ? row : { ...row, key: nextKey("T", rows.map((item) => item.key)) }) }) : undefined} />
  </div>;
}
