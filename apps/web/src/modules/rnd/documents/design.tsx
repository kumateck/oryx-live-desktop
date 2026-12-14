import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { InputTypes } from "@/shared/forms/input-types";
import { choiceSchema, chosen } from "@/shared/hr/hr-records";
import type * as Rnd from "@/shared/api/generated/rnd";
import { Rows, type RowKind } from "../components/rows";
import { choiceOf, choices, chosenNumber, controlTypes, profileElements, riskSources, word } from "../lib/labels";
import { needed, optional, textOrNull, withKeys } from "../lib/values";
import type { EditorProps } from "./editor-types";

type Content = Rnd.DomainEntitiesRndDocumentsRndProductDesignContent;
type Profile = Rnd.DomainEntitiesRndDocumentsRndProfileItem;
type Attribute = Rnd.DomainEntitiesRndDocumentsRndQualityAttribute;
type Risk = Rnd.DomainEntitiesRndDocumentsRndRisk;
type Control = Rnd.DomainEntitiesRndDocumentsRndControl;
interface AttributeContext { attributes: readonly Attribute[] }

const namesOf = (keys: readonly string[] | null | undefined, { attributes }: AttributeContext) => (keys ?? []).map((key) => attributes.find((item) => item.key === key)?.name ?? `${key} (removed)`).join(", ");
const attributeChoices = ({ attributes }: AttributeContext) => attributes.flatMap((item) => item.key ? [{ value: item.key, label: item.name ?? item.key }] : []);
const picked = (keys: readonly string[] | null | undefined, context: AttributeContext) => attributeChoices(context).filter((item) => keys?.includes(item.value));

const profileSchema = z.object({ element: chosen("Choose the part of the profile"), target: needed("Write the target"), justification: optional() });
const profileKind: RowKind<Profile, z.infer<typeof profileSchema>, null> = {
  title: "Quality target product profile", one: "profile entry", empty: "Write what the product must be: its use, route, form, strength, pack, release, quality and shelf life.",
  headings: { justification: ["Why", "Justification", "Rationale", "Reason"], element: ["Element", "QTPP element", "Attribute", "Profile element"] },
  columns: () => [{ id: "element", header: "Element", size: 210, text: (row) => word(profileElements, row.element) }, { id: "target", header: "Target", text: (row) => row.target }, { id: "why", header: "Why", text: (row) => row.justification }],
  schema: () => profileSchema,
  values: (row, rows) => ({ element: choiceOf(profileElements, row?.element ?? Math.min(rows.length, profileElements.length - 1)), target: row?.target ?? "", justification: row?.justification ?? "" }),
  fields: () => [{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "element", label: "Element", required: true, options: choices(profileElements), className: "md:col-span-2" },
    { type: InputTypes.TEXTAREA, name: "target", label: "Target", required: true, rows: 3, className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "justification", label: "Why this target", rows: 2, className: "md:col-span-2" }],
  row: (values) => ({ element: chosenNumber(profileElements, values.element), target: values.target, justification: textOrNull(values.justification) }),
};

const attributeSchema = z.object({ name: needed("Name the attribute", 255), target: needed("Write the target", 1000), isCritical: z.boolean(), justification: needed("Say why it is or is not critical") });
const attributeKind: RowKind<Attribute, z.infer<typeof attributeSchema>, null> = {
  title: "Quality attributes", one: "attribute", empty: "List the attributes that show the product is right, and mark those that are critical.",
  headings: { name: ["Attribute", "Quality attribute", "CQA", "Name"], target: ["Target", "Acceptance criteria", "Limit", "Specification"], isCritical: ["Critical", "Is critical", "Criticality"], justification: ["Why", "Justification", "Rationale", "Reason"] },
  columns: () => [{ id: "name", header: "Attribute", text: (row) => row.name }, { id: "target", header: "Target", text: (row) => row.target },
    { id: "critical", header: "Critical", size: 120, text: (row) => row.isCritical ? "Critical" : "Not critical", cell: (row) => <Badge variant={row.isCritical ? "default" : "outline"}>{row.isCritical ? "Critical" : "Not critical"}</Badge> }, { id: "why", header: "Why", text: (row) => row.justification }],
  schema: () => attributeSchema,
  values: (row) => ({ name: row?.name ?? "", target: row?.target ?? "", isCritical: row?.isCritical ?? true, justification: row?.justification ?? "" }),
  fields: () => [{ type: InputTypes.TEXT, name: "name", label: "Attribute", required: true, placeholder: "Dissolution" }, { type: InputTypes.TEXT, name: "target", label: "Target", required: true, placeholder: "At least 80 % in 30 minutes" },
    { type: InputTypes.CHECKBOX, name: "isCritical", label: "This attribute is critical to quality", className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "justification", label: "Why", required: true, rows: 2, className: "md:col-span-2" }],
  row: (values, before) => ({ key: before?.key ?? null, ...values }),
};

