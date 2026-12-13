import { useState, type ReactNode } from "react";
import { ConfirmActionDialog, ReasonDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { send } from "@/shared/hr/hr-records";
import type { Sent } from "./action-form";

interface StepProps { require: string; title: string; description: string; confirmLabel: string; done: string; onClose: () => void }

/** Asks before a step that needs nothing more than a yes. */
export function ConfirmStep({ require, title, description, confirmLabel, done, destructive = false, children, run, onClose }: StepProps & { destructive?: boolean; children?: ReactNode; run: () => Sent }) {
  const permission = usePermissionAction(require);
  return <ConfirmActionDialog require={require} title={title} description={description} confirmLabel={confirmLabel} busyLabel="Saving…" destructive={destructive} onClose={onClose} onConfirm={() => send(permission.check, run, done)}>{children}</ConfirmActionDialog>;
}

/** Asks for the reason a step must carry. */
export function ReasonStep({ require, title, description, label = "Reason", confirmLabel, done, run, onClose }: StepProps & { label?: string; run: (reason: string) => Sent }) {
  const permission = usePermissionAction(require);
  return <ReasonDialog require={require} title={title} description={description} label={label} maxLength={2000} confirmLabel={confirmLabel} busyLabel="Saving…" onClose={onClose} onConfirm={(reason) => send(permission.check, () => run(reason), done)} />;
}

/** The dialog a record page has open, if any. */
export function useOpenDialog<T extends string>() {
  const [open, setOpen] = useState<T | null>(null);
  return { open, show: setOpen, close: () => setOpen(null) };
}
