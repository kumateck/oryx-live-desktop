import { costRequest, given, planRequest, settledRequest, type AssetFormValues } from "./asset-forms";
import { dateText } from "./ledger";

/** The form of a new asset as the server wants it. */
export function assetRequest(values: AssetFormValues, requestId: string, takeOn: boolean) {
  const byEntry = !takeOn && values.settled === "entry";
  return { requestId, name: values.name, number: values.number || null, classId: values.class?.value ?? "", parentId: values.parent?.value ?? null, takeOn, date: values.date ? dateText(values.date) : "", reason: values.reason, factory: values.factory, serialNumber: values.serial || null, note: values.note || null,
    equipmentId: values.equipment?.value ?? null, taxClass: values.taxClass?.value ?? null,
    details: { costs: takeOn ? [{ kind: 0 as const, amount: values.price }] : costRequest(values), currencyId: takeOn || byEntry ? null : values.currency?.value ?? null, ...(takeOn ? {} : settledRequest(values)), depreciated: takeOn || byEntry ? given(values.depreciated) ?? 0 : 0, readyOn: values.building || !values.readyOn ? null : dateText(values.readyOn),
      plan: planRequest(values), location: values.location || null, departmentId: values.department?.value ?? null, custodian: values.custodian || null, taxAmount: takeOn ? null : given(values.taxAmount), privateCar: values.privateCar },
    parts: values.parent ? [] : values.parts.map((part) => ({ name: part.name, serialNumber: part.serial || null, amount: part.amount, depreciated: takeOn ? given(part.depreciated) ?? 0 : 0, plan: planRequest(part) })) };
}
