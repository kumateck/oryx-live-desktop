import { expect, it } from "vitest";
import { parameterKind, stageKind } from "../documents/stage-rows";
import { importColumns, mostRows, parseTable, readRows } from "./row-import";
import { readWorkbook, templateBytes } from "./row-workbook";
import { withKeys } from "./values";

const context = { taken: ["net"], hasYield: false };
const read = (text: string, present: Parameters<typeof parameterKind.values>[1] = []) => readRows(parameterKind, context, present, parseTable(text));
const heads = "Parameter\tShort name\tRecorded in words, not as a number\tCritical process parameter\tUnit\tTarget\tLower limit\tUpper limit";

it("reads a copied sheet, with several lines and quotes in one cell", () => {
  expect(parseTable('A\tB\n"one\ntwo"\t"say ""hi"""\r\n2" pipe\tx').map((row) => row.cells)).toEqual([["A", "B"], ["one\ntwo", 'say "hi"'], ['2" pipe', "x"]]);
});
it("reads a table written with bars, as a chat copies it", () => {
  expect(parseTable("Here it is:\n\n| **Attribute** | Target |\n|---|:---:|\n| Assay | 95 \\| 105<br>% |\n").map((row) => row.cells)).toEqual([["Attribute", "Target"], ["Assay", "95 | 105\n%"]]);
});

it("makes lines under the form's own rules, and names those without a short name", () => {
  const { rows, problems } = read(`${heads}\nInlet temperature\tinlet\tNo\tYes\t°C\t60\t55\t65\nColour\t\tyes\tno\t\t\t\t`);
  expect(problems).toEqual([]);
  expect(rows).toEqual([{ key: "inlet", name: "Inlet temperature", isText: false, isCritical: true, unit: "°C", target: 60, lower: 55, upper: 65 },
    { key: "p3", name: "Colour", isText: true, isCritical: false, unit: null, target: null, lower: null, upper: null }]);
});
it("says which row and column is wrong and adds nothing silently", () => {
  const { rows, problems } = read(`${heads}\nSpeed\tspeed\tNo\tmaybe\trpm\t10 rpm\t\t\nTime\tnet\tNo\tNo\tmin\t5\t6\t9\nTime\tspeed\tNo\tYes\t\t\t\t`);
  expect(rows).toEqual([]);
  expect(problems).toEqual(expect.arrayContaining(["Row 2, Critical process parameter: Write Yes or No.", "Row 2, Target: “10 rpm” is not a number. Write digits only, without a unit.",
    "Row 3, Short name: This name is already used at this stage.", "Row 3, Target: The target must be between the limits.", "Row 4, Lower limit: A critical parameter needs a limit."]));
});
it("needs its headings, says which are missing, and reports those it does not use", () => {
  expect(read("Parameter\tShort name\nSpeed\tspeed").problems).toEqual(["The first row must hold the headings. Missing: Recorded in words, not as a number, Critical process parameter."]);
  expect(read(`${heads}\tRemark\nColour\tc\tyes\tno\t\t\t\t\tnote`).ignored).toEqual(["Remark"]);
  expect(read(heads).problems).toEqual(["There is nothing under the headings."]);
  expect(read("").problems).toEqual([]);
  expect(read([heads, ...Array.from({ length: mostRows + 1 }, (_, index) => `n${index}\tk${index}\tyes\tno\t\t\t\t`)].join("\n")).problems).toEqual([`Import at most ${mostRows} lines at a time. This has ${mostRows + 1}.`]);
});

it("keeps a column that only shows when a box is ticked, and does not call it needed", () => {
  const columns = importColumns(stageKind, null, []) ?? [];
  expect(columns.find((column) => column.name === "theoretical")?.needed).toBe(false);
  expect(columns.filter((column) => column.needed).map((column) => column.name)).toEqual(["name", "scope", "instructions", "needsLineClearance", "needsSecondCheck", "needsRelease", "hasYield"]);
});

it("reads back its own template once it is filled in, and leaves out a line that is already there", async () => {
  const columns = importColumns(stageKind, null, []) ?? [], { default: Excel } = await import("exceljs"), book = new Excel.Workbook();
  await book.xlsx.load(await templateBytes(stageKind.title, columns));
  const sheet = book.getWorksheet("Stages");
  const line: Record<string, string | number> = { name: "Blending", scope: "Manufacturing", instructions: "Blend for 10 minutes", needsLineClearance: "Yes", needsSecondCheck: "No", needsRelease: "No", hasYield: "Yes", theoretical: 10.25, yieldUnit: "kg", lowerPercent: 95, upperPercent: 101 };
  sheet?.addRow(columns.map((column) => line[column.name] ?? null));
  const table = await readWorkbook(new Uint8Array(await book.xlsx.writeBuffer()).slice().buffer, stageKind.title);
  const first = readRows(stageKind, null, [], table);
  expect(first.problems).toEqual([]);
  expect(first.rows).toMatchObject([{ name: "Blending", scope: 0, needsLineClearance: true, yield: { theoretical: 10.25, unit: "kg", lowerPercent: 95, upperPercent: 101 } }]);
  expect(readRows(stageKind, null, first.rows, table)).toMatchObject({ rows: [], repeated: 1, problems: [] });
  sheet?.addRow([{ formula: "A2", result: "x" }]);
  await expect(readWorkbook(new Uint8Array(await book.xlsx.writeBuffer()).slice().buffer, stageKind.title)).rejects.toThrow("Cell A3 holds a formula");
});

it("gives every new line its own name and leaves the names others point to", () => {
  expect(withKeys("A", [{ key: "A2" }, { key: null }, {}]).map((row) => row.key)).toEqual(["A2", "A3", "A4"]);
});
