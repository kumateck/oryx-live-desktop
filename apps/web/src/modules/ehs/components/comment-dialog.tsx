import { useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCommentAsTeamMutation, useCommentOnOwnMutation, useFinishActionMutation } from "../api/action-api";
import { reportAudit, useAddFileMutation } from "../api/report-api";
import { useDiscard } from "../hooks/use-discard";
import { actionKeys } from "../lib/actions";
import { ehsPermissions } from "../lib/ehs";
import { fileAccept, fileKeys, incident, largestFile } from "../lib/reports";
import { commentSchema, doneSchema, type Action, type CommentValues } from "../schemas/action-schema";

/** `own` and `team` add a comment, each with its own key; `done` says what was done and finishes the action. */
export function CommentDialog({ action, as, onClose }: { action: Action; as: "own" | "team" | "done"; onClose: () => void }) {
  const [version] = useState(action.version);
  const { has } = useAccess();
  const [commentOwn] = useCommentOnOwnMutation(), [commentTeam] = useCommentAsTeamMutation(), [finish] = useFinishActionMutation(), [addFile] = useAddFileMutation();
  const permission = usePermissionAction(as === "team" ? actionKeys.edit : ehsPermissions.ownWork);
  // Set once the comment is saved, so that trying again after a refused file does not write it twice.
  const [saved, setSaved] = useState(false);
  const comment = useRef<string | undefined>(undefined);
  const done = as === "done", told = saved || action.comments.length > 0 || action.files.length > 0, withFiles = has(fileKeys.add);
  const schema = useMemo(() => done || saved ? doneSchema(told) : commentSchema, [done, saved, told]);
  const form = useForm<CommentValues>({ resolver: zodResolver(schema), defaultValues: { text: "", files: [], showsInjury: false } });
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty, onClose);
  const fields: WizardField<CommentValues>[] = [
    ...(saved ? [] : [{ type: InputTypes.TEXTAREA, name: "text", label: done ? "What did you do?" : "Comment", required: !done || !told, rows: 4, description: "Do not write the names of people who were hurt." }] satisfies WizardField<CommentValues>[]),
    ...(withFiles ? [{ type: InputTypes.UPLOAD, mode: "multiple", name: "files", label: "Photos and documents", accept: fileAccept, maxSizeBytes: largestFile, description: "Photos, PDF, .docx or .xlsx, up to 10 MB each." }] satisfies WizardField<CommentValues>[] : []),
    ...(withFiles && action.reportKind === incident ? [{ type: InputTypes.SWITCH, name: "showsInjury", label: "These files show an injury", description: "Then only people who may see injury details can open them." }] satisfies WizardField<CommentValues>[] : []),
  ];
  /** Saves the comment and its files. Answers why something is left to do, or null. */
  const send = async (values: CommentValues): Promise<string | null> => {
    if (values.text) {
      const request = { ...reportAudit, id: action.id, domainEntitiesEhsAddEhsCommentRequest: { text: values.text } };
      const result = await (as === "team" ? commentTeam(request) : commentOwn(request));
      if ("error" in result) return apiErrorMessage(result.error);
      comment.current = String(result.data);
      setSaved(true);
      form.setValue("text", "");
    }
    const left: File[] = [], failures: string[] = [];
    for (const file of values.files) {
      const result = await addFile({ owner: "Action", recordId: action.id, commentId: comment.current, file, showsInjury: action.reportKind === incident && values.showsInjury });
      if ("error" in result) { left.push(file); failures.push(`${file.name}: ${apiErrorMessage(result.error)}`); }
    }
    form.setValue("files", left);
    return failures.length ? `Your comment is saved, but not every file. ${failures.join(" ")}` : null;
  };
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied) return;
    setBusy(true);
    try {
      // Files can only be added while the action is open, so they go before the last step. A comment alone goes with it.
      const early = !done || values.files.length > 0;
      const problem = early ? await send(values) : null;
      if (problem) { setMessage(problem); return; }
      if (done) {
        const result = await finish({ ...reportAudit, id: action.id, domainEntitiesEhsFinishEhsActionRequest: { comment: early ? null : values.text || null, version } });
        if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
      }
      toast.success(done ? `${action.number} is done` : "Comment added");
      onClose();
    } finally { setBusy(false); }
  });
  return <FormDialog allowed={permission.allowed} title={done ? `Finish ${action.number}` : `Comment on ${action.number}`} description={done ? "Say what you did, or show it with a file. You cannot change the action afterwards." : "Everybody who may see this action can read it."} form={form} fields={fields} columns=""
    submitLabel={done ? "Mark as done" : saved ? "Add files" : "Add comment"} busy={busy} message={message} footnote={notice} onClose={close} onSubmit={(event) => { void submit(event); }} />;
}
