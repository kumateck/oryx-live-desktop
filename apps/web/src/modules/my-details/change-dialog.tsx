import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { DetailField as F, DetailKind, detailChangesApi, detailFieldLabels, ownDetailsPermissions, type MyDetails } from "@/shared/hr/detail-changes-api";
import { changeBody, maritalChoices, schemaFor, startValues, type ChangeValues } from "./schema";

type Field = WizardField<ChangeValues>;
type TextName = Exclude<keyof ChangeValues, "maritalStatus">;
const line = (name: TextName, field: F, tel = false): Field => ({ type: InputTypes.TEXT, name, label: detailFieldLabels[field], ...(tel ? { inputMode: "tel" as const } : {}) });
const reason: Field = { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", rows: 2, className: "md:col-span-2" };
const fieldsOf: Record<DetailKind, Field[]> = {
  [DetailKind.Personal]: [
    line("firstName", F.FirstName), line("lastName", F.LastName), line("phoneNumber", F.PhoneNumber, true),
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "maritalStatus", label: detailFieldLabels[F.MaritalStatus], options: maritalChoices },
    line("residentialAddress", F.ResidentialAddress), line("region", F.Region),
    line("emergencyName", F.EmergencyContactName), line("emergencyPhone", F.EmergencyContactNumber, true), line("emergencyRelationship", F.EmergencyContactRelationship), line("emergencyAddress", F.EmergencyContactAddress),
    line("kinName", F.NextOfKinName), line("kinPhone", F.NextOfKinNumber, true), line("kinRelationship", F.NextOfKinRelationship), line("kinAddress", F.NextOfKinAddress),
    { type: InputTypes.TEXTAREA, name: "other", label: "Anything else", rows: 2, className: "md:col-span-2", description: "For example a new child, a parent's details, or something to remove. HR enters this by hand." }, reason,
  ],
  [DetailKind.Bank]: [line("bankName", F.BankName), line("bankBranch", F.BankBranch), line("bankAccountNumber", F.BankAccountNumber), reason],
  [DetailKind.Identity]: [line("ssnitNumber", F.SsnitNumber), line("ghanaCardNumber", F.GhanaCardNumber), reason],
};
const words: Record<DetailKind, { title: string; description: string }> = {
  [DetailKind.Personal]: { title: "Change my contact and personal details", description: "Change what is different and leave the rest. Your record stays as it is until HR approves." },
  [DetailKind.Bank]: { title: "Change my bank details", description: "Your salary goes to the new account once this is approved. Check the number with your bank first." },
  [DetailKind.Identity]: { title: "Change my identity numbers", description: "Your record stays as it is until this is approved. You may be asked to show the card." },
};

/** Asks for a change to the signed-in person's own record. Nothing changes until somebody else approves it. */
export function ChangeDialog({ mine, kind, onClose }: { mine: MyDetails; kind: DetailKind; onClose: () => void }) {
  const [ask, asking] = detailChangesApi.useRequestDetailChangeMutation();
  const permission = usePermissionAction(ownDetailsPermissions.ask);
  const schema = useMemo(() => schemaFor(mine), [mine]);
  const form = useForm<ChangeValues>({ resolver: zodResolver(schema), defaultValues: startValues(mine) });
  const submit = useSave<ChangeValues>((values) => ask(changeBody(kind, values)), "Request sent", onClose, permission.check);
  return <SettingsFormDialog {...words[kind]} form={form} fields={fieldsOf[kind]} saving={asking.isLoading} submitDisabled={!permission.allowed} message={submit.message} submitLabel="Send request" onClose={onClose} onSubmit={submit.submit} />;
}
