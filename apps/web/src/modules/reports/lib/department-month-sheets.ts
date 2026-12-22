import { shipperSplit } from "@/shared/packing/packs";
import { reportDate, type ReportCell, type ReportColumnGroup, type ReportRow, type ReportSheet } from "@/shared/reports/report-data";
import { reportFieldLabels } from "./filter-fields";
import { monthSections, type DepartmentMonth, type MonthRow, type ReportCustomer } from "../schemas/department-month";

const split = (packs: number, perShipper: number | null) => {
  // Corrections can leave a shortfall, which is not shippers on the floor.
  const { shippers, loose } = packs < 0 ? { shippers: 0, loose: packs } : shipperSplit(packs, perShipper);
  return [shippers, loose];
};
const span = (first: string | null, last: string | null) => reportDate(first) === reportDate(last) ? reportDate(first) : `${reportDate(first)} to ${reportDate(last)}`;

/** One department's page: what was received, then who it was loaded for and what stayed, as the finished goods store writes it. */
export function departmentMonthSheet(department: DepartmentMonth, customers: readonly ReportCustomer[], month: string): ReportSheet {
  const corrected = department.rows.some((row) => row.otherChanges !== 0);
  const names = customers.map((customer) => customer.name ?? "Customer");
  const groups: ReportColumnGroup[] = [{ label: "", labels: ["No.", "Product", "Batches", "Shippers", "Loose", "Packs"] }, ...names.map((label) => ({ label, labels: ["Shippers", "Loose"] })),
    ...(corrected ? [{ label: "Corrections", labels: ["Packs"] }] : []), { label: "Warehouse", labels: ["Shippers", "Loose"] }];
  const line = (row: MonthRow, index: number, section: readonly MonthRow[]): ReportCell[] => {
    // The packing style is named only when the product was packed in more than one.
    const styles = section.filter((other) => other.productId === row.productId).length > 1 && row.packingStyle ? ` (${row.packingStyle})` : "";
    return [index + 1, `${row.productName ?? "Unnamed product"}${styles}`, row.batches, ...split(row.packs, row.packsPerShipper), row.packs,
      ...customers.flatMap((customer) => split(row.loaded.find((item) => item.customerId === customer.id)?.packs ?? 0, row.packsPerShipper)),
      ...(corrected ? [row.otherChanges] : []), ...split(row.warehouse, row.packsPerShipper)];
  };
  const rows: Omit<ReportRow, "id">[] = [];
  const add = (section: MonthRow["section"], title: string | null) => {
    const found = department.rows.filter((row) => row.section === section);
    if (found.length === 0) return;
    if (title) rows.push({ heading: "section", cells: [title] });
    rows.push(...found.map((row, index) => ({ cells: line(row, index, found) })));
  };
  add(monthSections.received, null);
  add(monthSections.earlier, `Earlier products in stock or loaded in ${month}`);
  add(monthSections.reworked, `Repackaged shippers received again in ${month}`);
  if (department.firstReceivedAt) rows.push({ heading: "note", cells: [`Received from production: ${span(department.firstReceivedAt, department.lastReceivedAt)}`] });
  for (const [index, customer] of customers.entries()) {
    const loading = department.loadings.find((item) => item.customerId === customer.id);
    if (loading) rows.push({ heading: "note", cells: [`Loaded for ${names[index]}: ${span(loading.firstLoadedAt, loading.lastLoadedAt)}`] });
  }
  const name = department.departmentName ?? "No department";
  return { id: department.departmentId ?? "none", name, ownReport: { title: `Finished goods report · ${month} · ${name}`, filter: { label: reportFieldLabels.department, value: name } }, columnGroups: groups, printLayout: { orientation: "landscape" },
    columns: groups.flatMap((group) => group.labels.map((label) => group.label ? `${group.label} ${label.toLowerCase()}` : label)), rows: rows.map((row, index) => ({ ...row, id: String(index) })) };
}
