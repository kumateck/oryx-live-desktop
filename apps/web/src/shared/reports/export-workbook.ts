import type { ReportBook } from "./report-data";
import { worksheetName } from "./worksheet-name";
import { isReportQuantity, reportQuantityExcel } from "./report-quantity";
/** Exports the loaded snapshot, with its applied filters. Text is never interpreted as a spreadsheet formula. */
export async function createReportWorkbook(book: ReportBook, actor: string | null) {
  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  workbook.creator = actor ?? "Oryx"; workbook.created = new Date(book.generatedAt);
  const metadata = workbook.addWorksheet("Report information");
  metadata.columns = [{ header: "Field", key: "label", width: 30 }, { header: "Value", key: "value", width: 80 }];
  metadata.addRows([{ label: "Report", value: book.title }, { label: "Generated at", value: book.generatedAt }, { label: "Exported by", value: actor ?? "" }, ...book.filters, ...book.warnings.map((value) => ({ label: "Warning", value }))]);
  const names = new Set(["report information"]);
  for (const sheet of book.sheets) {
    const name = worksheetName(sheet.name, names);
    const grouped = sheet.columnGroups; const shared = grouped?.some((group) => group.label) ? grouped : null; const top = shared ? 2 : 1;
    const page = workbook.addWorksheet(name, { views: [{ state: "frozen", ySplit: top }] });
    page.columns = sheet.columns.map((header, column) => ({ header, key: String(column), width: Math.min(42, Math.max(16, header.length + 3)) }));
    if (shared) {
      // The first row holds the shared headings, merged over their columns; the second the column names.
      page.addRow(shared.flatMap((group) => group.labels));
      let first = 1;
      for (const group of shared) {
        const last = first + group.labels.length - 1;
        for (let column = first; column <= last; column++) page.getCell(1, column).value = column === first ? group.label : null;
        if (group.label && last > first) page.mergeCells(1, first, 1, last);
        first = last + 1;
      }
    }
    for (const row of sheet.rows) {
      if (row.heading) {
        const line = page.addRow([row.cells[0]]); page.mergeCells(line.number, 1, line.number, sheet.columns.length);
        line.font = { bold: row.heading === "section" };
        continue;
      }
      // Quantities stay numbers in their largest unit, formatted with that unit as on screen.
      const quantities = row.cells.map((cell) => isReportQuantity(cell) ? reportQuantityExcel(cell) : null);
      const added = page.addRow(row.cells.map((cell, column) => quantities[column]?.value ?? (isReportQuantity(cell) ? null : cell)));
      // A plain count in a grouped sheet reads as on paper: thousands separated, and a dash for none.
      if (grouped) row.cells.forEach((cell, column) => { if (typeof cell === "number") added.getCell(column + 1).numFmt = sheet.moneyColumns?.includes(column) ? sheet.negatives === "brackets" ? "#,##0.00;(#,##0.00)" : "#,##0.00" : '#,##0.####;-#,##0.####;"-"'; });
      if (row.total) added.font = { bold: true };
      quantities.forEach((quantity, column) => { if (quantity?.numFmt) added.getCell(column + 1).numFmt = quantity.numFmt; });
    }
    for (let header = 1; header <= top; header++) { page.getRow(header).font = { bold: true }; page.getRow(header).alignment = { vertical: "middle", wrapText: true }; }
    // Section headings sit between the rows, so filtering a grouped sheet would hide them.
    if (!grouped) page.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: Math.max(1, sheet.columns.length) } };
    page.eachRow((row) => { row.alignment = { vertical: "top", wrapText: true }; });
  }
  const bytes = await workbook.xlsx.writeBuffer();
  return new Uint8Array(bytes).slice().buffer;
}
export async function exportReportWorkbook(book: ReportBook, actor: string | null): Promise<void> {
  const bytes = await createReportWorkbook(book, actor);
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  const link = document.createElement("a"); link.href = url; link.download = `${book.title.replace(/[^a-z0-9 -]/gi, "").trim() || "Report"}.xlsx`;
  document.body.append(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