const score = z.number("Enter 1 to 5").int("Enter a whole number").min(1, "Enter 1 to 5").max(5, "Enter 1 to 5");
const maybeScore = score.or(z.nan());
const riskSchema = z.object({ source: chosen("Choose where the risk comes from"), cause: needed("Say what could go wrong", 500), processStep: optional(255), effect: needed("Say what it would do to the product", 1000), attributes: z.array(choiceSchema).min(1, "Choose the attributes it can harm"),
  severity: score, probability: score, detectability: score, mitigation: optional(), residualProbability: maybeScore, residualDetectability: maybeScore })
  .refine((values) => values.severity * values.probability * values.detectability < highRisk || values.mitigation.trim() !== "", { path: ["mitigation"], message: "This risk is high. Say how it is reduced" });
/** Out of 125. The server asks for a mitigation from the same score. */
const highRisk = 40;
const priority = (row: Risk) => (row.severity ?? 0) * (row.probability ?? 0) * (row.detectability ?? 0);
const residual = (row: Risk) => row.residualProbability || row.residualDetectability ? (row.severity ?? 0) * (row.residualProbability ?? row.probability ?? 0) * (row.residualDetectability ?? row.detectability ?? 0) : null;
const riskKind: RowKind<Risk, z.infer<typeof riskSchema>, AttributeContext> = {
  title: "Risk assessment", one: "risk", empty: "Score what could harm each attribute: severity, probability and how hard it is to detect, from 1 to 5.", wide: true,
  headings: { cause: ["Risk", "Cause", "Hazard", "Failure mode"], source: ["From", "Source", "Category"], effect: ["Effect"], attributes: ["Can harm", "Attributes", "Affected attributes", "Attribute", "CQA"], probability: ["Probability", "Occurrence", "Likelihood"], detectability: ["Detection", "Detectability"],
    mitigation: ["Reduced by", "Mitigation", "Control measure"], residualProbability: ["Probability after", "Residual probability"], residualDetectability: ["Detection after", "Residual detection", "Residual detectability"] },
  columns: (context) => [{ id: "cause", header: "Risk", text: (row) => row.cause }, { id: "source", header: "From", size: 150, text: (row) => [word(riskSources, row.source), row.processStep].filter(Boolean).join(", ") },
    { id: "attributes", header: "Can harm", text: (row) => namesOf(row.attributeKeys, context) },
    { id: "score", header: "Score", size: 90, text: priority, cell: (row) => <Badge variant={priority(row) >= highRisk ? "destructive" : "outline"}>{priority(row)}</Badge> },
    { id: "mitigation", header: "Reduced by", text: (row) => row.mitigation }, { id: "residual", header: "After", size: 90, text: residual }],
  schema: () => riskSchema,
  values: (row, _rows, context) => ({ source: choiceOf(riskSources, row?.source ?? 0), cause: row?.cause ?? "", processStep: row?.processStep ?? "", effect: row?.effect ?? "", attributes: picked(row?.attributeKeys, context), severity: row?.severity ?? Number.NaN, probability: row?.probability ?? Number.NaN,
    detectability: row?.detectability ?? Number.NaN, mitigation: row?.mitigation ?? "", residualProbability: row?.residualProbability ?? Number.NaN, residualDetectability: row?.residualDetectability ?? Number.NaN }),
  fields: (_values, context) => [
    { type: InputTypes.TEXTAREA, name: "cause", label: "What could go wrong", required: true, rows: 2, className: "md:col-span-2" },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "source", label: "It comes from", required: true, options: choices(riskSources) }, { type: InputTypes.TEXT, name: "processStep", label: "Process step" },
    { type: InputTypes.TEXTAREA, name: "effect", label: "Effect on the product", required: true, rows: 2, className: "md:col-span-2" },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "attributes", label: "Attributes it can harm", required: true, options: attributeChoices(context), className: "md:col-span-2" },
    { type: InputTypes.NUMBER, name: "severity", label: "Severity", required: true, min: 1, max: 5, step: 1, description: "1 slight, 5 serious" }, { type: InputTypes.NUMBER, name: "probability", label: "Probability", required: true, min: 1, max: 5, step: 1, description: "1 rare, 5 very likely" },
    { type: InputTypes.NUMBER, name: "detectability", label: "Detection", required: true, min: 1, max: 5, step: 1, description: "1 always seen, 5 hard to see" },
    { type: InputTypes.TEXTAREA, name: "mitigation", label: "How it is reduced", rows: 2, className: "md:col-span-2", description: `Needed when the score is ${highRisk} or more.` },
    { type: InputTypes.NUMBER, name: "residualProbability", label: "Probability after", min: 1, max: 5, step: 1 }, { type: InputTypes.NUMBER, name: "residualDetectability", label: "Detection after", min: 1, max: 5, step: 1 },
  ],
  row: (values, before) => ({ key: before?.key ?? null, materialId: before?.materialId ?? null, source: chosenNumber(riskSources, values.source), cause: values.cause, processStep: textOrNull(values.processStep), effect: values.effect, attributeKeys: values.attributes.map((item) => item.value),
    severity: values.severity, probability: values.probability, detectability: values.detectability, mitigation: textOrNull(values.mitigation), residualProbability: Number.isNaN(values.residualProbability) ? null : values.residualProbability, residualDetectability: Number.isNaN(values.residualDetectability) ? null : values.residualDetectability }),
};

