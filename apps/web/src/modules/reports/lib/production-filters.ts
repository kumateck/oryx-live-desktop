import type { DateRange } from "react-day-picker";
import type { SelectOption } from "@/shared/forms/form-wizard-types";

export interface ProductionFilters { days: DateRange | null; department: SelectOption | null; product: SelectOption | null; limit: SelectOption | null }
export interface ProductionQuery { from: string; to: string; departmentId?: string; productId?: string }

const all = "all";
export const allDepartments: SelectOption = { value: all, label: "All departments" }, allProducts: SelectOption = { value: all, label: "All products" };
/** 2 percent is the limit of final packing itself, so it is where everybody starts. */
export const limitChoices: readonly SelectOption[] = [1, 2, 3, 5, 10].map((limit) => ({ value: String(limit), label: `${limit}%` }));

/** The calendar day a person picked, whatever their time zone. */
const day = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
/** This month and the two before it, as the server does without days. */
export const usualDays = (today = new Date()): DateRange => ({ from: new Date(today.getFullYear(), today.getMonth() - 2, 1), to: today });
export const filterDefaults = (): ProductionFilters => ({ days: usualDays(), department: allDepartments, product: allProducts, limit: limitChoices[1] ?? null });

const chosen = (option: SelectOption | null) => option && option.value !== all ? option.value : null;
/** What to ask the server for, or null until both days are chosen. */
export function productionQuery({ days, department, product }: Pick<ProductionFilters, "days" | "department" | "product">): ProductionQuery | null {
  if (!days?.from || !days.to) return null;
  const departmentId = chosen(department), productId = chosen(product);
  return { from: day(days.from), to: day(days.to), ...(departmentId ? { departmentId } : {}), ...(productId ? { productId } : {}) };
}
