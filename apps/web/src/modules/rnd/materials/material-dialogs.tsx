import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { rndApi } from "@/shared/api/generated/rnd";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { dated, sentDay, writtenDay } from "@/shared/hr/hr-records";
import { ActionForm } from "../components/action-form";
import { keys } from "../lib/access";
import { audit, type Lot, type Weighing } from "../lib/api";
import { amount, maybeNumber, needed, optional, orNull, positive, textOrNull } from "../lib/values";

export const lotName = (lot: Lot) => `${lot.materialName ?? "Material"}, lot ${lot.lotNumber ?? "?"}`;

/** Packaging is counted, so it has no tare, balance or calibration. */
export const isCounted = (lot: Lot) => lot.kind === 1;
const weighSchema = (correcting: boolean, counted: boolean) => z.object({ gross: positive(counted ? "Enter the number used" : "Enter the gross weight"), tare: z.number("Enter the tare weight").min(0, "The tare cannot be below zero"), balance: counted ? z.string() : needed("Enter the balance number", 100), calibrationValidUntil: counted ? z.date().nullable() : dated("Enter the date the balance's calibration ends"), correctionReason: correcting ? needed(`Say why the ${counted ? "count" : "weight"} is being corrected`) : z.string() })
  .refine((values) => values.gross > values.tare, { path: ["gross"], message: "The gross weight must be more than the tare" });
type WeighValues = z.infer<ReturnType<typeof weighSchema>>;
export function WeighDialog({ lot, correcting, onClose }: { lot: Lot; correcting?: Weighing | undefined; onClose: () => void }) {
  const [weigh] = rndApi.usePostApiV1RndMaterialLotsByLotIdWeighingsMutation();
  const counted = isCounted(lot);
  const form = useForm<WeighValues>({ resolver: zodResolver(weighSchema(Boolean(correcting), counted)), defaultValues: { gross: Number.NaN, tare: correcting?.tare ?? 0, balance: correcting?.balance ?? "", calibrationValidUntil: writtenDay(correcting?.calibrationValidUntil), correctionReason: "" } });
  const [gross, tare] = useWatch({ control: form.control, name: ["gross", "tare"] });
  const net = gross - tare, left = (lot.quantity ?? 0) - (lot.weighed ?? 0) + (correcting?.net ?? 0);
  const fields: WizardField<WeighValues>[] = [
    ...(counted ? [{ type: InputTypes.NUMBER, name: "gross", label: `Number used${lot.unit ? `, ${lot.unit}` : ""}`, required: true, min: 0, description: `${amount(Number(left.toPrecision(12)), lot.unit) ?? "0"} is left to count.`, className: "md:col-span-2" } as const] : [
    { type: InputTypes.NUMBER, name: "gross", label: `Gross, ${lot.unit ?? ""}`, required: true, min: 0 }, { type: InputTypes.NUMBER, name: "tare", label: `Tare, ${lot.unit ?? ""}`, required: true, min: 0, description: net > 0 ? `Net ${amount(Number(net.toPrecision(12)), lot.unit) ?? ""}. ${amount(Number(left.toPrecision(12)), lot.unit) ?? ""} is left to weigh.` : "" },
    { type: InputTypes.TEXT, name: "balance", label: "Balance number", required: true }, { type: InputTypes.DATE, name: "calibrationValidUntil", label: "Calibration ends", required: true }] as const),
    ...(correcting ? [{ type: InputTypes.TEXTAREA, name: "correctionReason", label: "Why it is corrected", required: true, rows: 2, className: "md:col-span-2" } as const] : []),
  ];
  return <ActionForm require={keys.weigh} title={`${counted ? correcting ? "Correct the count of" : "Count" : correcting ? "Correct the weight of" : "Weigh"} ${lotName(lot)}`} description={correcting ? `The earlier ${counted ? "count" : "weight"} stays on record beside the new one.` : `A second person checks each ${counted ? "count" : "weight"} before the material is used.`} form={form} fields={fields} submitLabel={counted ? "Record count" : "Record weight"} done={counted ? "Count recorded" : "Weight recorded"} onClose={onClose}
    run={(values) => values.calibrationValidUntil || counted ? weigh({ ...audit, lotId: lot.id ?? "", domainEntitiesRndMaterialsWeighRndMaterialRequest: { gross: values.gross, tare: values.tare, balance: counted ? null : values.balance, calibrationValidUntil: values.calibrationValidUntil ? sentDay(values.calibrationValidUntil) : null, correctsId: correcting?.id ?? null, correctionReason: correcting ? values.correctionReason.trim() : null } }) : Promise.resolve({})} />;
}

const reconcileSchema = z.object({ returned: maybeNumber.refine((value) => !(value < 0), "Enter zero or more"), destroyed: maybeNumber.refine((value) => !(value < 0), "Enter zero or more"), note: optional() });
/** Accounts for everything issued: used by weight, returned, destroyed, and whatever is missing. */
export function ReconcileDialog({ lot, onClose }: { lot: Lot; onClose: () => void }) {
  const [reconcile] = rndApi.usePostApiV1RndMaterialLotsByLotIdReconcileMutation();
  const form = useForm<z.infer<typeof reconcileSchema>>({ resolver: zodResolver(reconcileSchema), defaultValues: { returned: Number.NaN, destroyed: Number.NaN, note: "" } });
  const [returned, destroyed] = useWatch({ control: form.control, name: ["returned", "destroyed"] });
  const missing = Number(((lot.quantity ?? 0) - (lot.weighed ?? 0) - (orNull(returned) ?? 0) - (orNull(destroyed) ?? 0)).toPrecision(12));
  return <ActionForm require={keys.reconcile} title={`Account for ${lotName(lot)}`} description={`${amount(lot.quantity, lot.unit) ?? ""} was issued and ${amount(lot.weighed, lot.unit) ?? "none"} was weighed out. Say what happened to the rest.`} form={form} submitLabel="Save" done="Material accounted for" onClose={onClose}
    footnote={<p role="status" className="text-sm">{missing === 0 ? "Everything is accounted for." : missing < 0 ? `That is ${amount(-missing, lot.unit) ?? ""} more than was issued.` : `${amount(missing, lot.unit) ?? ""} is not accounted for. Explain it below.`}</p>}
    fields={[{ type: InputTypes.NUMBER, name: "returned", label: `Returned to the store, ${lot.unit ?? ""}`, min: 0 }, { type: InputTypes.NUMBER, name: "destroyed", label: `Destroyed, ${lot.unit ?? ""}`, min: 0 }, { type: InputTypes.TEXTAREA, name: "note", label: "Explanation", required: missing !== 0, rows: 3, className: "md:col-span-2" }]}
    run={(values) => reconcile({ ...audit, lotId: lot.id ?? "", domainEntitiesRndMaterialsReconcileRndMaterialRequest: { returnedQuantity: orNull(values.returned) ?? 0, destroyedQuantity: orNull(values.destroyed) ?? 0, note: textOrNull(values.note) } })} />;
}
