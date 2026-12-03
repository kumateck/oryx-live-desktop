import type { DomainEntitiesReportsProcurementManufacturerDirectoryRow, DomainEntitiesReportsProcurementSupplierDirectoryRow } from "@/shared/api/generated/reports";
import { approvalLabels, approvalState } from "@/modules/manufacturers/approval";
import { reportDate, reportEnum, reportSheet, type ReportSheet } from "@/shared/reports/report-data";

function landscape(sheet: ReportSheet, widths: readonly string[]): ReportSheet {
  return {
    ...sheet,
    printColumns: sheet.columns.map((label, column) => ({ label, fields: [{ column }], width: widths[column] ?? "auto" })),
    printLayout: { orientation: "landscape" },
  };
}

export function supplierDirectorySheet(rows: readonly DomainEntitiesReportsProcurementSupplierDirectoryRow[]): ReportSheet {
  return landscape(reportSheet("Suppliers", rows, [
    { label: "Name", read: (row) => row.name },
    { label: "Type", read: (row) => reportEnum(row.type, ["Foreign", "Local"]) },
    { label: "Country", read: (row) => row.country },
    { label: "Trading currency", read: (row) => row.tradingCurrency },
    { label: "Address", read: (row) => row.address },
    { label: "Contact person", read: (row) => row.contactPerson },
    { label: "Email", read: (row) => row.email },
    { label: "Phone", read: (row) => row.phone },
  ]), ["14%", "8%", "9%", "11%", "21%", "13%", "15%", "9%"]);
}

export function manufacturerDirectorySheet(rows: readonly DomainEntitiesReportsProcurementManufacturerDirectoryRow[], today = new Date()): ReportSheet {
  return landscape(reportSheet("Manufacturers", rows, [
    { label: "Name", read: (row) => row.name },
    { label: "Country", read: (row) => row.country },
    { label: "Email", read: (row) => row.email },
    { label: "Address", read: (row) => row.address },
    { label: "Approval status", read: (row) => approvalLabels[approvalState({ approvedAt: row.approvedOn ?? null, validityDate: row.validUntil ?? null }, today)] },
    { label: "Approved on", read: (row) => reportDate(row.approvedOn) },
    { label: "Valid until", read: (row) => reportDate(row.validUntil) },
  ]), ["17%", "10%", "18%", "23%", "12%", "10%", "10%"]);
}
