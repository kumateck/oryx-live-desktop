import { formatDateTime } from "@/shared/format/dates";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { PrintFacts, PrintHeader, PrintSignatures } from "@/shared/print/print-sheet";
import { PrintRows } from "../components/tables";
import type { TestRequest } from "../lib/api";
import { TestStatus, sampleTypes, signatureMeanings, testStatuses, word } from "../lib/labels";
import { amount } from "../lib/values";
import { everyResult, resultDefs, testDefs, who } from "./test-columns";

/** The R&D certificate of analysis. Until QC decides, it says so on the sheet. */
export function TestPrint({ request, onClose }: { request: TestRequest; onClose: () => void }) {
  const status = word(testStatuses, request.status), decided = (request.status ?? 0) >= TestStatus.released;
  return <PrintPreviewDialog title={`${request.code ?? ""} results`} landscape note={decided ? null : "QC has not decided this sample yet."} onClose={onClose}>
    <PrintHeader title="R&D analytical report" reference={request.arNumber ? `AR ${request.arNumber}` : request.code} aside={<p>{decided ? status : `${status}: no decision yet`}</p>} />
    <PrintFacts facts={[{ label: "Request", value: request.code }, { label: "Project", value: request.projectTitle }, { label: "Batch", value: request.batchCode }, { label: "Taken at", value: request.studyCode ? `Stability study ${request.studyCode}` : request.stageName }, { label: "Sample", value: word(sampleTypes, request.sampleType) },
      { label: "Amount", value: amount(request.sampleQuantity, request.sampleUnit) }, { label: "Sampled", value: who(request.sampledBy, request.sampledAt) }, { label: "Received in QC", value: who(request.receivedBy, request.receivedAt) }, { label: "Decision", value: status }, { label: "Reason", value: request.decisionNote }]} />
    <PrintRows title="Results" rows={request.tests ?? []} defs={testDefs} empty="No tests." /><PrintRows title="Every result entered, corrections included" rows={everyResult(request)} defs={resultDefs} empty="No results." />
    <PrintSignatures signers={(request.signatures ?? []).map((item) => ({ role: word(signatureMeanings, item.meaning), name: item.signerName ?? null, signature: item.signature ?? null, signedOn: formatDateTime(item.signedAt) }))} />
  </PrintPreviewDialog>;
}
