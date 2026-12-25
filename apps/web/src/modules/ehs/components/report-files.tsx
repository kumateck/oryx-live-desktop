import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2, Upload } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions/confirm-action-dialog";
import { AttachmentOpener } from "@/shared/attachments/attachment-opener";
import { kindFromName } from "@/shared/attachments/file-kind";
import { FileKindIcon } from "@/shared/attachments/file-kind-icon";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { FormDialog } from "@/shared/forms/form-dialog";
import { InputTypes } from "@/shared/forms/input-types";
import { reportAudit, useAddFileMutation, useEhsFile, useRemoveFileMutation, type FileOwner } from "../api/report-api";
import { fileAccept, fileKeys, largestFile } from "../lib/reports";
import { filesSchema, type FilesValues, type ReportFile } from "../schemas/report-schema";

function AddFilesDialog({ owner, recordId, questionId, askInjury, onClose }: { owner: FileOwner; recordId: string; questionId?: string | undefined; askInjury: boolean; onClose: () => void }) {
  const form = useForm<FilesValues>({ resolver: zodResolver(filesSchema), defaultValues: { files: [], showsInjury: false } });
  const permission = usePermissionAction(fileKeys.add);
  const [add] = useAddFileMutation();
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied) return;
    setBusy(true);
    const left: File[] = [], failures: string[] = [];
    for (const file of values.files) {
      const result = await add({ owner, recordId, questionId, file, showsInjury: askInjury && values.showsInjury });
      if ("error" in result) { left.push(file); failures.push(`${file.name}: ${apiErrorMessage(result.error)}`); }
    }
    setBusy(false);
    if (values.files.length > left.length) toast.success(values.files.length - left.length === 1 ? "File added" : "Files added");
    if (!left.length) { onClose(); return; }
    // Only what failed stays, so trying again does not add the others twice.
    form.setValue("files", left);
    setMessage(failures.join(" "));
  });
  return <FormDialog allowed={permission.allowed} title="Add files" description="Photos, PDF, .docx or .xlsx, up to 10 MB each." form={form} columns="" submitLabel="Add files" busy={busy} message={message} onClose={onClose} onSubmit={(event) => { void submit(event); }}
    fields={[{ type: InputTypes.UPLOAD, mode: "multiple", name: "files", label: "Files", required: true, accept: fileAccept, maxSizeBytes: largestFile },
      ...(askInjury ? [{ type: InputTypes.SWITCH, name: "showsInjury", label: "These files show an injury", description: "Then only people who may see injury details can open them." } as const] : [])]} />;
}

/** The files of a record, finding or action, or those that answer a question. Each opens only for people who may see it, so there is no link to copy. */
export function ReportFiles({ owner = "Report", recordId, questionId, askInjury, files, open, addable = open, title = "Files" }: { owner?: FileOwner; recordId: string; questionId?: string | undefined; askInjury: boolean; files: readonly ReportFile[]; open: boolean; addable?: boolean; title?: string }) {
  const { has } = useAccess();
  const fileOf = useEhsFile();
  const [remove] = useRemoveFileMutation();
  const [adding, setAdding] = useState(false), [removing, setRemoving] = useState<ReportFile | null>(null);
  return <section className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-semibold">{title} ({files.length})</h2>
      {addable && has(fileKeys.add) ? <Button type="button" size="sm" variant="outline" onClick={() => setAdding(true)}><Upload />Add files</Button> : null}</div>
    {files.length ? <ul className="divide-y rounded-lg border">{files.map((file) => <li key={file.id} className="flex min-w-0 flex-wrap items-center gap-3 p-3 text-sm">
      <FileKindIcon kind={kindFromName(file.name)} className="size-9" />
      <span className="min-w-0 flex-1"><AttachmentOpener file={fileOf(file)} /><span className="block text-muted-foreground">{[file.addedBy, formatDateTime(file.addedAt)].filter(Boolean).join(" · ")}</span></span>
      {file.showsInjury ? <Badge variant="destructive">Shows an injury</Badge> : null}
      {open && has(fileKeys.remove) ? <Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove ${file.name}`} onClick={() => setRemoving(file)}><Trash2 /></Button> : null}
    </li>)}</ul> : <p className="text-sm text-muted-foreground">No files you can open.</p>}
    {adding ? <AddFilesDialog owner={owner} recordId={recordId} questionId={questionId} askInjury={askInjury} onClose={() => setAdding(false)} /> : null}
    {removing ? <ConfirmActionDialog title="Remove file" description={`Remove ${removing.name}? Nobody can open it afterwards.`} confirmLabel="Remove" busyLabel="Removing…" require={fileKeys.remove} onClose={() => setRemoving(null)}
      onConfirm={async () => { const result = await remove({ ...reportAudit, id: removing.id }); if ("error" in result) return apiErrorMessage(result.error); toast.success("File removed"); return null; }} /> : null}
  </section>;
}
