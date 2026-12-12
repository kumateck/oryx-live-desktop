import { expect, it, vi } from "vitest";
import ExcelJS from "exceljs";
import { previewAttendance } from "./attendance-workbook";
vi.mock("@/shared/attachments/validation-client", () => ({ validateInWorker: async (bytes: ArrayBuffer) => bytes }));
// OOXML container limits are covered by the attachment validator; this suite checks import semantics.
type Cell = string | number | Date;
async function workbook(rows: Cell[][], headings = ["Staff number", "Name", "Timestamp", "State"]): Promise<File> {
  const book = new ExcelJS.Workbook(); const sheet = book.addWorksheet("Attendance"); sheet.addRow(headings); for (const row of rows) sheet.addRow(row);
  const bytes = await book.xlsx.writeBuffer(); return new File([bytes], "attendance.xlsx");
}
const preview = async (rows: Cell[][], headings?: string[]) => previewAttendance(await workbook(rows, headings), new AbortController().signal);
it("previews several days without changing staff numbers", async () => {
  const result = await preview([["0001", "Ama", "21/10/2026 08:30:00", "CheckIn"], ["0001", "Ama", new Date("2026-10-22T17:00:00Z"), "Check Out"]]);
  expect(result).toMatchObject({ rows: 2, problems: 0, days: ["2026-10-21", "2026-10-22"] });
  expect(result.sheet.rows.map((row) => row.cells.slice(0, 4))).toEqual([["0001", "21/10/2026 08:30", "Check in", "OK"], ["0001", "22/10/2026 17:00", "Check out", "OK"]]);
});
it("marks unreadable rows instead of refusing the file", async () => {
  const result = await preview([["0001", "Ama", "21/10/2026 08:30:00", "CheckIn"], ["", "Ama", "21/10/2026 08:30:00", "CheckIn"], ["0001", "Ama", "31/02/2026 08:30:00", "CheckIn"], ["0001", "Ama", "21/10/2026 24:30:00", "CheckIn"], ["0001", "Ama", "21/10/2026 08:30:00", "Other"]]);
  expect(result).toMatchObject({ rows: 5, problems: 4, days: ["2026-10-21"] });
  expect(result.sheet.rows[1]?.cells[3]).toBe("Left out: Staff number is missing");
});
it("finds the columns by heading, as the server does", async () => {
  expect((await preview([["2026-10-21 08:30", "In", "E1"]], ["Time", "WorkState", "EmpId"])).sheet.rows[0]?.cells.slice(0, 3)).toEqual(["E1", "21/10/2026 08:30", "Check in"]);
});
it("refuses a workbook without the needed columns", async () => { await expect(preview([["0001", "Ama"]], ["Staff number", "Name"])).rejects.toThrow("needs staff number"); });
