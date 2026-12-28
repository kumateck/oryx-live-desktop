import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { FormDialog } from "@/shared/forms/form-dialog";
import { InputTypes } from "@/shared/forms/input-types";
import { ehsPermissions } from "../lib/ehs";
import { longText } from "../schemas/report-schema";

const schemaOf = (needed: boolean) => z.object({ notes: longText(4000).refine((value) => !needed || value !== "", "Write closing notes, because this audit has no checklist") });
/** The lead auditor hands the audit in with closing notes. Without a checklist the notes are all there is, so they are needed. */
export function SubmitAuditDialog({ number, notes, needed, onSubmit, onClose }: { number: string; notes: string; needed: boolean; onSubmit: (notes: string) => Promise<void>; onClose: () => void }) {
  const form = useForm<{ notes: string }>({ resolver: zodResolver(schemaOf(needed)), defaultValues: { notes } });
  const permission = usePermissionAction(ehsPermissions.ownWork);
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied) return;
    setBusy(true);
    await onSubmit(values.notes);
  });
  return <FormDialog allowed={permission.allowed} title={`Submit ${number}`} description="Nobody can change the answers afterwards, unless the EHS team returns the audit to you." form={form} columns="" submitLabel="Submit" busy={busy} message={message} onClose={onClose} onSubmit={(event) => { void submit(event); }}
    fields={[{ type: InputTypes.TEXTAREA, name: "notes", label: "Closing notes", required: needed, rows: 5, description: "The overall result of the audit." }]} />;
}
