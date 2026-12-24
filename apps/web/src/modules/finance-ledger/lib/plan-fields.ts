import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import type { AssetFormValues, ChangeFormValues, PlanValues } from "./asset-forms";
import { costKinds, method, methods, methodNumber } from "./assets";

/** What each way to depreciate asks for. The same questions everywhere, by the name each form gives them. */
export function planQuestions(chosen: PlanValues["method"], currency: string) {
  const number = methodNumber(chosen?.value);
  return { life: number === method.straight || number === method.reducing, rate: number === method.reducing, units: number === method.units, left: number !== undefined && number !== method.none, leftLabel: `Worth at the end, in ${currency}` };
}
export function planFields(plan: PlanValues["method"], currency: string): WizardField<AssetFormValues>[] {
  const ask = planQuestions(plan, currency);
  return [{ type: InputTypes.SELECT, name: "method", label: "Depreciation", mode: "single", source: "sync", options: [...methods], required: true, placeholder: "How it loses value" },
    ...(ask.life ? [{ type: InputTypes.NUMBER, name: "months", label: "Life in months", min: 1, required: true, description: "5 years is 60 months." } as const] : []),
    ...(ask.rate ? [{ type: InputTypes.NUMBER, name: "yearRate", label: "Rate of a year, in %", min: 0, max: 100, required: true } as const] : []),
    ...(ask.units ? [{ type: InputTypes.NUMBER, name: "units", label: "What it can make in its life", min: 0, required: true } as const] : []),
    ...(ask.left ? [{ type: InputTypes.NUMBER, name: "residual", label: ask.leftLabel, min: 0 } as const] : [])];
}
export function changePlanFields(plan: PlanValues["method"], currency: string): WizardField<ChangeFormValues>[] {
  const ask = planQuestions(plan, currency);
  return [{ type: InputTypes.SELECT, name: "method", label: "Depreciation from now on", mode: "single", source: "sync", options: [...methods], required: true, placeholder: "How it loses value" },
    ...(ask.life ? [{ type: InputTypes.NUMBER, name: "months", label: "Life that is left, in months", min: 1, required: true } as const] : []),
    ...(ask.rate ? [{ type: InputTypes.NUMBER, name: "yearRate", label: "Rate of a year, in %", min: 0, max: 100, required: true } as const] : []),
    ...(ask.units ? [{ type: InputTypes.NUMBER, name: "units", label: "What it can still make", min: 0, required: true } as const] : []),
    ...(ask.left ? [{ type: InputTypes.NUMBER, name: "residual", label: ask.leftLabel, min: 0 } as const] : [])];
}
/** One field for each kind of cost. What stays empty is not on the bill. */
export const billCosts = costKinds.map((item) => ({ type: InputTypes.NUMBER, name: item.name, label: item.label, min: 0 }) as const);
