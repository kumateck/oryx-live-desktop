import type { FormResponseDto } from "@/shared/ard-view/dto";
import { parseStoredFormulaResults, type StoredFormulaResult } from "./governed-formula-result";

/** CoaUnitConversion on the backend: how the compared output is converted to the specification's unit. */
const conversions = { 1: { places: 3, unit: "mg" }, 2: { places: -3, unit: "g" } } as const;

export type CoaOutputLine = StoredFormulaResult & { compared: boolean };
/** What a certificate shows for a formula test whose specification chose its outputs; `compared` is null when the usual check applies. */
export type CoaOutputs = { lines: CoaOutputLine[]; compared: CoaOutputLine | null; unconverted: boolean;
  /** The specification compares an output this answer does not have, such as one added to the formula after the worksheet was pinned. */
  missing: boolean };

/** Moves the decimal point of a plain decimal, so a g ↔ mg conversion never adds floating-point error. */
export function shiftDecimal(text: string, places: number): string | null {
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(text.trim().replace(/,/g, ""));
  if (!match) return null;
  const [, sign = "", whole = "", fraction = ""] = match;
  const digits = whole + fraction;
  const point = whole.length + places;
  const padded = point <= 0 ? "0".repeat(1 - point) + digits : point > digits.length ? digits + "0".repeat(point - digits.length) : digits;
  const at = point <= 0 ? 1 : point;
  const integer = padded.slice(0, at).replace(/^0+(?=\d)/, "");
  const decimals = padded.slice(at).replace(/0+$/, "");
  const value = decimals ? `${integer}.${decimals}` : integer;
  return /^0(\.0*)?$/.test(value) ? value : sign + value;
}

/**
 * Applies the specification's output choice to a governed formula answer. Only chosen outputs are listed; the compared output is
 * converted to the specification's unit. Returns null when the specification made no choice, so the usual display and check apply.
 */
export function coaOutputs(response: FormResponseDto): CoaOutputs | null {
  const choice = response.coaOutputChoice;
  if (!choice) return null;
  const stored = parseStoredFormulaResults(response);
  const reported = choice.reportedOutputKeys?.length ? stored.filter((result) => choice.reportedOutputKeys?.includes(result.key)) : stored;
  let unconverted = false;
  const lines = reported.map((result): CoaOutputLine => {
    if (result.key !== choice.comparedOutputKey) return { ...result, compared: false };
    const conversion = choice.comparedUnit === 1 || choice.comparedUnit === 2 ? conversions[choice.comparedUnit] : null;
    if (!conversion) return { ...result, compared: true };
    const value = shiftDecimal(result.value, conversion.places);
    if (value === null) { unconverted = true; return { ...result, compared: true }; }
    return { ...result, value, unit: conversion.unit, compared: true };
  });
  const compared = lines.find((line) => line.compared) ?? null;
  const missing = Boolean(choice.comparedOutputKey) && !stored.some((result) => result.key === choice.comparedOutputKey);
  return { lines, compared, unconverted, missing };
}
