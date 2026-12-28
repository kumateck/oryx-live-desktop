import { convertUnit } from "@/shared/units/quantity";
import { sanitizeString } from "@/shared/ard-view/legacy";

/** A span of values. An open end leaves its own number out: "<10" is everything up to, but not, 10. */
export interface Interval { min: number; max: number; minOpen: boolean; maxOpen: boolean }
export interface Limits extends Interval {
  /** The unit written after the limit, when it is one that can be compared. */
  unit: string | null;
  /** A value stated without its limits: a count ("100 cfu/ml") or an approximate value ("about 34°C"). Meeting it complies; otherwise a person decides. */
  nominalOnly: boolean;
}
export interface Reading extends Interval { unit: string | null }

const superscripts = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** The plain, lower-case text of a rich-text value, with one spelling for each symbol and powers of ten written out ("10²" is 100). */
export const normalizeText = (value?: string | null) =>
  sanitizeString(value)
    .replace(/(\d)\s*<sup[^>]*>\s*([-−]?\d+)\s*<\/sup>/gi, "$1^$2")
    // Only real tags: "<10 and >5" is a pair of limits.
    .replace(/<\/?[a-z][^>]*>/gi, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&(?:plusmn|#177|#xb1);/gi, "±")
    .replace(/&(?:lt|#60|#x3c);|＜/gi, "<")
    .replace(/&(?:gt|#62|#x3e);|＞/gi, ">")
    .replace(/&(?:le|#8804|#x2264);|⩽|≦|<\s*=/gi, "≤")
    .replace(/&(?:ge|#8805|#x2265);|⩾|≧|>\s*=/gi, "≥")
    .replace(/−|&(?:minus|#8722|#x2212);/gi, "-")
    .replace(/&(?:ndash|mdash|#8211|#8212);/gi, "–")
    .replace(/\+\s*\/\s*-/g, "±")
    .replace(/＋/g, "+")
    // A dash that opens the text is a minus sign, however it was typed: "–0.2° to +0.2°".
    .replace(/^(\s*\(?\s*)[-–]\s*(?=\d)/, "$1-")
    .replace(/[º˚]/g, "°")
    .replace(/(\d)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_match, digit: string, power: string) => `${digit}^${Array.from(power, (item) => superscripts.indexOf(item)).join("")}`)
    .replace(/(?:(\d+(?:\.\d+)?)\s*[x×*]\s*)?(?<![\d.])10\s*\^\s*(-?\d{1,2})(?!\d)/gi, (_match, times: string | undefined, power: string) => String(Number(`${times ?? "1"}e${power}`)))
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const toNumber = (value: string | undefined) => {
  const numeric = value === undefined ? Number.NaN : Number(value.replace(/,/g, ""));
  return Number.isFinite(numeric) ? numeric : null;
};
const number = String.raw`([+-]?\d[\d,]*(?:\.\d+)?)`;
// A minus sign only when it does not follow a number: in "1.00-1.300" the dash separates a range.
const free = String.raw`((?:(?<![\d.])-)?(?<![\d.,/])\d[\d,]*(?:\.\d+)?)`;
const filler = String.raw`(?:\s+(?:acceptable|allowable|allowed|permitted|permissible|total|count|limit|level|value|number|is|of))*`;

// "Maximum acceptable count = 200 cfu/ml": the stated acceptance limit governs over the nominal count printed before it.
const acceptableMaximum = new RegExp(String.raw`\bmax(?:imum)?\b\.?\s+(?:acceptable|allowable|allowed|permitted|permissible)${filler}\s*[:=]?\s*${number}`);
const upperLimit = new RegExp(String.raw`(?:\bnmt\b|\bnot? (?:more|greater) than\b|\bnot exceed(?:ing)?\b|\bmax(?:imum)?\b\.?${filler}|≤|\bless than or equal to\b)\s*[:=]?\s*${number}`);
const lowerLimit = new RegExp(String.raw`(?:\bnlt\b|\bnot? less than\b|\bmin(?:imum)?\b\.?${filler}|≥|\b(?:greater|more) than or equal to\b)\s*[:=]?\s*${number}`);
const strictUpper = new RegExp(String.raw`(?:<|\bless than\b|\bbelow\b)\s*${number}`);
const strictLower = new RegExp(String.raw`(?:>|\b(?:greater|more) than\b|\babove\b)\s*${number}`);
const statedRange = new RegExp(String.raw`${free}\s*[a-zµμ%°/.]*\s*(?:-|–|—|\bto\b|\bthrough\b)\s*${number}`);
// "About 34°C", with the degree sign also typed as the letter o. Nothing else may follow: a longer text may set other conditions.
const approximateValue = new RegExp(String.raw`^(?:about|approximately|approx\.?|circa|ca\.?|~|≈)\s*${number}\s*(?:(?:°|o\b|o(?=[cf]\b))\s*[cf]?|[a-zµμ%/]+)?\s*\.?$`);
const betweenRange = new RegExp(String.raw`\bbetween\s+${number}\s*[a-zµμ%°/.]*\s*and\s+${number}`);

// "850.0mg ±5.0%" or "250 mg ± 12.5 mg": a nominal value with a tolerance. A percentage tolerance on a
// nominal that is not itself a percentage is relative ("850 ±5%" is 807.5 to 892.5); otherwise it is absolute.
const nominalTolerance = new RegExp(String.raw`^\(?\s*${number}\s*([a-zµμ/%]*)\s*\)?\s*±\s*((?:\d+(?:\.\d+)?|\.\d+))\s*(%?)`);

/** A unit the check can compare: a plain mass, volume or percentage, or colony-forming units per something. Others are not compared. */
const unitAt = (text: string): string | null => {
  const count = /^\s*(?:cfus?|colony[- ]forming units?)\b(?:\s*(?:\/|per)\s*([a-z]+))?/.exec(text);
  if (count) {
    const per = count[1]?.replace(/^(?:gm|grams?)$/, "g").replace(/^(?:millilit(?:re|er)s?)$/, "ml");
    return per ? `cfu/${per}` : "cfu";
  }
  if (/^\s*%/.test(text)) return "%";
  const measured = /^\s*(mg|gm|g|kg|ml|l)(?![a-z/])/.exec(text)?.[1];
  return measured === "gm" ? "g" : measured ?? null;
};
const after = (text: string, match: RegExpExecArray) => unitAt(text.slice(match.index + match[0].length));

const nominalRange = (spec: string): Limits | null => {
  const match = nominalTolerance.exec(spec);
  if (!match) return null;
  const [, nominalText, nominalUnit = "", toleranceText = "", tolerancePercent = ""] = match;
  const nominal = toNumber(nominalText);
  const tolerance = Number(toleranceText);
  if (nominal === null || !Number.isFinite(tolerance)) return null;
  const relative = tolerancePercent === "%" && !nominalUnit.includes("%");
  const delta = relative ? Math.abs(nominal) * tolerance / 100 : tolerance;
  // Allow for floating-point error at the boundary, so 807.5 is within 850 ±5%.
  const epsilon = 1e-9 * Math.max(1, Math.abs(nominal));
  return { min: nominal - delta - epsilon, max: nominal + delta + epsilon, minOpen: false, maxOpen: false, unit: unitAt(nominalUnit), nominalOnly: false };
};

/**
 * The limits a specification states: a nominal with a tolerance, one-sided ("NMT 120.0%", "NLT 85%", "<5"), both, a "2 to 4" range,
 * or a count. Two numbers that nothing joins are not a range, so they are left to a person. No tolerance is ever added here.
 */
export const readLimits = (spec: string): Limits | null => {
  const nominal = nominalRange(spec);
  if (nominal) return nominal;
  const approximate = approximateValue.exec(spec);
  const about = toNumber(approximate?.[1]);
  if (approximate && about !== null) {
    return { min: about, max: about, minOpen: false, maxOpen: false, unit: unitAt(spec.slice(spec.search(/\d/)).replace(/^[\d,.]+/, "")), nominalOnly: true };
  }
  let upper = acceptableMaximum.exec(spec) ?? upperLimit.exec(spec);
  let lower = lowerLimit.exec(spec);
  const strict = !upper && !lower;
  if (strict) { upper = strictUpper.exec(spec); lower = strictLower.exec(spec); }
  const limit = upper ?? lower;
  if (limit) {
    const max = upper ? toNumber(upper[1]) : Number.POSITIVE_INFINITY;
    const min = lower ? toNumber(lower[1]) : Number.NEGATIVE_INFINITY;
    if (max === null || min === null) return null;
    return { min, max, minOpen: strict && Boolean(lower), maxOpen: strict && Boolean(upper), unit: after(spec, limit), nominalOnly: false };
  }
  const range = betweenRange.exec(spec) ?? statedRange.exec(spec);
  if (range) {
    const first = toNumber(range[1]);
    const second = toNumber(range[2]);
    if (first === null || second === null) return null;
    return { min: Math.min(first, second), max: Math.max(first, second), minOpen: false, maxOpen: false, unit: after(spec, range), nominalOnly: false };
  }
  const count = new RegExp(String.raw`^\D*${number}(?=\s*(?:cfus?|colony[- ]forming))\D*$`).exec(spec);
  const value = toNumber(count?.[1]);
  if (count && value !== null) return { min: Number.NEGATIVE_INFINITY, max: value, minOpen: false, maxOpen: false, unit: unitAt(spec.slice(spec.search(/cfu|colony/))), nominalOnly: true };
  return null;
};

const qualifiers: readonly [RegExp, "<" | "≤" | ">" | "≥"][] = [
  [/(?:≤|\bnmt|\bnot? (?:more|greater) than|\bless than or equal to)\s*$/, "≤"], [/(?:≥|\bnlt|\bnot? less than|\b(?:greater|more) than or equal to)\s*$/, "≥"],
  [/(?:<|\bless than|\bbelow)\s*$/, "<"], [/(?:>|\b(?:greater|more) than|\babove)\s*$/, ">"],
];
const resultRange = new RegExp(String.raw`^${free}\s*[a-zµμ%°/]*\s*(?:-|–|—|\bto\b)\s*${number}\s*[a-zµμ%°/ ]*$`);
/** What a recorded result says about the measured value: a number is that value, and "<10" is anything below 10. */
export const readResult = (result: string): Reading | null => {
  if (/\btntc\b|\btoo numerous to count\b/.test(result)) return { min: Number.POSITIVE_INFINITY, max: Number.POSITIVE_INFINITY, minOpen: false, maxOpen: false, unit: null };
  // "33 to 35" is every value between the two, not only the first.
  const range = resultRange.exec(result);
  const first = toNumber(range?.[1]);
  const second = toNumber(range?.[2]);
  if (range && first !== null && second !== null) {
    const end = result.lastIndexOf(range[2] ?? "") + (range[2] ?? "").length;
    return { min: Math.min(first, second), max: Math.max(first, second), minOpen: false, maxOpen: false, unit: unitAt(result.slice(end)) };
  }
  const match = new RegExp(free).exec(result);
  const value = toNumber(match?.[1]);
  if (!match || value === null) return null;
  const before = result.slice(0, match.index);
  const sign = qualifiers.find(([pattern]) => pattern.test(before))?.[1];
  const unit = after(result, match);
  if (sign === "<" || sign === "≤") return { min: Number.NEGATIVE_INFINITY, max: value, minOpen: false, maxOpen: sign === "<", unit };
  if (sign === ">" || sign === "≥") return { min: value, max: Number.POSITIVE_INFINITY, minOpen: sign === ">", maxOpen: false, unit };
  return { min: value, max: value, minOpen: false, maxOpen: false, unit };
};

/** The reading in the limit's unit; null when the two units cannot be compared. A unit left out is taken as the limit's own. */
const inUnitOf = (reading: Reading, unit: string | null): Reading | null => {
  if (!reading.unit || !unit || reading.unit === unit) return reading;
  const counts = [reading.unit, unit].filter((item) => item.startsWith("cfu"));
  if (counts.length) return counts.length === 2 && counts.includes("cfu") ? reading : null;
  const convert = (value: number) => Number.isFinite(value) ? convertUnit(value, reading.unit, unit) : value;
  const min = convert(reading.min);
  const max = convert(reading.max);
  return min === null || max === null ? null : { ...reading, min, max, unit };
};

export type LimitVerdict = "complies" | "does-not-comply" | "undecided";
/**
 * Complies when every value the result allows is within the limits, fails when none is, and is undecided when some are:
 * "<250" against a maximum of 200 could be either.
 */
export const compareWithLimits = (recorded: Reading, limits: Limits): LimitVerdict => {
  const reading = inUnitOf(recorded, limits.unit);
  if (!reading) return "undecided";
  // A measured amount or count is never below zero, so "<0.5" is within "0 to 1.0".
  const min = limits.min >= 0 && reading.min === Number.NEGATIVE_INFINITY ? 0 : reading.min;
  const uncountable = reading.min === Number.POSITIVE_INFINITY;
  if (uncountable && limits.max === Number.POSITIVE_INFINITY) return "undecided";
  const aboveMin = min > limits.min || (min === limits.min && (!limits.minOpen || reading.minOpen));
  const belowMax = reading.max < limits.max || (reading.max === limits.max && (!limits.maxOpen || reading.maxOpen));
  if (aboveMin && belowMax) return "complies";
  if (limits.nominalOnly) return "undecided";
  const allAbove = min > limits.max || (min === limits.max && (reading.minOpen || limits.maxOpen));
  const allBelow = reading.max < limits.min || (reading.max === limits.min && (reading.maxOpen || limits.minOpen));
  return allAbove || allBelow ? "does-not-comply" : "undecided";
};

const absence = /\b(?:absent|absence|not detected|none detected|nil|not (?:be )?present)\b/g;
/** Whether a text says something is absent or present; null when it says neither, or both. */
export const presence = (text: string): "absent" | "present" | null => {
  const rest = text.replace(absence, " ");
  const absent = rest !== text;
  const present = /\b(?:present|presence|detected)\b/.test(rest);
  return absent === present ? null : absent ? "absent" : "present";
};
