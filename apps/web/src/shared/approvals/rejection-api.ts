import { z } from "zod";
import { addTags } from "@/shared/api/add-tags";
import { approvalDocuments } from "@/shared/api/cache-effects";
import { approvalsApi } from "@/shared/api/generated/approvals";

/** Who rejected a document, when and why, and whether the server lets this person send it for approval again. */
export const rejectionSchema = z.object({
  rejectedAt: z.string().nullish(), rejectedBy: z.string().nullish(), reason: z.string().nullish(), canResubmit: z.boolean().nullish(),
}).transform((value) => ({ at: value.rejectedAt ?? null, by: value.rejectedBy?.trim() || null, reason: value.reason?.trim() || null, canResubmit: value.canResubmit === true }));

const audit = { module: "Approvals", subModule: "Rejected documents" };
export const rejectionArgs = (modelType: string, modelId: string) => ({ ...audit, modelType, modelId });

/** Sending a document again changes the document, its review and the approvers' queue, none of which its URL can tell. */
const rejectionApi = approvalsApi.enhanceEndpoints({
  endpoints: {
    postApiV1ApprovalResubmitByModelTypeAndModelId: (definition) => {
      definition.invalidatesTags = addTags(definition.invalidatesTags, (_result, error, { modelType, modelId }) => error ? [] : [
        { type: "approval/rejection", id: modelType }, { type: "DocumentReview", id: `${modelType}:${modelId}` },
        { type: "PendingReviews", id: "all" }, { type: "PendingApprovals", id: "all" },
        { type: "PurchaseOrder", id: modelId }, { type: "PurchaseOrderList", id: "all" }, { type: "Requisition", id: modelId }, { type: "RequisitionList", id: "all" },
        ...(approvalDocuments[modelType] ?? []).flatMap((resource) => [{ type: resource, id: modelId }, { type: resource, id: "LIST" }]),
      ]);
    },
  },
});

export const { useGetApiV1ApprovalRejectionByModelTypeAndModelIdQuery: useRejectionQuery,
  usePostApiV1ApprovalResubmitByModelTypeAndModelIdMutation: useResubmitMutation } = rejectionApi;
