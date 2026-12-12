import type { CellValue } from "exceljs";
import { validateInWorker } from "@/shared/attachments/validation-client";
import type { ReportSheet } from "@/shared/reports/report-data";
export interface AttendancePreview { sheet: ReportSheet; rows: number; problems: number; days: readonly string[] }
const maxRows = 50_000;
// The same headings and defaults as the server (`AttendanceWorkbook` in oryx-backend), which makes the final decision.
const headings = {
  staff: ["staffnumber", "staffno", "staffid", "empid", "employeeid", "employeenumber"],
  time: ["time", "datetime", "timestamp"],
  state: ["workstate", "state", "status", "attendancestate"],
} as const;
const states: Readonly<Record<string, string>> = { checkin: "Check in", clockin: "Check in", in: "Check in", cin: "Check in", "0": "Check in", checkout: "Check out", clockout: "Check out", out: "Check out", cout: "Check out", "1": "Check out" };
const normal = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
const two = (value: number) => String(value).padStart(2, "0");

/** The wall-clock time of a cell as `yyyy-MM-ddTHH:mm`, or null when it is not a real date and time. */
export function attendanceTime(value: CellValue, text: string): string | null {
  // ExcelJS reads the sheet's wall clock as UTC.
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? new Date(Math.round(value.getTime() / 1000) * 1000).toISOString().slice(0, 16) : null;
  const local = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})(?::(\d{2}))?$/.exec(text);
  const iso = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})(?::(\d{2}))?$/.exec(text);
  const parts = local ? [local[3], local[2], local[1], local[4], local[5], local[6] ?? "0"] : iso ? [iso[1], iso[2], iso[3], iso[4], iso[5], iso[6] ?? "0"] : null;
  if (!parts) return null;
  const [year = 0, month = 0, day = 0, hour = 24, minute = 60, second = 60] = parts.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day && hour < 24 && minute < 60 && second < 60 ? `${year}-${two(month)}-${two(day)}T${two(hour)}:${two(minute)}` : null;
}

/** Reads the export for review: every row, what the server will make of it, and the days it covers. */
export async function previewAttendance(file: File, signal: AbortSignal): Promise<AttendancePreview> {
  const { default: ExcelJS } = await import("exceljs");
  const bytes = await validateInWorker(await file.arrayBuffer(), "xlsx", signal); if (signal.aborted) throw new Error("Cancelled");
  const workbook = new ExcelJS.Workbook(); await workbook.xlsx.load(bytes);
  const sheet = workbook.worksheets[0]; if (!sheet || sheet.rowCount < 2) throw new Error("The attendance workbook has no data rows.");
  if (sheet.rowCount > maxRows + 1 || sheet.columnCount > 30) throw new Error(`The preview supports up to ${maxRows.toLocaleString()} attendance rows and 30 columns. Split the export into shorter periods.`);
  const names = Array.from({ length: sheet.columnCount }, (_, index) => normal(sheet.getRow(1).getCell(index + 1).text));
  const find = (known: readonly string[]) => names.findIndex((name) => known.includes(name)) + 1;
  const found = { staff: find(headings.staff), time: find(headings.time), state: find(headings.state) };
  const columns = found.staff && found.time && found.state ? found : { staff: 1, time: 3, state: 4 };
  if (sheet.columnCount < Math.max(columns.staff, columns.time, columns.state)) throw new Error("The first sheet needs staff number, time and state columns.");
  const rows = []; const days = new Set<string>(); let problems = 0;
  for (let number = 2; number <= sheet.rowCount; number++) {
    if (signal.aborted) throw new Error("Cancelled");
    const row = sheet.getRow(number); const timeCell = row.getCell(columns.time);
    const staff = row.getCell(columns.staff).text.trim(); const timeText = timeCell.text.trim(); const stateText = row.getCell(columns.state).text.trim();
    if (!staff && !timeText && !stateText) continue;
    const time = attendanceTime(timeCell.value, timeText); const state = states[normal(stateText)];
    const problem = !staff ? "Staff number is missing" : !timeText ? "Time is missing" : !time ? "Time is not written as dd/MM/yyyy HH:mm:ss" : !state ? "State is not Check In or Check Out" : null;
    if (problem) problems += 1; else if (time) days.add(time.slice(0, 10));
    rows.push({ id: String(rows.length), cells: [staff, time ? `${time.slice(8, 10)}/${time.slice(5, 7)}/${time.slice(0, 4)} ${time.slice(11)}` : timeText, state ?? stateText, problem ? `Left out: ${problem}` : "OK", number] });
  }
  if (!rows.length) throw new Error("No attendance records were found.");
  return { sheet: { name: "Rows in the file", columns: ["Staff number", "Time", "State", "Check", "Sheet row"], rows }, rows: rows.length, problems, days: [...days].sort() };
}
