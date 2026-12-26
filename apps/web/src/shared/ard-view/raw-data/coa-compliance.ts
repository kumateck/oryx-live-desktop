import type { CertificateLimit } from "./certificate-limits";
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
import { describe as describeMicrobial } from "@/shared/microbial/microbial-values";
import { compareWithLimits, normalizeText, presence, readLimits, readResult } from "./specification-limits";
import {
  isGovernedFormulaResponse,
  parseStoredFormulaResults,
} from "./governed-formula-result";

export type CoaComplianceItem = CertificateOfAnalysisComplies & {
  requiresReview?: boolean | undefined;
  reportingLocked?: boolean | undefined;
  /** The typed limit that judged the test on the server, when it has one. */
  limit?: CertificateLimit | undefined;
};
/** Nobody can change the decision of this test: assay reporting or a typed limit made it. */
export const decided = (item: CoaComplianceItem | undefined) => item?.reportingLocked === true || item?.limit?.fixed === true;

const deviationNumber = String.raw`(?:\d+(?:\.\d+)?|\.\d+)`;
const deviationLimit = new RegExp(String.raw`^±\s*(${deviationNumber})\s*%$`);
// "-2.90 +2.40", "-2.90%, +2.40%", "-2.90 / +2.40" or "-2.90 to +2.40": each reading must be within the tolerance.
const deviationReadings = new RegExp(String.raw`^([+-]?${deviationNumber})\s*%?(?:\s*(?:,|/|to|and)?\s*([+-]${deviationNumber})\s*%?)?$`);

/**
 * Reads a result against its specification. `isCertain` is false when the two do not decide it, and the test is then left for a person.
 */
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

  const limits = readLimits(normalizedSpec);
  const expected = presence(normalizedSpec);
  const observed = presence(normalizedResult);
  // A specification that also sets a count is not met by an absence alone.
  if (!limits && expected && observed) return { complies: expected === observed, isCertain: true };

  const reading = readResult(normalizedResult);
  if (limits && reading) {
    const verdict = compareWithLimits(reading, limits);
    return { complies: verdict === "complies", isCertain: verdict !== "undecided" };
  }

  if (normalizedSpec && normalizedResult) {
    return {
      complies: normalizedSpec === normalizedResult,
      isCertain: normalizedSpec === normalizedResult,
    };
  }

  return { complies: false, isCertain: false };
};

/**
 * A bare number that only repeats one from a descriptive specification, such as the 96 of "soluble in ethanol (96%)".
 * It names a condition of the test, so it neither meets nor breaks the specification.
 */
const repeatsCondition = (specification: string, result: string) => {
  const spec = normalizeText(specification);
  const value = /^(\d+(?:\.\d+)?)\s*%?$/.exec(normalizeText(result))?.[1];
  return value !== undefined && !readLimits(spec) && (spec.match(/\d+(?:\.\d+)?/g) ?? []).some((item) => Number(item) === Number(value));
};

// Answers that describe how a test was done, not its result. The certificate does not show them as results,
// so a number in one, such as an instrument reading or a reference, must not be compared with the specification.
const supportingTypes: readonly number[] = [QuestionType.Datepicker, QuestionType.FileUpload, QuestionType.Signature, QuestionType.Reference,
  QuestionType.Specification, QuestionType.Equipment, QuestionType.Table, QuestionType.Instrument,
  QuestionType.Organism, QuestionType.Dilution, QuestionType.Incubation, QuestionType.ColonyCount];

const isSupporting = (field: FormFieldDto, response: FormResponseDto) => {
  const type = field.question?.type ?? response.formField?.question?.type;
  return type !== null && type !== undefined && supportingTypes.includes(sanitizeNumber(type));
};

interface CheckedResult { complies: boolean; isCertain: boolean; isCondition?: boolean }

const getFieldResult = (response: FormResponseDto, section: FormSectionDto) => {
  const questionType = sanitizeNumber(response.formField?.question?.type);
  // The stored count also holds the plate average and dilution factor; only the count itself is the result.
  if (questionType === sanitizeNumber(QuestionType.CfuCalculation)) return describeMicrobial(questionType, response.value) ?? "";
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
    const checkedResults: CheckedResult[] = (section.fields ?? []).flatMap((field) => {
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
      return (Array.isArray(result) ? result.length ? result : [""] : [result]).map((value) => ({
        ...inferCompliance(sanitizeString(section.description), sanitizeString(value)),
        isCondition: repeatsCondition(sanitizeString(section.description), sanitizeString(value)),
      }));
    });
    // A repeated condition is set aside only when another answer decides the test; alone it still asks for review.
    const decided = checkedResults.some((item) => item.isCertain);
    const fieldResults = checkedResults.filter((item) => item.isCertain || !item.isCondition || !decided);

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

/** The tests nobody has decided yet. A certificate is not generated while there are any, so none is saved as a failure by default. */
export const undecidedTests = (items: readonly CoaComplianceItem[]) => items.filter((item) => item.requiresReview).length;
export const undecidedMessage = (count: number) => `Choose whether ${count === 1 ? "1 test complies" : `${count} tests comply`} before the certificate is generated.`;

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
 * the preparer's saved decision. Tests locked by assay reporting are left as they are. The typed limits are the current ones.
 */
export function recheckCompliance(saved: readonly CoaComplianceItem[], rechecked: readonly CoaComplianceItem[]): RecheckedCompliance[] {
  return saved.map((earlier) => {
    const fresh = rechecked.find((entry) => entry.formSectionId === earlier.formSectionId);
    const item = { ...earlier, limit: fresh?.limit };
    if (item.reportingLocked || !fresh || fresh.requiresReview || fresh.complies === undefined || fresh.complies === item.complies) return item;
    return { ...item, complies: fresh.complies, saved: item.complies === true };
  });
}
