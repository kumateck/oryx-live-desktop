import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useUpdateProductReleaseTestsMutation } from "../../api/product-api";
import { productReleaseTestPermissions } from "../../lib/product-access";
import { releaseTestsFormSchema, type ReleaseTests, type ReleaseTestsForm } from "../../schemas/release-tests-schema";

const fields: WizardField<ReleaseTestsForm>[] = [
  { type: InputTypes.CHECKBOX, name: "intermediate", label: "Intermediate" },
  { type: InputTypes.CHECKBOX, name: "bulk", label: "Bulk" },
  { type: InputTypes.CHECKBOX, name: "finished", label: "Finished" },
  { type: InputTypes.TEXTAREA, name: "reason", label: "Reason for the change", required: true, className: "md:col-span-3" },
];

export function ReleaseTestsDialog({ productId, tests, onClose }: { productId: string; tests: ReleaseTests; onClose: () => void }) {
  // The list refreshes in the background; a save is judged against the one the person opened.
  const [opened] = useState(tests);
  const [save, mutation] = useUpdateProductReleaseTestsMutation();
  const permission = usePermissionAction({ kind: "all", permissions: [productReleaseTestPermissions.edit] });
  const [message, setMessage] = useState("");
  const form = useForm<ReleaseTestsForm>({ resolver: zodResolver(releaseTestsFormSchema),
    defaultValues: { intermediate: opened.intermediate, bulk: opened.bulk, finished: opened.finished, reason: "" } });
  const finished = form.watch("finished");
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied) return;
    const result = await save({ productId, module: "Quality Assurance", subModule: "Products",
      domainEntitiesProductsUpdateProductReleaseTestsRequest: { ...values, seenNumber: opened.number } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Tests required for release changed.");
    onClose();
  });

  return <Dialog open onOpenChange={(open) => { if (!open && !mutation.isLoading) onClose(); }}>
    <DialogContent className="sm:max-w-xl">
      <DialogHeader><DialogTitle>Tests required for release</DialogTitle>
        <DialogDescription>Choose the stages that must be tested before QA may release a batch. Your name, the time and the reason are kept.</DialogDescription></DialogHeader>
      <form noValidate onSubmit={(event) => { event.stopPropagation(); void submit(event); }} className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
        <DialogBody className="space-y-4">
          <FormWizard form={form} fields={fields} className="md:grid-cols-3" />
          {finished ? null : <p className="text-sm text-destructive">Without the finished stage, a batch can be released with no test of the finished product.</p>}
          {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="outline" disabled={mutation.isLoading} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={mutation.isLoading || !permission.allowed}>{mutation.isLoading ? <><Spinner />Saving…</> : "Save"}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
