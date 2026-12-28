import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AttachmentOpener } from "@/shared/attachments/attachment-opener";
import { kindFromName } from "@/shared/attachments/file-kind";
import { FileKindIcon } from "@/shared/attachments/file-kind-icon";
import type { AttachedFile } from "@/shared/attachments/file-type";
import type { PermissionRequirement } from "@/shared/auth/access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { FormDialog } from "@/shared/forms/form-dialog";
import { InputTypes } from "@/shared/forms/input-types";
import type { RecordFile } from "./training-api";

export const documentAccept = ".png,.jpg,.jpeg,.webp,.pdf,.docx,.xlsx", largestDocument = 10 * 1024 * 1024;
/** Adds one file and says why it could not, or nothing when it is saved. */
export type AddDocument = (file: File) => Promise<string | null>;

/** Adds files one by one. Returns those that were refused with the server's reasons. */
export async function addDocuments(files: readonly File[], add: AddDocument) {
  const left: File[] = [], reasons: string[] = [];
  for (const file of files) { const refused = await add(file); if (refused) { left.push(file); reasons.push(`${file.name}: ${refused}`); } }
  return { left, message: reasons.join(" ") };
}

function List({ files, fileOf }: { files: readonly RecordFile[]; fileOf: (file: RecordFile) => AttachedFile }) {
  return files.length ? <ul className="divide-y rounded-lg border">{files.map((file) => <li key={file.id} className="flex min-w-0 items-center gap-3 p-3 text-sm">
    <FileKindIcon kind={kindFromName(file.name)} className="size-9" /><span className="min-w-0 flex-1"><AttachmentOpener file={fileOf(file)} /></span></li>)}</ul>
    : <p className="text-sm text-muted-foreground">No files yet.</p>;
}

const filesSchema = z.object({ files: z.array(z.instanceof(File)).min(1, "Choose at least one file") });
type Values = z.infer<typeof filesSchema>;
interface Shown { title: string; files: readonly RecordFile[]; fileOf: (file: RecordFile) => AttachedFile; onClose: () => void }

function AddRecordFiles({ title, files, fileOf, add, require, onClose }: Shown & { add: AddDocument; require: PermissionRequirement }) {
  const form = useForm<Values>({ resolver: zodResolver(filesSchema), defaultValues: { files: [] } });
  const permission = usePermissionAction(require);
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied) return;
    setBusy(true);
    const { left, message: refused } = await addDocuments(values.files, add);
    setBusy(false);
    if (values.files.length > left.length) toast.success(values.files.length - left.length === 1 ? "File added" : "Files added");
    if (!left.length) { onClose(); return; }
    // Only what was refused stays, so trying again does not add the others twice.
    form.setValue("files", left);
    setMessage(refused);
  });
  return <FormDialog allowed={permission.allowed} title={title} description="Photos, PDF, .docx or .xlsx, up to 10 MB each. Files stay with the record and cannot be removed." form={form} columns="" submitLabel="Add files" busy={busy} message={message}
    onClose={onClose} onSubmit={(event) => { void submit(event); }} footnote={<List files={files} fileOf={fileOf} />}
    fields={[{ type: InputTypes.UPLOAD, mode: "multiple", name: "files", label: "Add files", required: true, accept: documentAccept, maxSizeBytes: largestDocument }]} />;
}

/** The documents of one training record, with a way to add more for people who may. */
export function RecordFilesDialog({ add, require, ...shown }: Shown & { add: AddDocument | null; require: PermissionRequirement }) {
  if (add) return <AddRecordFiles {...shown} add={add} require={require} />;
  return <Dialog open onOpenChange={(open) => { if (!open) shown.onClose(); }}><DialogContent className="sm:max-w-xl">
    <DialogHeader><DialogTitle>{shown.title}</DialogTitle><DialogDescription>Only people who may see this record can open its files.</DialogDescription></DialogHeader>
    <DialogBody><List files={shown.files} fileOf={shown.fileOf} /></DialogBody>
    <DialogFooter><Button type="button" variant="outline" onClick={shown.onClose}>Close</Button></DialogFooter>
  </DialogContent></Dialog>;
}
