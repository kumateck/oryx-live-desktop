import { salesApi } from "@/shared/api/generated/sales";

// Every change refreshes the credit note list and the open note through the tags generated from their addresses.
export const {
  useGetApiV1CostingCreditNotesQuery: useCreditNotesQuery,
  useGetApiV1CostingCreditNotesByIdQuery: useCreditNoteQuery,
  useLazyGetApiV1CostingCreditNotesSoldBatchesQuery: useLazySoldBatchesQuery,
  usePostApiV1CostingCreditNotesMutation: useCreateCreditNoteMutation,
  usePostApiV1CostingCreditNotesByIdApproveMutation: useApproveCreditNoteMutation,
  usePostApiV1CostingCreditNotesByIdRejectMutation: useRejectCreditNoteMutation,
  usePostApiV1CostingCreditNotesByIdCancelMutation: useCancelCreditNoteMutation,
} = salesApi;
