import { certificateReportedResults, hasCoaReporting } from "./coa-reporting";
import { QuestionType, sanitizeNumber, sanitizeString } from "@/shared/ard-view/legacy";
import {
  CertificateOfAnalysisComplies,
  FormFieldDto,
  FormResponseDto,
  FormSectionDto,
} from "@/shared/ard-view/dto";
import { getCompactFormulaEvaluations } from "./print/formula-evaluation";
import { coaOutputs } from "./coa-output-choice";
import { getBestResponseMap } from "./print/response-pick";
import {
  isGovernedFormulaResponse,
  parseStoredFormulaResults,
} from "./governed-formula-result";

export type CoaComplianceItem = CertificateOfAnalysisComplies & {
  requiresReview?: boolean | undefined;
  reportingLocked?: boolean | undefined;
};

const normalizeText = (value?: string | null) =>
  sanitizeString(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&(?:plusmn|#177|#xb1);/gi, "±")
    .replace(/−|&(?:minus|#8722|#x2212);/gi, "-")
    .replace(/\+\s*\/\s*-/g, "±")
    .replace(/＋/g, "+")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const toNumber = (value: string) => {
  const numeric = Number(value.replace(/,/g, ""));
  return Number.isFinite(numeric) ? numeric : null;
};

// A minus sign only when it does not follow a number: in "1.00-1.300" the dash separates a range.
const numberPattern = /(?:(?<![\d.])-)?\d[\d,]*(?:\.\d+)?/g;

const extractNumbers = (value: string) =>
  Array.from(value.matchAll(numberPattern))
    .map((match) => toNumber(match[0]))
    .filter((item): item is number => item !== null);

const number = String.raw`(-?\d[\d,]*(?:\.\d+)?)`;
const upperLimit = new RegExp(String.raw`(?:\bnmt\b|not more than|\bmax(?:imum)?\b\.?|≤|<=|less than or equal to)\s*:?\s*` + number);
const lowerLimit = new RegExp(String.raw`(?:\bnlt\b|not less than|\bmin(?:imum)?\b\.?|≥|>=|greater than or equal to)\s*:?\s*` + number);

const deviationNumber = String.raw`(?:\d+(?:\.\d+)?|\.\d+)`;
const deviationLimit = new RegExp(String.raw`^±\s*(${deviationNumber})\s*%$`);
// "-2.90 +2.40", "-2.90%, +2.40%", "-2.90 / +2.40" or "-2.90 to +2.40": each reading must be within the tolerance.
const deviationReadings = new RegExp(String.raw`^([+-]?${deviationNumber})\s*%?(?:\s*(?:,|/|to|and)?\s*([+-]${deviationNumber})\s*%?)?$`);

// "850.0mg ±5.0%" or "250 mg ± 12.5 mg": a nominal value with a tolerance. A percentage tolerance on a
// nominal that is not itself a percentage is relative ("850 ±5%" is 807.5 to 892.5); otherwise it is absolute.
const nominalTolerance = new RegExp(String.raw`^\(?\s*${number}\s*([a-zµμ/%]*)\s*\)?\s*±\s*(${deviationNumber})\s*(%?)`);

const getNominalRange = (spec: string) => {
  const match = nominalTolerance.exec(spec);
  if (!match) return null;
  const [, nominalText = "", nominalUnit = "", toleranceText = "", tolerancePercent = ""] = match;
  const nominal = toNumber(nominalText);
  const tolerance = Number(toleranceText);
  if (nominal === null || !Number.isFinite(tolerance)) return null;
  const relative = tolerancePercent === "%" && !nominalUnit.includes("%");
  const delta = relative ? Math.abs(nominal) * tolerance / 100 : tolerance;
  // Allow for floating-point error at the boundary, so 807.5 is within 850 ±5%.
  const epsilon = 1e-9 * Math.max(1, Math.abs(nominal));
  return { min: nominal - delta - epsilon, max: nominal + delta + epsilon };
};

/** The limits a specification states: one-sided ("NMT 120.0%", "NLT 85%"), both, or a plain "2 to 4" range. */
const getRange = (spec: string) => {
  const upper = upperLimit.exec(spec)?.[1];
  const lower = lowerLimit.exec(spec)?.[1];
  if (upper !== undefined || lower !== undefined) {
    const max = upper === undefined ? null : toNumber(upper);
    const min = lower === undefined ? null : toNumber(lower);
    if ((upper !== undefined && max === null) || (lower !== undefined && min === null)) return null;
    return { min: min ?? Number.NEGATIVE_INFINITY, max: max ?? Number.POSITIVE_INFINITY };
  }
  const numbers = extractNumbers(spec);
  if (numbers.length < 2) return null;
  const [first = 0, second = 0] = numbers;
  return { min: Math.min(first, second), max: Math.max(first, second) };
};

export const inferCompliance = (specification: string, result: string) => {
  const normalizedResult = normalizeText(result);
  if (!normalizedResult) return { complies: false, isCertain: false };
  if (/does not comply|not complies|not comply|fails?/.test(normalizedResult)) {
    return { complies: false, isCertain: true };
  }
  if (/\bcomplies?\b|\bpasses?\b/.test(normalizedResult)) {
    return { complies: true, isCertain: true };
  }

  const normalizedSpec = normalizeText(specification);
  const tolerance = deviationLimit.exec(normalizedSpec)?.[1];
  if (tolerance !== undefined) {
    const limit = Number(tolerance);
    const readings = deviationReadings.exec(normalizedResult);
    if (!readings || !Number.isFinite(limit)) return { complies: false, isCertain: false };
    const values = readings.slice(1).filter((reading) => reading !== undefined).map(Number);
    return { complies: values.every((value) => Math.abs(value) <= limit), isCertain: true };
  }

  const range = getNominalRange(normalizedSpec) ?? getRange(normalizedSpec);
  const resultNumber = extractNumbers(normalizedResult)[0];
  if (range && resultNumber !== undefined) {
    return {
      complies: resultNumber >= range.min && resultNumber <= range.max,
      isCertain: true,
    };
  }

  if (normalizedSpec && normalizedResult) {
    return {
      complies: normalizedSpec === normalizedResult,
      isCertain: normalizedSpec === normalizedResult,
    };
  }

  return { complies: false, isCertain: false };
};

// Answers that describe how a test was done, not its result. The certificate does not show them as results,
// so a number in one, such as an instrument reading or a reference, must not be compared with the specification.
const supportingTypes: readonly number[] = [QuestionType.Datepicker, QuestionType.FileUpload, QuestionType.Signature, QuestionType.Reference,
  QuestionType.Specification, QuestionType.Equipment, QuestionType.Table, QuestionType.Instrument];

const isSupporting = (field: FormFieldDto, response: FormResponseDto) => {
  const type = field.question?.type ?? response.formField?.question?.type;
  return type !== null && type !== undefined && supportingTypes.includes(sanitizeNumber(type));
};

const getFieldResult = (response: FormResponseDto, section: FormSectionDto) => {
  const questionType = sanitizeNumber(response.formField?.question?.type);
  if (questionType !== sanitizeNumber(QuestionType.Formula)) {
    return sanitizeString(response.value);
  }

  if (isGovernedFormulaResponse(response)) {
    // The specification's compared output, in its unit, is the result checked; an unconverted value needs review.
    const chosen = coaOutputs(response);
    if (chosen?.missing) return "";
    if (chosen?.compared) return chosen.unconverted ? "" : [chosen.compared.value + (chosen.compared.unit ? ` ${chosen.compared.unit}` : "")];
    // Every sample's result must meet the specification, not only the first.
    const results = parseStoredFormulaResults(response).map((result) => result.value);
    return results.length ? results : "";
  }

  const templateField = section.fields?.find(
    (field) => field.id === response.formField?.id,
  );
  const compact = getCompactFormulaEvaluations(
    response.value,
    sanitizeString((response.formField?.formulaConfigurationHash ? response.formField.question?.options?.[0]?.name : templateField?.question?.options?.[0]?.name)),
  );
  if (compact.average !== null) return String(compact.average);
  // Without an average the certificate lists every sample, so every sample is checked. The saved worksheet text is
  // never compared: its first number is an input, which failed every "not less than" limit.
  return compact.entries.flatMap((entry) => entry.result === null ? [] : [String(entry.result)]);
};

export const buildCoaCompliancePayload = (
  sections?: FormSectionDto[],
  responses?: FormResponseDto[],
): CoaComplianceItem[] => {
  const responseMap = getBestResponseMap(responses ?? []);

  return (sections ?? []).flatMap((section) => {
    const formSectionId = sanitizeString(section.id);
    if (!formSectionId) return [];
    const fieldResults = (section.fields ?? []).flatMap((field) => {
      const response = field.id ? responseMap.get(field.id) : undefined;
      if (!response || isSupporting(field, response)) return [];
      if (hasCoaReporting(response)) {
        if (response.coaReportingError) return [{ complies: false, isCertain: false }];
        return certificateReportedResults(response.coaReportedResults ?? []).map(result => result.converted
          ? { complies: result.complies === true, isCertain: result.complies !== null && result.complies !== undefined }
          : inferCompliance(sanitizeString(section.description), result.displayValue ?? ""));
      }
      const result = getFieldResult(response, section);
      // A formula with no result cannot be assessed, so it asks for review.
      return (Array.isArray(result) ? result.length ? result : [""] : [result]).map((value) =>
        inferCompliance(sanitizeString(section.description), sanitizeString(value)));
    });

    const answers = (section.fields ?? []).flatMap(field => { const answer = field.id ? responseMap.get(field.id) : null; return answer ? [answer] : []; });
    const reportingFailure = answers.some(answer => Boolean(answer.coaReportingError) || answer.coaReportedResults?.some(result => result.converted && result.complies === false));
    const fullyReported = answers.length > 0 && answers.length === (section.fields ?? []).length
      && answers.every(answer => {
        const results = certificateReportedResults(answer.coaReportedResults ?? []);
        return results.length > 0 && results.every(result => result.converted);
      });
    return [
      {
        ...(reportingFailure || fullyReported ? { reportingLocked: true } : {}),
        formSectionId,
        complies: fieldResults.length
          ? fieldResults.every((item) => item.complies)
          : false,
        requiresReview:
          fieldResults.length === 0 ||
          fieldResults.some((item) => !item.isCertain),
      },
    ];
  });
};

/** A submitted certificate shows its saved decisions for tests that can be edited by the preparer. */
export function recordedCoaCompliance(sections: FormSectionDto[], responses: FormResponseDto[]): CoaComplianceItem[] {
  const responseMap = getBestResponseMap(responses);
  return buildCoaCompliancePayload(sections, responses).map(item => {
    if (item.reportingLocked) return item;
    const section = sections.find(entry => entry.id === item.formSectionId);
    const saved = (section?.fields ?? []).flatMap(field => {
      const answer = field.id ? responseMap.get(field.id) : null;
      return typeof answer?.complies === "boolean" ? [answer.complies] : [];
    });
    return saved.length ? { ...item, complies: saved.every(Boolean), requiresReview: false } : item;
  });
}

/** A pending certificate's decision for a test: what it says now, and what it was saved as when that differs. */
export type RecheckedCompliance = CoaComplianceItem & { saved?: boolean | undefined };

/**
 * Runs the certificate's compliance check again, as generating it does, over the saved decisions. A test the check
 * can assess takes the new result, so a corrected specification or result is picked up; a test it cannot assess keeps
 * the preparer's saved decision. Tests locked by assay reporting are left as they are.
 */
export function recheckCompliance(saved: readonly CoaComplianceItem[], rechecked: readonly CoaComplianceItem[]): RecheckedCompliance[] {
  return saved.map((item) => {
    const fresh = rechecked.find((entry) => entry.formSectionId === item.formSectionId);
    if (item.reportingLocked || !fresh || fresh.requiresReview || fresh.complies === undefined || fresh.complies === item.complies) return item;
    return { ...item, complies: fresh.complies, saved: item.complies === true };
  });
}
