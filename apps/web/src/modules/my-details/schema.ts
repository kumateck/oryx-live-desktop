import { z } from "zod";
import { choiceSchema } from "@/shared/hr/hr-records";
import { DetailField as F, DetailKind, type DetailChangeBody, type MyDetails } from "@/shared/hr/detail-changes-api";

const line = (most: number) => z.string().trim().max(most, `Keep this under ${most + 1} characters`);
const phone = /^\+?[0-9 ()-]{7,20}$/, card = /^GHA-\d{9}-\d$/, account = /^\d{6,20}$/;
export const changeFormSchema = z.object({
  firstName: line(100), lastName: line(100), phoneNumber: line(20), residentialAddress: line(150), region: line(100), maritalStatus: choiceSchema.nullable(),
  emergencyName: line(100), emergencyPhone: line(15), emergencyRelationship: line(20), emergencyAddress: line(50), kinName: line(100), kinPhone: line(15), kinRelationship: line(20), kinAddress: line(50),
  bankName: line(200), bankBranch: line(200), bankAccountNumber: line(20), ssnitNumber: line(13), ghanaCardNumber: line(15), reason: line(500), other: line(1000),
});
export type ChangeValues = z.infer<typeof changeFormSchema>;
type TextName = Exclude<keyof ChangeValues, "maritalStatus" | "reason" | "other">;
const fieldOf: Record<TextName, F> = {
  firstName: F.FirstName, lastName: F.LastName, phoneNumber: F.PhoneNumber, residentialAddress: F.ResidentialAddress, region: F.Region,
  emergencyName: F.EmergencyContactName, emergencyPhone: F.EmergencyContactNumber, emergencyRelationship: F.EmergencyContactRelationship, emergencyAddress: F.EmergencyContactAddress,
  kinName: F.NextOfKinName, kinPhone: F.NextOfKinNumber, kinRelationship: F.NextOfKinRelationship, kinAddress: F.NextOfKinAddress,
  bankName: F.BankName, bankBranch: F.BankBranch, bankAccountNumber: F.BankAccountNumber, ssnitNumber: F.SsnitNumber, ghanaCardNumber: F.GhanaCardNumber,
};
const names = Object.keys(fieldOf) as TextName[];
export const maritalChoices = [{ value: "0", label: "Single" }, { value: "1", label: "Married" }];
const stored = (mine: MyDetails, field: F) => mine.values.find((row) => row.field === field)?.value ?? "";

export function startValues(mine: MyDetails): ChangeValues {
  const texts = Object.fromEntries(names.map((name) => [name, stored(mine, fieldOf[name])])) as Record<TextName, string>;
  return { ...texts, maritalStatus: maritalChoices.find((row) => row.label === stored(mine, F.MaritalStatus)) ?? null, reason: "", other: "" };
}
/** Only what the person changes is checked and counted, so an old value written another way does not stop them. */
export const schemaFor = (mine: MyDetails) => {
  const start = startValues(mine);
  return changeFormSchema.superRefine((values, context) => {
    const changed = (name: TextName) => values[name] !== "" && values[name] !== start[name];
    const say = (path: keyof ChangeValues, message: string) => context.addIssue({ code: "custom", path: [path], message });
    for (const name of ["phoneNumber", "emergencyPhone", "kinPhone"] as const) if (changed(name) && !phone.test(values[name])) say(name, "Enter a valid phone number");
    if (changed("ghanaCardNumber") && !card.test(values.ghanaCardNumber)) say("ghanaCardNumber", "Use GHA-XXXXXXXXX-X");
    if (changed("bankAccountNumber") && !account.test(values.bankAccountNumber)) say("bankAccountNumber", "Enter digits only, at least 6");
    if (changed("bankName") && !changed("bankAccountNumber")) say("bankAccountNumber", "Enter the account number at the new bank");
    if (!names.some(changed) && values.maritalStatus?.value === start.maritalStatus?.value && !values.other) say("reason", "Change at least one detail first");
  });
};
export function changeBody(kind: DetailKind, values: ChangeValues): DetailChangeBody {
  const { reason, bankName, bankBranch, bankAccountNumber, ssnitNumber, ghanaCardNumber } = values;
  if (kind === DetailKind.Bank) return { kind, reason, bankName, bankBranch, bankAccountNumber };
  if (kind === DetailKind.Identity) return { kind, reason, ssnitNumber, ghanaCardNumber };
  return { kind, reason, other: values.other, firstName: values.firstName, lastName: values.lastName, phoneNumber: values.phoneNumber, residentialAddress: values.residentialAddress, region: values.region,
    maritalStatus: values.maritalStatus ? Number(values.maritalStatus.value) : null,
    emergencyContact: { fullName: values.emergencyName, contactNumber: values.emergencyPhone, relationship: values.emergencyRelationship, residentialAddress: values.emergencyAddress },
    nextOfKin: { fullName: values.kinName, contactNumber: values.kinPhone, relationship: values.kinRelationship, residentialAddress: values.kinAddress } };
}
