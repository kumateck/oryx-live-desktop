import { useState, type ReactNode } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { decision } from "../lib/ledger";
import { StatusBadge } from "./ledger-frame";
import { twoLines } from "./paged-table";

export type Answer = { data?: unknown; error?: Parameters<typeof apiErrorMessage>[0] };
/** Why the server refused, or null. */
/** What a person typed, as a sentence that another one can follow. */
export const sentence = (text: string) => /[.!?]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`;

export const refusal = (answer: Answer) => answer.error ? apiErrorMessage(answer.error) : null;

/** One form of credit and collections. It checks the permission again, sends once, and keeps what was typed when the server refuses. */
export function SaveDialog<TValues extends FieldValues>({ permissionKey, title, description, form, fields, submitLabel, done, problem = null, wide = false, footnote = null, send, onClose }: {
  permissionKey: string; title: string; description: string; form: UseFormReturn<TValues>; fields: readonly WizardField<TValues>[]; submitLabel: string; done: string; problem?: string | null; wide?: boolean; footnote?: ReactNode; send: (values: TValues) => Promise<Answer>; onClose: () => void }) {
  const permission = usePermissionAction(permissionKey); const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage(""); setBusy(true);
    const refused = refusal(await send(values)); setBusy(false);
    if (refused) { setMessage(refused); return; }
    toast.success(done); onClose();
  });
  return <FormDialog wide={wide} allowed={permission.allowed} title={title} description={description} form={form} fields={fields} submitLabel={submitLabel} busy={busy} message={message || (problem ?? "")} footnote={footnote} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

interface Asked { status: number; createdById: string; createdBy: string | null; decidedBy: string | null; decisionReason: string | null }
/** Where a request stands, and who has to act or did. `now` says more about an approved one. */
export function AskedState({ row, me, now }: { row: Asked; me: string | undefined; now?: { label: string; note?: ReactNode; quiet?: boolean } | undefined }) {
  const approved = row.status === decision.approved;
  const label = row.status === decision.waiting ? "Awaiting approval" : row.status === decision.rejected ? "Rejected" : now?.label ?? "Approved";
  const note = row.status === decision.waiting ? row.createdById === me ? "Another person must approve it" : `Asked by ${row.createdBy ?? "–"}` : approved ? now?.note ?? (row.decidedBy ? `Approved by ${row.decidedBy}` : null) : row.decisionReason;
  return twoLines(<StatusBadge status={approved && now?.quiet ? decision.waiting : row.status} label={label} />, note);
}

/** What the ledger did with an approved request. */
export const postedNow = (row: { entry: { number: number | null } | null; waitReason: string | null }, unchanged = false) =>
  row.entry ? { label: "Posted", note: `Entry ${row.entry.number ?? ""}` } : row.waitReason ? { label: "Approved", note: `Not posted yet: ${row.waitReason}` } : unchanged ? { label: "Approved", note: "Nothing changed, so nothing is posted" } : { label: "Approved", note: "ORYX is posting it now" };
