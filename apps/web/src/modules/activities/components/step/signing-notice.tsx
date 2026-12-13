import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ReasonDialog } from "@/shared/actions";
import type { PermissionRequirement } from "@/shared/auth/access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { stepSigningApi, type SigningAction, type SigningRefusal } from "@/shared/step-signing/step-signing-api";

/**
 * Shown when the server will not take a signature because the person is off shift or not trained. It lets them give
 * the reason and sign, or ask someone else to allow it. `onSign` sends the same work again with the reason and
 * returns why it failed, or null.
 */
export function SigningNotice({ refusal, stepId, action, require, onSign }: {
  refusal: SigningRefusal; stepId: string; action: SigningAction; require: PermissionRequirement; onSign: (reason: string) => Promise<string | null>;
}) {
  const [request] = stepSigningApi.useRequestStepExceptionMutation();
  const permission = usePermissionAction(require);
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState(false);
  const ask = async (reason: string): Promise<string | null> => {
    const denied = permission.check();
    if (denied) return denied;
    const result = await request({ productionActivityStepId: stepId, action, reason });
    if ("error" in result) return apiErrorMessage(result.error);
    setAsked(true);
    toast.success("Exception requested");
    return null;
  };
  return <div role="alert" className="flex flex-wrap items-center gap-3 rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm">
    <p className="min-w-0 flex-1 break-words">{asked ? "Your request was sent. Sign again once it is approved, or now if no approval is set up for it." : refusal.text}</p>
    {refusal.needs === "nothing" || asked ? null : <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>{refusal.needs === "reason" ? "Give a reason and sign" : "Ask for an exception"}</Button>}
    {open && refusal.needs === "reason" ? <ReasonDialog require={require} title="Sign with a reason?" description={refusal.text} label="Reason" maxLength={500}
      confirmLabel="Sign with this reason" busyLabel="Signing…" onClose={() => setOpen(false)} onConfirm={onSign} /> : null}
    {open && refusal.needs === "exception" ? <ReasonDialog require={require} title="Ask for an exception?" description={refusal.text} label="Why you should sign it" maxLength={500}
      confirmLabel="Send request" busyLabel="Sending…" onClose={() => setOpen(false)} onConfirm={ask} /> : null}
  </div>;
}
