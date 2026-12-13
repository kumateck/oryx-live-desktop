import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import type * as Rnd from "@/shared/api/generated/rnd";
import { InputTypes } from "@/shared/forms/input-types";
import { chosen } from "@/shared/hr/hr-records";
import { Details } from "../components/details";
import { Rows, type RowKind } from "../components/rows";
import { choiceOf, choices, chosenNumber, riskLevels, transferAreas, unitRoles, word } from "../lib/labels";
import { needed, nextKey, optional, textOrNull } from "../lib/values";
import type { EditorProps } from "./editor-types";

type Content = Rnd.DomainEntitiesRndDocumentsRndTransferProtocolContent;
type Gap = Rnd.DomainEntitiesRndDocumentsRndTransferGap;
type Comparison = Rnd.DomainEntitiesRndDocumentsRndTransferComparison;
type Responsibility = Rnd.DomainEntitiesRndDocumentsRndTransferResponsibility;
type Criterion = Rnd.DomainEntitiesRndDocumentsRndTransferCriterion;

const gapSchema = z.object({ area: chosen("Choose the area"), finding: needed("Write what was found, even when there is no gap"), risk: chosen("Choose the risk"), action: optional(), owner: chosen("Choose who acts"), evidence: optional() })
  .refine((values) => values.risk?.value === "0" || values.action.trim() !== "", { path: ["action"], message: "A medium or high risk needs an action" });
const gapKind: RowKind<Gap, z.infer<typeof gapSchema>, null> = {
  title: "Gap assessment", one: "finding", empty: "Compare the two units area by area. Record a finding for each area, even when there is no gap.", wide: true,
  columns: () => [{ id: "area", header: "Area", size: 150, text: (row) => word(transferAreas, row.area) }, { id: "finding", header: "Finding", text: (row) => row.finding },
    { id: "risk", header: "Risk", size: 100, text: (row) => word(riskLevels, row.risk), cell: (row) => <Badge variant={row.risk === 2 ? "destructive" : row.risk === 1 ? "secondary" : "outline"}>{word(riskLevels, row.risk)}</Badge> },
    { id: "action", header: "Action", text: (row) => row.action }, { id: "owner", header: "Owner", size: 170, text: (row) => word(unitRoles, row.owner) }, { id: "evidence", header: "Evidence", text: (row) => row.evidence }],
  schema: () => gapSchema,
  values: (row, rows) => ({ area: choiceOf(transferAreas, row?.area ?? Math.max(0, transferAreas.findIndex((_, area) => !rows.some((item) => item.area === area)))), finding: row?.finding ?? "", risk: choiceOf(riskLevels, row?.risk ?? 0), action: row?.action ?? "", owner: choiceOf(unitRoles, row?.owner ?? 1), evidence: row?.evidence ?? "" }),
  fields: () => [{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "area", label: "Area", required: true, options: choices(transferAreas) }, { type: InputTypes.SELECT, mode: "single", source: "sync", name: "risk", label: "Risk", required: true, options: choices(riskLevels) },
    { type: InputTypes.TEXTAREA, name: "finding", label: "Finding", required: true, rows: 3, className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "action", label: "Action", rows: 2, className: "md:col-span-2" },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "owner", label: "Who acts", required: true, options: choices(unitRoles) }, { type: InputTypes.TEXT, name: "evidence", label: "Evidence it was done", description: "Needed for a high risk before approval." }],
  row: (values) => ({ area: chosenNumber(transferAreas, values.area), finding: values.finding, risk: chosenNumber(riskLevels, values.risk), action: textOrNull(values.action), owner: chosenNumber(unitRoles, values.owner), evidence: textOrNull(values.evidence) }),
};

const comparisonSchema = z.object({ item: needed("Name what is compared", 500), sending: needed("Describe the sending unit", 1000), receiving: needed("Describe the receiving unit", 1000), isEquivalent: z.boolean(), justification: optional() })
  .refine((values) => values.isEquivalent || values.justification.trim() !== "", { path: ["justification"], message: "Say why the transfer can still go on" });
const comparisonKind: RowKind<Comparison, z.infer<typeof comparisonSchema>, null> = {
  title: "Comparison of the two units", one: "comparison", empty: "Compare equipment, batch size and critical parameters.", wide: true,
  columns: () => [{ id: "item", header: "Compared", text: (row) => row.item }, { id: "sending", header: "Sending unit", text: (row) => row.sending }, { id: "receiving", header: "Receiving unit", text: (row) => row.receiving }, { id: "same", header: "Equivalent", size: 120, text: (row) => row.isEquivalent ? "Yes" : "No" }, { id: "why", header: "Why it is acceptable", text: (row) => row.justification }],
  schema: () => comparisonSchema, values: (row) => ({ item: row?.item ?? "", sending: row?.sending ?? "", receiving: row?.receiving ?? "", isEquivalent: row?.isEquivalent ?? true, justification: row?.justification ?? "" }),
  fields: () => [{ type: InputTypes.TEXT, name: "item", label: "What is compared", required: true, placeholder: "Granulator", className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "sending", label: "Sending unit", required: true, rows: 2 }, { type: InputTypes.TEXTAREA, name: "receiving", label: "Receiving unit", required: true, rows: 2 },
    { type: InputTypes.CHECKBOX, name: "isEquivalent", label: "They are equivalent", className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "justification", label: "Why it is acceptable", rows: 2, className: "md:col-span-2" }],
  row: (values) => ({ ...values, justification: textOrNull(values.justification) }),
};

