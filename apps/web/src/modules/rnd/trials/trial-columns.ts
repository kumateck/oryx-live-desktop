import type * as Rnd from "@/shared/api/generated/rnd";
import type { Col } from "../components/tables";
import { amount } from "../lib/values";

export type FormulaLine = Rnd.DomainEntitiesRndTrialBatchesRndTrialFormulaLineDto;
/** The formula as it was copied when the trial started. */
export const formulaDefs: readonly Col<FormulaLine>[] = [
  { id: "material", header: "Material", text: (row) => [row.materialName, row.materialCode, row.grade].filter(Boolean).join(", ") }, { id: "function", header: "Function", text: (row) => row.function }, { id: "unit", header: "Per unit", text: (row) => amount(row.baseQuantity, row.unit) },
  { id: "batch", header: "This batch needs", text: (row) => amount(row.prescribedQuantity, row.prescribedUnit) }, { id: "percent", header: "% of unit", text: (row) => amount(row.percentage) }, { id: "overage", header: "Overage", text: (row) => row.overagePercent ? `${amount(row.overagePercent) ?? ""} %: ${row.overageReason ?? ""}` : "None" }];
