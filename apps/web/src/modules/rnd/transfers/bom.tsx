import { toLargestUnit } from "@/shared/units/quantity";
import type { Col } from "../components/tables";
import type { BomLine } from "../lib/api";
import { amount } from "../lib/values";

export const bomDefs: readonly Col<BomLine>[] = [{ id: "material", header: "Material", text: (row) => [row.materialName, row.materialCode].filter(Boolean).join(", ") }, { id: "grade", header: "Grade", size: 120, text: (row) => row.grade },
  { id: "unit", header: "Per unit", size: 140, text: (row) => amount(row.baseQuantity, row.unit) }, { id: "batch", header: "Full batch", size: 140, text: (row) => toLargestUnit(row.prescribedQuantity, row.unit, "calculated")?.text }];
/** Packaging is not part of the bill of materials: it is set on the product. */
export const inBom = (line: BomLine) => line.isPackaging !== true;
/** What would change for the product's present bill of materials, in words, so an approver does not have to compare two tables by eye. */
export function bomChanges(next: readonly BomLine[], now: readonly BomLine[]): string[] {
  const name = (line: BomLine) => line.materialName ?? line.materialCode ?? "A material", quantity = (line: BomLine) => amount(line.baseQuantity, line.unit) ?? "0";
  return [...next.filter(inBom).flatMap((line) => { const before = now.find((item) => item.materialId === line.materialId); return !before ? [`${name(line)} is added, ${quantity(line)} a unit.`] : quantity(before) !== quantity(line) ? [`${name(line)} changes from ${quantity(before)} to ${quantity(line)} a unit.`] : []; }),
    ...now.filter((line) => !next.some((item) => item.materialId === line.materialId)).map((line) => `${name(line)} is removed.`)];
}
