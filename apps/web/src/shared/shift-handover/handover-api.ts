import { z } from "zod";
import { api } from "@/shared/api/base-api";

export const handoverPermissions = { view: "CanViewShiftHandovers", write: "CanWriteShiftHandover", receive: "CanReceiveShiftHandover" } as const;

const list = <T extends z.ZodType>(row: T) => z.array(row).nullish().transform((value) => value ?? []);
const text = z.string().nullish().transform((value) => value?.trim() || null);
const named = (fallback: string) => text.transform((value) => value ?? fallback);

export enum HandoverStatus {
  Draft,
  HandedOver,
  Received,
}
export const handoverStatuses = ["Draft", "Waiting to be received", "Received"];
const row = z.object({
  id: z.string(), departmentName: named("Unnamed department"), lineName: named("Unnamed line"), date: z.string(), outgoingShift: named("Shift"), incomingShift: named("Shift"),
  status: z.enum(HandoverStatus), handedOverBy: text, receivedBy: text, openBatches: z.number().int().default(0),
});
const batch = z.object({ productionActivityId: z.string(), batchNumber: named("No batch number"), productName: named("Unnamed product"), stepName: text });
export const handoversSchema = list(row);
export const handoverSchema = row.extend({
  departmentId: z.string(), shiftCategoryId: z.string(), outgoingShiftTypeId: z.string(), incomingShiftTypeId: z.string(), workDone: text, problems: text, equipment: text, safety: text,
  handedOverAt: text, receivedAt: text, receivedComment: text, isOwn: z.boolean().default(false), batches: list(batch.extend({ note: text })),
});
const choice = z.object({ id: z.string(), name: named("Unnamed") });
export const handoverOptionsSchema = z.object({ departments: list(choice.extend({ openBatches: list(batch) })), lines: list(choice), shifts: list(choice) });
export type HandoverRow = z.output<typeof row>;
export type Handover = z.output<typeof handoverSchema>;
export type HandoverOptions = z.output<typeof handoverOptionsSchema>;

export interface HandoverBody {
  departmentId: string; shiftCategoryId: string; date: string; outgoingShiftTypeId: string; incomingShiftTypeId: string;
  workDone: string | null; problems: string | null; equipment: string | null; safety: string | null; batches: { productionActivityId: string; note: string | null }[];
}
interface HandoverPage { data?: z.input<typeof handoversSchema>; pageIndex?: number; totalRecordCount?: number }

const headers = { Module: "Production", SubModule: "Shift Handover" };
const all = { type: "ShiftHandovers", id: "all" } as const;
const url = (id: string, step = "") => `/api/v1/shift-handovers/${encodeURIComponent(id)}${step}`;
const changed = (_result: unknown, error: unknown) => error ? [] : [all];
export const handoverApi = api.injectEndpoints({
  endpoints: (build) => ({
    shiftHandovers: build.query<HandoverPage, { page: number; pageSize: number; status?: number }>({ query: (params) => ({ url: "/api/v1/shift-handovers", params, headers }), providesTags: [all] }),
    shiftHandover: build.query<z.input<typeof handoverSchema>, string>({ query: (id) => ({ url: url(id), headers }), providesTags: [all] }),
    shiftHandoverOptions: build.query<z.input<typeof handoverOptionsSchema>, void>({ query: () => ({ url: "/api/v1/shift-handovers/options", headers }), keepUnusedDataFor: 0 }),
    createShiftHandover: build.mutation<string, HandoverBody>({ query: (body) => ({ url: "/api/v1/shift-handovers", method: "POST", body, headers }), invalidatesTags: changed }),
    updateShiftHandover: build.mutation<void, { id: string; body: HandoverBody }>({ query: ({ id, body }) => ({ url: url(id), method: "PUT", body, headers }), invalidatesTags: changed }),
    deleteShiftHandover: build.mutation<void, string>({ query: (id) => ({ url: url(id), method: "DELETE", headers }), invalidatesTags: changed }),
    handOverShift: build.mutation<void, string>({ query: (id) => ({ url: url(id, "/hand-over"), method: "PUT", headers }), invalidatesTags: changed }),
    receiveShiftHandover: build.mutation<void, { id: string; comment: string | null }>({ query: ({ id, comment }) => ({ url: url(id, "/receive"), method: "PUT", body: { comment }, headers }), invalidatesTags: changed }),
  }),
});
