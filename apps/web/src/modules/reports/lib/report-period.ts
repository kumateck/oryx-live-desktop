import type { FieldValues } from "react-hook-form";
import { monthYearValue, parseMonthYear } from "@/shared/date-pickers/date-utils";
import type { WizardField } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";

/** Whole months beside an earlier period, as the KPI reports and product profitability ask for them. */
export interface PeriodFilters { month: string | null; months: SelectOption | null; comparison: SelectOption | null }
const lengths: readonly SelectOption[] = [{ value: "1", label: "1 month" }, { value: "3", label: "3 months" }, { value: "6", label: "6 months" }, { value: "12", label: "12 months" }];
const comparisons: readonly SelectOption[] = [{ value: "0", label: "The months just before" }, { value: "1", label: "The same months a year earlier" }];
const lastFullMonth = (now = new Date()) => { const month = new Date(now.getFullYear(), now.getMonth() - 1, 1); return monthYearValue(month.getFullYear(), month.getMonth() + 1); };
const thisMonth = (now = new Date()) => monthYearValue(now.getFullYear(), now.getMonth() + 1);

export const periodDefaults = (): PeriodFilters => ({ month: lastFullMonth(), months: lengths[3] ?? null, comparison: comparisons[0] ?? null });
/** The three fields of the period. The form must hold them under these names. */
export const periodFields = <T extends PeriodFilters & FieldValues>(): WizardField<T>[] => {
  const fields: WizardField<PeriodFilters>[] = [
    { type: InputTypes.MONTH, name: "month", label: "Last month", fromYear: 2000, maxMonth: thisMonth() },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "months", label: "How many months", options: lengths },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "comparison", label: "Compared with", options: comparisons },
  ];
  // T holds the three fields with these very types; TypeScript cannot follow the names through a type parameter.
  return fields as unknown as WizardField<T>[];
};
export function chosenPeriod({ month, months, comparison }: PeriodFilters) {
  const last = parseMonthYear(month);
  return last && months ? { year: last.year, month: last.month, months: Number(months.value), comparison: comparison?.value === "1" ? 1 as const : 0 as const } : null;
}
/** A report is a snapshot: it is read again when somebody asks, not whenever the window comes to the front. */
export const snapshot = { refetchOnFocus: false, refetchOnReconnect: false } as const;
