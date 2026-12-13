import { Fragment } from "react";
import { formatDateTime } from "@/shared/format/dates";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { PrintFacts, PrintHeader } from "@/shared/print/print-sheet";
import { PrintRows, PrintSigned, type Col } from "../components/tables";
import type { Deviation, Lot, TestRow, Trial, Weighing } from "../lib/api";
import { deviationStatuses, dispositions, lotStatuses, outcomes, scales, severities, stageStatuses, testStatuses, trialPurposes, trialStatuses, word } from "../lib/labels";
import { amount } from "../lib/values";
import { who } from "../tests/test-columns";
import { inOrder } from "./entries";
import { entryDefs } from "./stage-panel";
import { formulaDefs } from "./trial-columns";

const choice = (words: readonly string[], value: number | null | undefined) => value === null || value === undefined ? null : word(words, value);
const lots: readonly Col<Lot>[] = [{ id: "material", header: "Material", text: (row) => `${row.materialName ?? ""}, lot ${row.lotNumber ?? "?"}` }, { id: "requisition", header: "Requisition", text: (row) => row.requisitionCode }, { id: "status", header: "Status", text: (row) => word(lotStatuses, row.status) }, { id: "quantity", header: "Issued", text: (row) => amount(row.quantity, row.unit) }, { id: "weighed", header: "Weighed", text: (row) => amount(row.weighed, row.unit) },
  { id: "returned", header: "Returned", text: (row) => amount(row.returnedQuantity, row.unit) }, { id: "destroyed", header: "Destroyed", text: (row) => amount(row.destroyedQuantity, row.unit) }, { id: "variance", header: "Not accounted for", text: (row) => [amount(row.variance, row.unit), row.reconciliationNote].filter(Boolean).join(": ") }, { id: "issued", header: "Issued by", text: (row) => who(row.issuedBy, row.issuedAt) }];
const weights: readonly Col<Weighing & { material: string; unit: string | null }>[] = [{ id: "material", header: "Material", text: (row) => row.material }, { id: "gross", header: "Gross", text: (row) => amount(row.gross, row.unit) }, { id: "tare", header: "Tare", text: (row) => amount(row.tare, row.unit) }, { id: "net", header: "Net", text: (row) => amount(row.net, row.unit) },
  { id: "balance", header: "Balance", text: (row) => row.balance }, { id: "by", header: "Weighed by", text: (row) => [row.weighedByName, formatDateTime(row.weighedAt)].filter(Boolean).join(", ") }, { id: "check", header: "Checked by", text: (row) => row.isCorrected ? "Corrected later" : [row.checkedByName, formatDateTime(row.checkedAt)].filter(Boolean).join(", ") || "Not checked" }, { id: "why", header: "Correction", text: (row) => row.correctionReason }];
const tests: readonly Col<TestRow>[] = [{ id: "code", header: "Request", text: (row) => row.code }, { id: "ar", header: "AR number", text: (row) => row.arNumber }, { id: "stage", header: "Stage", text: (row) => row.stageName }, { id: "status", header: "Decision", text: (row) => word(testStatuses, row.status) }, { id: "when", header: "Decided", text: (row) => formatDateTime(row.decidedAt) }];
const deviations: readonly Col<Deviation>[] = [{ id: "code", header: "Deviation", text: (row) => row.code }, { id: "what", header: "What happened", text: (row) => row.description }, { id: "severity", header: "Severity", text: (row) => choice(severities, row.severity) }, { id: "impact", header: "What it means", text: (row) => row.impact }, { id: "action", header: "What was done", text: (row) => row.correctiveAction }, { id: "status", header: "Status", text: (row) => word(deviationStatuses, row.status) }];

/** The whole batch record on paper: formula, materials, weights, every stage entry with its corrections, tests and signatures. */
export function TrialPrint({ trial, onClose }: { trial: Trial; onClose: () => void }) {
  const unit = trial.batchSizeUoM?.symbol, reviewed = Boolean(trial.recordReviewedAt);
  return <PrintPreviewDialog title={`${trial.batchCode ?? ""} batch record`} landscape note={reviewed ? null : "This record has not been reviewed yet."} onClose={onClose}>
    <PrintHeader title="R&D batch record" reference={trial.batchCode} aside={<p>{reviewed ? "Reviewed record" : "Not reviewed"}{trial.developmentUseOnly ? ". Development use only" : ""}</p>} />
    <PrintFacts facts={[{ label: "Project", value: [trial.projectCode, trial.projectTitle].filter(Boolean).join(" · ") }, { label: "Purpose", value: `${word(trialPurposes, trial.purpose)}, ${word(scales, trial.scaleType).toLowerCase()}` }, { label: "Batch size", value: amount(trial.batchSize, unit) }, { label: "Supplied by", value: trial.department?.name }, { label: "Formula", value: trial.formulaVersion ? `Version ${trial.formulaVersion}` : null },
      { label: "Procedure", value: trial.procedureCode ? `${trial.procedureCode} version ${trial.procedureVersion ?? 1}` : "Stages written for this trial" }, { label: "Status", value: word(trialStatuses, trial.status) }, { label: "Started", value: who(trial.startedBy, trial.startedAt) }, { label: "Closed", value: who(trial.endedBy, trial.endedAt) }, { label: "Outcome", value: choice(outcomes, trial.outcome) },
      { label: "Yield", value: trial.actualYield === null || trial.actualYield === undefined ? null : `${amount(trial.actualYield, unit) ?? ""}${trial.yieldPercent ? ` (${trial.yieldPercent.toFixed(2)} %)` : ""}` }, { label: "Product", value: [choice(dispositions, trial.productDisposition), trial.productDispositionNote].filter(Boolean).join(": ") }, { label: "Limited to development", value: trial.developmentUseOnly ? trial.developmentUseReason : null },
      { label: "Conclusion", value: trial.conclusion }, { label: "Why it was aborted", value: trial.abortReason }]} />
    <PrintRows title="Formula" rows={trial.formula ?? []} defs={formulaDefs} empty="The trial has not started." /><PrintRows title="Materials" rows={trial.materials ?? []} defs={lots} empty="No materials." />
    <PrintRows title="Weights" rows={(trial.materials ?? []).flatMap((lot) => (lot.weighings ?? []).map((row) => ({ ...row, material: `${lot.materialName ?? ""}, lot ${lot.lotNumber ?? "?"}`, unit: lot.unit ?? null })))} defs={weights} empty="Nothing was weighed." />
    {(trial.stages ?? []).map((stage) => <Fragment key={stage.id}><h2>Stage {stage.number}. {stage.name}</h2><PrintFacts facts={[{ label: "Status", value: word(stageStatuses, stage.status) }, { label: "Started", value: who(stage.startedBy, stage.startedAt) }, { label: "Finished", value: who(stage.finishedBy, stage.finishedAt) }, { label: "Instructions", value: stage.instructions }, { label: "Done and seen", value: stage.notes }, { label: "Why it was added", value: stage.addedReason }, { label: "Why it was skipped", value: stage.skipReason }]} />
      {stage.entries?.length ? <PrintRows title={`Recorded at stage ${stage.number ?? ""}`} rows={inOrder(stage)} defs={entryDefs} empty="" /> : null}</Fragment>)}
    <PrintRows title="QC tests" rows={trial.testRequests ?? []} defs={tests} empty="No samples were sent to QC." /><PrintRows title="Deviations" rows={trial.deviations ?? []} defs={deviations} empty="No deviations." />
    <PrintSigned signatures={trial.signatures} />
  </PrintPreviewDialog>;
}