const controlSchema = z.object({ type: chosen("Choose the kind of control"), name: needed("Name the control", 500), limit: needed("Write the limit", 1000), method: optional(1000), attributes: z.array(choiceSchema).min(1, "Choose the attributes it controls"), justification: optional() });
const controlKind: RowKind<Control, z.infer<typeof controlSchema>, AttributeContext> = {
  title: "Control strategy", one: "control", empty: "Say how every critical attribute is kept within its target.", wide: true,
  headings: { name: ["Control", "Name"], type: ["Kind", "Type", "Control type"], limit: ["Limit", "Acceptance criteria", "Target"], attributes: ["Controls", "Attributes", "Attributes controlled", "Attribute", "CQA"], justification: ["Why", "Justification", "Rationale", "Reason"] },
  columns: (context) => [{ id: "name", header: "Control", text: (row) => row.name }, { id: "type", header: "Kind", size: 190, text: (row) => word(controlTypes, row.type) }, { id: "limit", header: "Limit", text: (row) => row.limit }, { id: "method", header: "Method", text: (row) => row.method }, { id: "attributes", header: "Controls", text: (row) => namesOf(row.attributeKeys, context) }],
  schema: () => controlSchema,
  values: (row, _rows, context) => ({ type: choiceOf(controlTypes, row?.type ?? 1), name: row?.name ?? "", limit: row?.limit ?? "", method: row?.method ?? "", attributes: picked(row?.attributeKeys, context), justification: row?.justification ?? "" }),
  fields: (_values, context) => [{ type: InputTypes.TEXT, name: "name", label: "Control", required: true }, { type: InputTypes.SELECT, mode: "single", source: "sync", name: "type", label: "Kind", required: true, options: choices(controlTypes) },
    { type: InputTypes.TEXT, name: "limit", label: "Limit", required: true }, { type: InputTypes.TEXT, name: "method", label: "Method" },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "attributes", label: "Attributes it controls", required: true, options: attributeChoices(context), className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "justification", label: "Why this limit", rows: 2, className: "md:col-span-2" }],
  row: (values) => ({ type: chosenNumber(controlTypes, values.type), name: values.name, limit: values.limit, method: textOrNull(values.method), attributeKeys: values.attributes.map((item) => item.value), justification: textOrNull(values.justification) }),
};

export default function DesignEditor({ content, onChange }: EditorProps) {
  const design: Content = content.productDesign ?? {};
  const context = { attributes: design.attributes ?? [] };
  const change = onChange ? (part: Partial<Content>) => onChange({ ...content, productDesign: { ...design, ...part } }) : null;
  return <div className="min-w-0 space-y-6">
    <Rows kind={profileKind} context={null} rows={design.profile ?? []} onChange={change ? (profile) => change({ profile }) : undefined} />
    <Rows kind={attributeKind} context={null} rows={design.attributes ?? []} onChange={change ? (attributes) => change({ attributes: withKeys("A", attributes) }) : undefined} />
    <Rows kind={riskKind} context={context} rows={design.risks ?? []} onChange={change ? (risks) => change({ risks: withKeys("R", risks) }) : undefined} />
    <Rows kind={controlKind} context={context} rows={design.controls ?? []} onChange={change ? (controls) => change({ controls }) : undefined} />
  </div>;
}
