import { formatDateTime } from "@/shared/format/dates";
import type { Col } from "../components/tables";
import { requirementText } from "../components/test-rows";
import type { Person, TestLine, TestRequest } from "../lib/api";
import { LimitType } from "../lib/labels";
import { amount } from "../lib/values";

export const latestResult = (test: TestLine) => [...(test.results ?? [])].sort((a, b) => (b.entryNumber ?? 0) - (a.entryNumber ?? 0))[0];
type Result = NonNullable<TestLine["results"]>[number];
const verdict = (test: TestLine, result: Result | undefined) => !result ? "Not tested" : result.passed === null || result.passed === undefined ? test.limitType === LimitType.report ? "Report only" : "Not judged" : result.passed ? "Meets" : "Does not meet";
export const resultText = (test: TestLine, result: Result | undefined) => result ? [amount(result.value, test.unit), result.observation].filter(Boolean).join(": ") : null;
export const testDefs: readonly Col<TestLine>[] = [
  { id: "name", header: "Test", text: (row) => row.name }, { id: "method", header: "Method", text: (row) => row.method ?? (row.rndAnalyticalMethodId ? "Project method" : null) }, { id: "requirement", header: "Requirement", text: requirementText }, { id: "result", header: "Result", text: (row) => resultText(row, latestResult(row)) },
  { id: "verdict", header: "Judged", size: 130, text: (row) => verdict(row, latestResult(row)) }, { id: "raw", header: "Raw data", text: (row) => latestResult(row)?.rawDataReference }, { id: "by", header: "Entered by", text: (row) => latestResult(row)?.recordedByName }];
export interface ResultLine extends Result { test: string; text: string | null }
export const resultDefs: readonly Col<ResultLine>[] = [{ id: "test", header: "Test", text: (row) => row.test }, { id: "entry", header: "Entry", size: 80, text: (row) => row.entryNumber }, { id: "result", header: "Result", text: (row) => row.text }, { id: "when", header: "Analysed", text: (row) => formatDateTime(row.analysedAt) }, { id: "instrument", header: "Instrument", text: (row) => row.instrument },
  { id: "by", header: "Entered", text: (row) => [row.recordedByName, formatDateTime(row.recordedAt)].filter(Boolean).join(", ") }, { id: "why", header: "Why it was corrected", text: (row) => row.correctionReason }];
export const everyResult = (request: TestRequest): ResultLine[] => (request.tests ?? []).flatMap((test) => [...(test.results ?? [])].sort((a, b) => (a.entryNumber ?? 0) - (b.entryNumber ?? 0)).map((result) => ({ ...result, test: test.name ?? "", text: resultText(test, result) })));
export const who = (person: Person | null | undefined, at: string | null | undefined) => [person?.name, formatDateTime(at)].filter(Boolean).join(", ") || null;
