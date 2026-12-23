import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import type { PermissionRequirement } from "../auth/access";
import { permissionDeniedMessage, usePermissionAction } from "../auth/use-permission-action";

/**
 * Asks before an action that removes or changes a record, opened from a menu item. Render it only
 * while it should show. `onConfirm` returns the reason it failed, or null when it worked; a failure
 * keeps the dialog open with the reason. `secondary` is another way to confirm, shown beside the main button.
 */
export function ConfirmActionDialog({ title, description, confirmLabel, busyLabel, destructive = true, require, onConfirm, secondary, onClose, children }: {
  children?: ReactNode;
  title: string;
  description: string;
  confirmLabel: string;
  busyLabel: string;
  destructive?: boolean;
  require: PermissionRequirement;
  onConfirm: () => Promise<string | null>;
  secondary?: { label: string; busyLabel: string; onConfirm: () => Promise<string | null> };
  onClose: () => void;
}) {
  const [running, setRunning] = useState<"main" | "secondary" | null>(null);
  const busy = running !== null;
  const [error, setError] = useState("");
  const permission = usePermissionAction(require);
  const run = async (which: "main" | "secondary") => {
    const confirm = which === "main" ? onConfirm : secondary?.onConfirm;
    if (busy || !confirm) return;
    const denied = permission.check();
    if (denied) { setError(denied); return; }
    setRunning(which); setError("");
    try { const failure = await confirm(); if (failure) setError(failure); else onClose(); }
    catch { setError("The request could not be completed. Try again."); }
    finally { setRunning(null); }
  };
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}><DialogContent>
    <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
    <DialogBody className="space-y-3"><DialogDescription className="break-words">{description}</DialogDescription>
      {children}
      {error || !permission.allowed ? <p role="alert" className="break-words text-sm text-destructive">{error || permissionDeniedMessage}</p> : null}</DialogBody>
    <DialogFooter>
      <Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
      {secondary ? <Button type="button" variant="outline" disabled={busy || !permission.allowed} onClick={() => void run("secondary")}>{running === "secondary" ? <><Spinner />{secondary.busyLabel}</> : secondary.label}</Button> : null}
      <Button type="button" variant={destructive ? "destructive" : "default"} disabled={busy || !permission.allowed} onClick={() => void run("main")}>{running === "main" ? <><Spinner />{busyLabel}</> : confirmLabel}</Button>
    </DialogFooter>
  </DialogContent></Dialog>;
}
