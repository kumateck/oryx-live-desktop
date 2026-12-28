import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import { InputTypes } from "@/shared/forms/input-types";
import { useAddFileMutation } from "../api/report-api";
import { useDiscard } from "../hooks/use-discard";
import { fileKeys } from "../lib/reports";

const start = "data:image/png;base64,";
const schema = z.object({ drawing: z.string().nullable().refine((value) => value?.startsWith(start) === true, "Draw your signature") });
type Values = z.infer<typeof schema>;
/** The drawing as a picture, which is how the server keeps a signature. */
const pictureOf = (drawing: string) => new File([Uint8Array.from(atob(drawing.slice(start.length)), (letter) => letter.charCodeAt(0))], "signature.png", { type: "image/png" });

/** Signs one question of an inspection. */
export function SignDialog({ inspectionId, questionId, question, onClose }: { inspectionId: string; questionId: string; question: string; onClose: () => void }) {
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { drawing: null } });
  const permission = usePermissionAction(fileKeys.add);
  const [add] = useAddFileMutation();
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty, onClose);
  const submit = form.handleSubmit(async ({ drawing }) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied || !drawing) return;
    setBusy(true);
    const result = await add({ owner: "Inspection", recordId: inspectionId, questionId, file: pictureOf(drawing), showsInjury: false });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Signed");
    onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Sign" description={question} form={form} columns="" submitLabel="Sign" busy={busy} message={message} footnote={notice} onClose={close} onSubmit={(event) => { void submit(event); }}
    fields={[{ type: InputTypes.SIGNATURE, name: "drawing", label: "Signature", required: true, description: "Draw it with the pointer, a pen or a finger." }]} />;
}
