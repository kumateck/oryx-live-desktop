import { formatDateTime } from "@/shared/format/dates";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { PrintFacts, PrintHeader, PrintSignatures } from "@/shared/print/print-sheet";
import { PrintMode } from "../components/print-mode";
import { documentLabel, type DocumentKind } from "../lib/access";
import type { RndDocument } from "../lib/api";
import { DocumentStatus, documentStatuses, word } from "../lib/labels";
import { DocumentEditor } from "./editors";

/** A controlled document on paper. The status is printed on it, so a draft cannot be mistaken for an approved copy. */
export function DocumentPrint({ document, kind, onClose }: { document: RndDocument; kind: DocumentKind; onClose: () => void }) {
  const reference = `${document.code ?? ""} version ${document.version ?? 1}`;
  const approved = document.status === DocumentStatus.approved;
  return <PrintPreviewDialog title={`${documentLabel(kind)} ${reference}`} landscape note={approved ? null : `This version is ${word(documentStatuses, document.status).toLowerCase()}. It is not approved for use.`} onClose={onClose}>
    <PrintHeader title={documentLabel(kind)} reference={reference} aside={<p>{approved ? "Approved" : `${word(documentStatuses, document.status)}: not for use`}</p>} />
    <PrintFacts facts={[{ label: "Title", value: document.title }, { label: "Project", value: [document.projectCode, document.projectTitle].filter(Boolean).join(" · ") }, { label: "Formula", value: document.formulaVersion ? `Version ${document.formulaVersion}` : null }, { label: "Reason for this version", value: document.changeReason }]} />
    <PrintMode value><DocumentEditor kind={kind} content={document.content ?? {}} projectId={document.rndProjectId ?? ""} transferId={document.rndTechnologyTransferId} /></PrintMode>
    <PrintSignatures signers={[{ role: "Written by", name: document.author?.name ?? null, signedOn: formatDateTime(document.submittedAt) }, { role: "Reviewed by", name: document.reviewedBy?.name ?? null, signedOn: formatDateTime(document.reviewedAt) }, { role: "Approved by", name: document.approvedBy?.name ?? null, signedOn: formatDateTime(document.approvedAt) }]} />
  </PrintPreviewDialog>;
}