const responsibilitySchema = z.object({ unit: chosen("Choose the unit"), responsibility: needed("Write what they are responsible for") });
const responsibilityKind: RowKind<Responsibility, z.infer<typeof responsibilitySchema>, null> = {
  title: "Responsibilities", one: "responsibility", empty: "Say what R&D, Production, QA and QC each do.",
  columns: () => [{ id: "unit", header: "Unit", size: 220, text: (row) => word(unitRoles, row.unit) }, { id: "what", header: "Responsible for", text: (row) => row.responsibility }],
  schema: () => responsibilitySchema, values: (row, rows) => ({ unit: choiceOf(unitRoles, row?.unit ?? Math.max(0, unitRoles.findIndex((_, unit) => !rows.some((item) => item.unit === unit)))), responsibility: row?.responsibility ?? "" }),
  fields: () => [{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "unit", label: "Unit", required: true, options: choices(unitRoles), className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "responsibility", label: "Responsible for", required: true, rows: 3, className: "md:col-span-2" }],
  row: (values) => ({ unit: chosenNumber(unitRoles, values.unit), responsibility: values.responsibility }),
};

const criterionSchema = z.object({ name: needed("Name the criterion", 500), requirement: needed("Write what must be shown", 1000) });
const criterionKind: RowKind<Criterion, z.infer<typeof criterionSchema>, null> = {
  title: "Acceptance criteria", one: "criterion", empty: "Agree what counts as success before the work starts. The report answers each one.",
  columns: () => [{ id: "name", header: "Criterion", text: (row) => row.name }, { id: "requirement", header: "Requirement", text: (row) => row.requirement }],
  schema: () => criterionSchema, values: (row) => ({ name: row?.name ?? "", requirement: row?.requirement ?? "" }),
  fields: () => [{ type: InputTypes.TEXT, name: "name", label: "Criterion", required: true, className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "requirement", label: "Requirement", required: true, rows: 2, className: "md:col-span-2" }],
  row: (values, before) => ({ key: before?.key ?? null, ...values }),
};

const schema = z.object({ objective: optional(4000), scope: optional(4000), sendingUnit: optional(500), receivingUnit: optional(500), batchesRequired: z.number("Enter how many batches").int("Enter a whole number").min(1, "At least one batch is needed").max(20, "Enter 1 to 20"), analyticalTransfer: optional(4000), training: optional(4000) });
export default function TransferProtocolEditor({ content, onChange }: EditorProps) {
  const protocol: Content = content.transferProtocol ?? {};
  const change = onChange ? (part: Partial<Content>) => onChange({ ...content, transferProtocol: { ...protocol, ...part } }) : null;
  return <div className="min-w-0 space-y-6">
    <Details title="About this transfer" schema={schema} onSave={change ? (values) => change({ objective: textOrNull(values.objective), scope: textOrNull(values.scope), sendingUnit: textOrNull(values.sendingUnit), receivingUnit: textOrNull(values.receivingUnit), batchesRequired: values.batchesRequired, analyticalTransfer: textOrNull(values.analyticalTransfer), training: textOrNull(values.training) }) : undefined}
      values={{ objective: protocol.objective ?? "", scope: protocol.scope ?? "", sendingUnit: protocol.sendingUnit ?? "", receivingUnit: protocol.receivingUnit ?? "", batchesRequired: protocol.batchesRequired || 3, analyticalTransfer: protocol.analyticalTransfer ?? "", training: protocol.training ?? "" }}
      facts={[["Sending unit", protocol.sendingUnit], ["Receiving unit", protocol.receivingUnit], ["Batches required", protocol.batchesRequired], ["Objective", protocol.objective], ["Scope", protocol.scope], ["Transfer of the methods", protocol.analyticalTransfer], ["Training", protocol.training]]}
      fields={[{ type: InputTypes.TEXT, name: "sendingUnit", label: "Sending unit", placeholder: "Research and development" }, { type: InputTypes.TEXT, name: "receivingUnit", label: "Receiving unit", placeholder: "Production" },
        { type: InputTypes.NUMBER, name: "batchesRequired", label: "Batches required", required: true, min: 1, max: 20, step: 1, description: "Three consecutive batches are usual." }, { type: InputTypes.TEXTAREA, name: "objective", label: "Objective", rows: 3, className: "md:col-span-2" },
        { type: InputTypes.TEXTAREA, name: "scope", label: "Scope", rows: 3, className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "analyticalTransfer", label: "Transfer of the methods", rows: 3, className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "training", label: "Training", rows: 3, className: "md:col-span-2" }]} />
    <Rows kind={gapKind} context={null} rows={protocol.gaps ?? []} onChange={change ? (gaps) => change({ gaps }) : undefined} />
    <Rows kind={comparisonKind} context={null} rows={protocol.comparisons ?? []} onChange={change ? (comparisons) => change({ comparisons }) : undefined} />
    <Rows kind={responsibilityKind} context={null} rows={protocol.responsibilities ?? []} onChange={change ? (responsibilities) => change({ responsibilities }) : undefined} />
    <Rows kind={criterionKind} context={null} rows={protocol.criteria ?? []} onChange={change ? (rows) => change({ criteria: rows.map((row) => row.key ? row : { ...row, key: nextKey("K", rows.map((item) => item.key)) }) }) : undefined} />
  </div>;
}
