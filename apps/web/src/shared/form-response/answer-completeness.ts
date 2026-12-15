import { z } from "zod";
import { evaluationSettings } from "@/shared/formula/ui/types/evaluate/settings";
import { FormulaType, QuestionType } from "@/shared/questions/question-types";
import { parseTableAnswer, parseTableConfig } from "@/shared/questions/table-question";
import { answerFilled, type AnswerValue } from "./answers";
import { questionDefinition, type FormField } from "./form-model";

type JsonValue = z.infer<ReturnType<typeof z.json>>;
const object = (value: JsonValue | undefined): Record<string, JsonValue> => value !== null && typeof value === "object" && !Array.isArray(value) ? value : {};
const array = (value: JsonValue | undefined): JsonValue[] => Array.isArray(value) ? value : [];
const numeric = (value: JsonValue | undefined) => (typeof value === "number" || typeof value === "string" && value.trim() !== "") && Number.isFinite(Number(value));
const numbers = (value: JsonValue | undefined, count: number) => Array.isArray(value) && value.length >= count && value.every(numeric);

const blank = (value: JsonValue | undefined) => value === null || value === undefined || typeof value === "string" && value.trim() === "";
/** Fewest readings a column needs before its average is taken. */
export const MINIMUM_READINGS = 2;

/**
 * Every column has at least two readings (or every row, when the table has fewer than two) and every filled cell is a
 * number. The remaining rows are optional, for example five standard injections and two per sample: column statistics
 * use the filled cells only. Mirrors the server. Returns what is missing, or null.
 */
function readingsProblem(table: JsonValue[], rows: number, columns: number, headers: string[]): string | null {
  if (table.length < rows || !table.every(Array.isArray)) return "The readings table is incomplete. Save the answer again.";
  const required = Math.max(Math.min(MINIMUM_READINGS, rows), 1);
  const filled = Array.from({ length: columns }, () => 0);
  for (const [rowIndex, row] of table.entries()) {
    for (const [index, cell] of array(row).slice(0, columns).entries()) {
      if (blank(cell)) continue;
      if (!numeric(cell)) return `${headers[index] ?? `Column ${index + 1}`}, reading ${rowIndex + 1} is not a number.`;
      filled[index] = (filled[index] ?? 0) + 1;
    }
  }
  const short = filled.findIndex((count) => count < required);
  return short < 0 ? null : `${headers[short] ?? `Column ${short + 1}`} needs at least ${required} reading${required === 1 ? "" : "s"}.`;
}

function read(raw: string): JsonValue {
  try { return z.json().parse(JSON.parse(raw)); } catch { return null; }
}

/** Checks input completeness only. The server remains authoritative for formula execution and results. */
export function formulaAnswerComplete(raw: string, definition: string): boolean {
  return formulaAnswerProblem(raw, definition) === null;
}

