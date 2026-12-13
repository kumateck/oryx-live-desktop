import { useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type FieldValues, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { permissionDeniedMessage, usePermissionAction } from "@/shared/auth/use-permission-action";

export type Refusal = Parameters<typeof apiErrorMessage>[0];
export type Sent = Promise<{ error?: Refusal } | object>;

/** A form in a dialog that does one permitted thing: it checks the key again just before sending, and stays open with the reason when the server refuses. */
export function ActionForm<T extends FieldValues>({ require, title, description, form, fields, submitLabel, done, wide, columns, footnote, disabled = false, run, onClose }: {
  require: string; title: string; description: string; form: UseFormReturn<T>; fields: readonly WizardField<T>[]; submitLabel: string; done: string; wide?: boolean; columns?: string; footnote?: ReactNode; disabled?: boolean;
  run: (values: T) => Sent; onClose: () => void }) {
  const permission = usePermissionAction(require);
  const [message, setMessage] = useState("");
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied) return;
    const result = await run(values);
    if ("error" in result && result.error) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(done);
    onClose();
  });
  return <FormDialog allowed={permission.allowed && !disabled} title={title} description={description} form={form} fields={fields} submitLabel={submitLabel} busy={form.formState.isSubmitting}
    message={message || (permission.allowed ? "" : permissionDeniedMessage)} wide={wide ?? false} {...(columns ? { columns } : {})} footnote={footnote} onSubmit={(event) => { void submit(event); }} onClose={onClose} />;
}

/** The password a person signs with. It proves who they are at the moment of signing and is never kept. */
export const password = z.string().min(1, "Enter your password to sign");
export const passwordNote = "Your password is your signature.";

const signSchema = z.object({ comment: z.string().max(2000, "Keep this under 2000 characters"), password });
type SignValues = z.infer<typeof signSchema>;
/** Signs one step. The description says what the signature means. */
export function SignDialog({ require, title, description, commentLabel = "Comment", commentRequired = false, submitLabel, done, run, onClose }: {
  require: string; title: string; description: string; commentLabel?: string; commentRequired?: boolean; submitLabel: string; done: string; run: (values: SignValues) => Sent; onClose: () => void }) {
  const schema = commentRequired ? signSchema.extend({ comment: z.string().trim().min(1, "This is needed before you sign").max(2000, "Keep this under 2000 characters") }) : signSchema;
  const form = useForm<SignValues>({ resolver: zodResolver(schema), defaultValues: { comment: "", password: "" } });
  const fields: WizardField<SignValues>[] = [
    { type: InputTypes.TEXTAREA, name: "comment", label: commentLabel, rows: 3, required: commentRequired, className: "md:col-span-2" },
    { type: InputTypes.PASSWORD, name: "password", label: "Password", required: true, description: passwordNote, className: "md:col-span-2" },
  ];
  return <ActionForm require={require} title={title} description={description} form={form} fields={fields} submitLabel={submitLabel} done={done} run={run} onClose={onClose} />;
}
