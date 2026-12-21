import { useCallback, useState } from "react";
import { z } from "zod";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formSchema, type AnswerForm } from "@/shared/form-response/form-model";
import { storedAnswerRowsSchema } from "@/shared/form-response/stored-answer-schema";
import { latestAnswers, type StoredAnswers } from "@/shared/form-response/use-answer-form";
import { atrApi, atrFormsApi } from "../api/atr-api";
import { atrAudit, AtrStatus } from "../lib/atr";
import { atrRowsSchema } from "../schemas/atr-schema";

const bulkStage = 1;
const responseSchema = z.object({ checkedAt: z.string().nullish(), rejected: z.boolean().nullish(), coaReturnKind: z.number().nullish(), effectiveForm: z.unknown(), formResponses: storedAnswerRowsSchema.nullish() });

export interface BulkWorksheet { form: AnswerForm; stored: StoredAnswers; arNumber: string | null; checkedAt: string }

/** Finds the bulk worksheet of a batch. Only a bulk test QC has checked can be used for the finished test. */
export function useBulkResults(bmrId: string | null) {
  const [requests] = atrApi.useLazyGetApiV1QaAnalyticalTestsQuery();
  const [responseId] = atrFormsApi.useLazyGetApiV1FormResponseQuery();
  const [detail] = atrFormsApi.useLazyGetApiV1FormResponsesByFormResponseIdQuery();
  const [loading, setLoading] = useState(false);

  const read = useCallback(async (): Promise<BulkWorksheet | { error: string }> => {
    if (!bmrId) return { error: "This request has no batch." };
    const list = await requests({ ...atrAudit, page: 1, pageSize: 50, batchManufacturingRecordId: bmrId });
    if (list.error) return { error: apiErrorMessage(list.error) };
    const rows = atrRowsSchema.safeParse(list.data?.data ?? []);
    if (!rows.success) return { error: "The bulk test could not be read." };
    // The newest bulk request stands, so an earlier one is never used while a newer one is still being tested.
    const bulk = rows.data.filter((row) => row.bmrId === bmrId && row.stage === bulkStage).sort((a, b) => (b.requestedAt ?? "").localeCompare(a.requestedAt ?? ""))[0];
    if (!bulk) return { error: "This batch has no bulk test." };
    const unchecked = { error: `The bulk results${bulk.arNumber ? ` (${bulk.arNumber})` : ""} have not been checked by QC yet.` };
    if (bulk.status !== AtrStatus.TestTaken && bulk.status !== AtrStatus.Released || !bulk.stepId) return unchecked;
    const found = await responseId({ ...atrAudit, batchManufacturingRecordId: bmrId, productionActivityStepId: bulk.stepId });
    if (found.error) return { error: apiErrorMessage(found.error) };
    if (typeof found.data !== "string" || !found.data) return { error: "The bulk test has no saved results." };
    const response = await detail({ ...atrAudit, formResponseId: found.data });
    if (response.error) return { error: apiErrorMessage(response.error) };
    const parsed = responseSchema.safeParse(response.data);
    const form = formSchema.safeParse(response.data?.effectiveForm);
    if (!parsed.success || !form.success) return { error: "The bulk worksheet could not be read." };
    const { checkedAt, rejected, coaReturnKind, formResponses } = parsed.data;
    if (!checkedAt || rejected || coaReturnKind) return unchecked;
    return { form: form.data, stored: latestAnswers(formResponses ?? []), arNumber: bulk.arNumber, checkedAt };
  }, [bmrId, detail, requests, responseId]);

  const find = useCallback(async () => {
    setLoading(true);
    try { return await read(); } finally { setLoading(false); }
  }, [read]);
  return { loading, find };
}
