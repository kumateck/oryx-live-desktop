import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { ehsAudit, useAddEhsChoiceMutation, useEditEhsChoiceMutation } from "../api/ehs-api";
import { ehsPermissions, type EhsList } from "../lib/ehs";
import { choiceSchema, type Choice, type ChoiceValues } from "../schemas/ehs-schema";

/** Adds a choice at the end of a list, or renames, moves and switches one. */
export function ChoiceDialog({ list, choices, choice, onClose }: { list: EhsList; choices: readonly Choice[]; choice?: Choice; onClose: () => void }) {
  const schema = useMemo(() => choiceSchema(choices.filter((other) => other.id !== choice?.id), choices.length + (choice ? 0 : 1)), [choices, choice]);
  const form = useForm<ChoiceValues>({ resolver: zodResolver(schema), defaultValues: { name: choice?.name ?? "", order: choice?.order ?? choices.length + 1, active: choice?.active ?? true } });
  const [add, adding] = useAddEhsChoiceMutation();
  const [edit, editing] = useEditEhsChoiceMutation();
  const [error, setError] = useState("");
  const [discarding, setDiscarding] = useState(false);
  const permission = usePermissionAction(choice ? ehsPermissions.editChoice : ehsPermissions.addChoice);
  const busy = adding.isLoading || editing.isLoading;
  const dirty = form.formState.isDirty;
  const close = () => { if (busy) return; if (dirty) setDiscarding(true); else onClose(); };
  const fields: WizardField<ChoiceValues>[] = [
    { type: InputTypes.TEXT, name: "name", label: "Name", required: true, ...(choice?.used ? { description: "Records that use this choice will show the new name." } : {}) },
    ...(choice ? [
      { type: InputTypes.NUMBER, name: "order", label: "Place in the list", required: true, min: 1, max: choices.length, step: 1 },
      { type: InputTypes.SWITCH, name: "active", label: "Can be chosen", description: "When off, it stays on old records but cannot be chosen for new ones." },
    ] satisfies WizardField<ChoiceValues>[] : []),
  ];
  const save = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setError(denied ?? "");
    if (denied) return;
    const result = choice
      ? await edit({ ...ehsAudit, id: choice.id, domainEntitiesEhsUpdateEhsListItemRequest: values })
      : await add({ ...ehsAudit, domainEntitiesEhsCreateEhsListItemRequest: { kind: list.kind, name: values.name } });
    if ("error" in result) { setError(apiErrorMessage(result.error)); return; }
    toast.success(choice ? "Choice saved" : "Choice added");
    onClose();
  });

  return <Dialog open onOpenChange={(open) => { if (!open) close(); }}><DialogContent>
    <DialogHeader><DialogTitle>{choice ? "Edit choice" : "Add choice"}</DialogTitle><DialogDescription>{list.label}</DialogDescription></DialogHeader>
    <form noValidate onSubmit={(event) => { void save(event); }} className="flex min-h-0 flex-1 flex-col gap-4">
      <DialogBody className="space-y-4">
        <fieldset disabled={busy}><FormWizard form={form} fields={fields} /></fieldset>
        {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
        {discarding ? <div role="alert" className="space-y-2 rounded-lg border p-3"><p>Discard your unsaved changes?</p><div className="flex gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => setDiscarding(false)}>Keep editing</Button>
          <Button type="button" size="sm" variant="destructive" onClick={onClose}>Discard changes</Button></div></div> : null}
      </DialogBody>
      <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={close}>Cancel</Button>
        <Button type="submit" disabled={busy || !permission.allowed}>{busy ? <><Spinner />Saving…</> : choice ? "Save choice" : "Add choice"}</Button></DialogFooter>
    </form>
  </DialogContent></Dialog>;
}
