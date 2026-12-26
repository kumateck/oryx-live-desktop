import { Paperclip } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { RecordFilesDialog, type AddDocument } from "@/shared/training/record-files";
import { useAddFileMutation, useEhsFile } from "../api/report-api";
import { certificateStateLabels, current, endingSoon, expired, replaced, withdrawn, type CertificateState } from "../lib/certificates";
import { fileKeys } from "../lib/reports";
import type { OwnCertificate } from "../schemas/certificate-schema";

const tones = { [current]: "outline", [endingSoon]: "secondary", [expired]: "destructive", [withdrawn]: "outline", [replaced]: "outline" } as const;
export function CertificateStateBadge({ state }: { state: CertificateState }) { return <Badge variant={tones[state]}>{certificateStateLabels[state]}</Badge>; }

export const lastDay = (row: OwnCertificate) => formatDate(row.expiresOn) ?? "Does not end";
/** The number, who gave it, and its files. */
export function CertificateDocument({ row, label, onOpen }: { row: OwnCertificate; label: string; onOpen: () => void }) {
  if (!row.documentNumber && !row.issuedBy && !row.files.length) return "–";
  return <span className="break-words">{row.documentNumber}{row.issuedBy ? <span className="block text-muted-foreground">{row.issuedBy}</span> : null}
    {row.files.length ? <Button type="button" size="sm" variant="link" className="h-auto p-0 text-foreground underline decoration-primary underline-offset-4" aria-label={label} onClick={onOpen}><Paperclip />{row.files.length === 1 ? "1 file" : `${row.files.length} files`}</Button> : null}</span>;
}

/** Adds one file to a certificate; the server checks who may. */
export function useAddCertificateFile() {
  const [add] = useAddFileMutation();
  return (recordId: string): AddDocument => async (file) => { const result = await add({ owner: "TrainingRecord", recordId, file, showsInjury: false }); return "error" in result ? apiErrorMessage(result.error) : null; };
}
export function CertificateFiles({ row, title, addable = false, onClose }: { row: OwnCertificate; title: string; addable?: boolean; onClose: () => void }) {
  const fileOf = useEhsFile(), add = useAddCertificateFile();
  return <RecordFilesDialog title={title} files={row.files} fileOf={fileOf} add={addable ? add(row.id) : null} require={fileKeys.add} onClose={onClose} />;
}
