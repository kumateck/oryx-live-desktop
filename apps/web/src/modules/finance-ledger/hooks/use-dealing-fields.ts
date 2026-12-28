import type { WizardField } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { claimOptions, dealingKind, dealingKinds, priceBases, settles, type DealingFormValues } from "../lib/dealings";
import { localDay, type LedgerCompany } from "../lib/ledger";
import { useCostAccountLoader } from "./use-dealing-choices";

/** The fields a kind of dealing needs. Goods and payments get their amount from the rows below the form. */
export function useDealingFields(company: LedgerCompany, kind: number | undefined, claim: "yes" | "no", partners: readonly SelectOption[], currencies: readonly SelectOption[]): WizardField<DealingFormValues>[] {
  const accounts = useCostAccountLoader(company); const goods = kind === dealingKind.goods; const settling = settles(kind); const setOff = kind === dealingKind.setOff;
  return [
    { type: InputTypes.SELECT, name: "kind", label: "What it is", mode: "single", source: "sync", options: dealingKinds, required: true }, { type: InputTypes.SELECT, name: "other", label: "Other company", mode: "single", source: "sync", options: partners, required: true },
    ...(kind === undefined || goods || setOff ? [] : [{ type: InputTypes.RADIO, name: "claim", label: "Direction", options: claimOptions(kind) } as const]),
    { type: InputTypes.DATE, name: "date", label: "Date", required: true, minDate: localDay(company.firstDate), maxDate: localDay(company.lastDate) }, ...(settling ? [] : [{ type: InputTypes.DATE, name: "dueDate", label: "Due on" } as const]),
    { type: InputTypes.SELECT, name: "currency", label: "Currency", mode: "single", source: "sync", options: currencies, required: true }, ...(kind === undefined || goods || settling ? [] : [{ type: InputTypes.NUMBER, name: "amount", label: "Amount", min: 0, required: true } as const]),
    ...(goods ? [{ type: InputTypes.SELECT, name: "priceBasis", label: "How the price was set", mode: "single", source: "sync", options: [...priceBases], required: true } as const] : []),
    ...(kind === dealingKind.paidOnBehalf && claim === "no" ? [{ type: InputTypes.SELECT, name: "costAccount", label: "Cost account", mode: "single", source: "async", loadOptions: accounts, required: true } as const] : []),
    { type: InputTypes.TEXT, name: "document", label: "Document number", placeholder: "For example, the invoice" }, { type: InputTypes.TEXT, name: "agreement", label: "Agreement it rests on", required: setOff },
    { type: InputTypes.TEXTAREA, name: "description", label: "Description", required: true, className: "md:col-span-2 xl:col-span-3", rows: 2 },
  ];
}