/** What keeps a formula answer from being complete, in words an analyst can act on, or null when it is complete. */
export function formulaAnswerProblem(raw: string, definition: string): string | null {
  const settings = evaluationSettings(definition);
  if (!settings) return "This formula\u2019s settings could not be read.";
  const config = object(read(settings.settings));
  const value = object(read(raw));
  if (Object.keys(value).length === 0) return "Enter the worksheet values.";
  if (settings.type === FormulaType.Simple) {
    const keys = [...String(config.expression ?? "").matchAll(/:([A-Za-z0-9_]+)/g)].flatMap(match => match[1] ? [match[1]] : []);
    const constants = object(config.constants);
    const missing = keys.find(key => !numeric(constants[key] ?? value[key])) ?? Object.keys(value).find(key => !numeric(value[key]));
    return missing ? `Enter a number for ${missing}.` : null;
  }
  if (settings.type === FormulaType.Uniformity) {
    const inputs = object(value.inputs);
    const count = Number(config.sampleCount ?? 0);
    if (count < 1) return "This formula has no sample count.";
    const done = config.mode === "capsule"
      ? numeric(inputs.bulkCapsules) && numeric(inputs.bulkShells) && numbers(inputs.capsWts, count) && numbers(inputs.shellWts, count)
      : numeric(inputs.bulkTotal) && numbers(inputs.indWts, count);
    return done ? null : `Enter the bulk weight and all ${count} individual weights.`;
  }
  const standard = object(value.standardInputs);
  const samples = array(value.sampleInputs);
  // Every shown input needs a number; a stray entry the worksheet keeps must be a number too. Mirrors the server.
  const inputsProblem = (configured: JsonValue | undefined, entered: Record<string, JsonValue>, owner: string) => {
    for (const input of array(configured)) {
      const { key, label } = object(input);
      if (typeof key !== "string") return `${owner} has an input without a key in this formula\u2019s settings.`;
      if (!numeric(entered[key])) return `Enter ${owner} ${typeof label === "string" && label.trim() ? label.trim() : key}.`;
    }
    const stray = Object.keys(entered).find(key => !numeric(entered[key]));
    return stray ? `${owner} has an empty or non-numeric value for \u201c${stray}\u201d.` : null;
  };
  // Only the inputs the worksheet shows are required. A formula whose standard (or sample) inputs are switched off
  // can still list them in its settings; the analyst never sees those boxes, so they can never be filled.
  const shown = (enabled: JsonValue | undefined, configured: JsonValue | undefined) => typeof enabled === "boolean" ? enabled : array(configured).length > 0;
  const standardShown = shown(config.standardInput, config.standardInputs) && config.standardInTable === true;
  const standardProblem = inputsProblem(standardShown ? config.standardInputs : [], standard, "Standard");
  if (standardProblem) return standardProblem;
  const configuredSamples = shown(config.sampleInput, config.sampleInputs) ? array(config.sampleInputs) : [];
  if (samples.length < configuredSamples.length) return `Enter the inputs for Sample ${samples.length + 1}.`;
  for (const [index, sample] of samples.entries()) {
    const problem = inputsProblem(configuredSamples[index], object(sample), `Sample ${index + 1}`);
    if (problem) return problem;
  }
  const manual = object(value.manualVars);
  const expressions = [config.expression, ...array(config.namedExpressions).map(entry => object(entry).expression)].join(" ");
  const referenced = new Set([...expressions.matchAll(/:([A-Za-z0-9_.]+)/g)].map(match => match[1]));
  const manualKeys = new Set([...Object.keys(object(config.manualVars)), ...Object.keys(object(config.manualVarLabels)), ...Object.keys(manual)].filter(key => referenced.has(key)));
  const labels = object(config.manualVarLabels);
  const missingVariable = [...manualKeys].find(key => {
    const entry = manual[key];
    if (numeric(entry)) return false;
    const variable = object(entry);
    return !(numeric(variable.value) || typeof variable.raw === "string" && variable.raw.trim() !== "" && numeric(variable.evaluated));
  });
  if (missingVariable) {
    const label = labels[missingVariable];
    return `Enter a number for ${typeof label === "string" && label.trim() ? label.trim() : missingVariable}.`;
  }
  const rows = Number(config.numberOfReadings ?? config.noOfReadings ?? array(config.rowHeaders).length);
  const headers = array(config.headers).map(String);
  const columns = headers.length || Number(config.numberOfSamples ?? config.noOfSamples ?? 0) + (config.standardInTable ? 1 : 0);
  const table = array(value.tableData);
  // A formula without sample or standard columns has no readings table (the worksheet shows none), however
  // many readings its settings default to; only its manual and input values are required. Mirrors the server.
  // Calculated table columns evaluate cell by cell, so a worksheet with them needs every reading.
  if (columns > 0) {
    if (config.formulaInTable === true) {
      if (table.length < rows || !table.every(row => numbers(row, columns))) return "This worksheet calculates in the table, so every reading is needed.";
    } else {
      const problem = readingsProblem(table, rows, columns, headers);
      if (problem) return problem;
    }
  }
  const any = Object.keys(standard).length > 0 || samples.some(sample => Object.keys(object(sample)).length > 0) || manualKeys.size > 0 || table.some(row => array(row).length > 0);
  return any ? null : "Enter the worksheet values.";
}

/** Why an answer is not complete, for the submit message; null when complete or when there is nothing more specific to say. */
export function answerProblem(field: FormField, value: AnswerValue | undefined): string | null {
  if (field.question.type !== QuestionType.Formula || typeof value !== "string" || !answerFilled(value, field.question.type)) return null;
  return formulaAnswerProblem(value, questionDefinition(field.question));
}

export function answerComplete(field: FormField, value: AnswerValue | undefined): boolean {
  if (!answerFilled(value, field.question.type)) return false;
  if (field.question.type === QuestionType.Formula) return typeof value === "string" && formulaAnswerProblem(value, questionDefinition(field.question)) === null;
  if (field.question.type === QuestionType.Table) {
    const config = parseTableConfig(questionDefinition(field.question));
    const cells = parseTableAnswer(typeof value === "string" ? value : null);
    return config !== null && Object.entries(config.cellConfigs).every(([key, cell]) =>
      cell.isMerged || cell.type !== "input" && cell.type !== "select" || Boolean(cells[key]?.trim()));
  }
  return true;
}
