import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { DetailKind, decisionRules, detailChangesApi, detailFieldLabels, type DetailChange } from "@/shared/hr/detail-changes-api";

const schema = z.object({ note: z.string().trim().max(500, "Keep the note under 501 characters") });
type Values = z.infer<typeof schema>;
const fields: WizardField<Values>[] = [{ type: InputTypes.TEXTAREA, name: "note", label: "Note", rows: 2, className: "md:col-span-2", description: "The employee sees it. For example, what you checked." }];

export function ApproveDialog({ change, onClose }: { change: DetailChange; onClose: () => void }) {
  const [decide, deciding] = detailChangesApi.useDecideDetailChangeMutation();
  const permission = usePermissionAction(decisionRules[change.kind].approve);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { note: "" } });
  const submit = useSave<Values>((values) => decide({ id: change.id, decision: "approve", note: values.note }), "Request approved", onClose, permission.check);
  const values = change.lines.map((line) => `${detailFieldLabels[line.field]}: ${line.newValue ?? ""}`).join("; ");
  return <SettingsFormDialog title={`Approve for ${change.staffName}`} form={form} fields={fields} saving={deciding.isLoading} submitDisabled={!permission.allowed} message={submit.message} submitLabel="Approve" onClose={onClose} onSubmit={submit.submit}
    description={<span className="block space-y-2 break-words">
      {values ? <span className="block">This saves {values}.</span> : null}
      {change.kind === DetailKind.Bank ? <span className="block">Salaries are paid to this account from the next bank payment. Confirm it with the employee in person or by phone first.</span> : null}
      {change.other ? <span className="block">Enter this on the employee&apos;s record yourself: {change.other}</span> : null}
    </span>} />;
}
