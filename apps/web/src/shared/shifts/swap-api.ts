import { fromTimeInput } from "@/shared/forms/time-value";
import { z } from "zod";
import { api } from "@/shared/api/base-api";
import { SwapRule } from "./roster-api";

export const ownShiftPermissions = { view: "CanViewOwnShifts", swap: "CanRequestShiftSwap" } as const;
export const swapPermissions = { view: "CanViewShiftSwapRequests", decide: "CanApproveShiftSwap" } as const;

const list = <T extends z.ZodType>(row: T) => z.array(row).nullish().transform((value) => value ?? []);
const text = z.string().nullish().transform((value) => value?.trim() || null);
const named = (fallback: string) => text.transform((value) => value ?? fallback);

export enum SwapStatus {
  AwaitingColleague,
  AwaitingApproval,
  Approved,
  Declined,
  Rejected,
  Cancelled,
  Expired,
}
export const swapStatuses = ["Waiting for the colleague", "Waiting for approval", "Approved", "Declined by the colleague", "Not approved", "Cancelled", "Expired"];
const shift = z.object({ id: z.string(), scheduleDate: z.string(), shiftName: named("Shift"), startTime: text, endTime: text, scheduleName: text, categoryName: text, swapPending: z.boolean().default(false) });
export const shiftsSchema = list(shift);
export const myShiftsSchema = z.object({ isEmployee: z.boolean(), employeeId: text, swaps: z.enum(SwapRule), shifts: shiftsSchema });
export const colleaguesSchema = list(z.object({ employeeId: z.string(), name: named("Unnamed colleague"), available: z.boolean() }));
export const swapsSchema = list(z.object({
  id: z.string(), scheduleName: text, departmentName: text, requesterId: z.string(), requesterName: named("Unnamed employee"), colleagueId: z.string(), colleagueName: named("Unnamed employee"),
  scheduleDate: z.string(), shiftName: named("Shift"), startTime: text, endTime: text, returnDate: text, returnShiftName: text, returnStartTime: text, returnEndTime: text,
  reason: text, status: z.enum(SwapStatus), requestedAt: z.string(), decidedBy: text, decidedAt: text, decisionComment: text,
}));
export type MyShift = z.output<typeof shift>;
export type ShiftSwap = z.output<typeof swapsSchema>[number];
export const isOpenSwap = (swap: Pick<ShiftSwap, "status">): boolean => swap.status === SwapStatus.AwaitingColleague || swap.status === SwapStatus.AwaitingApproval;

/** The day of a shift as written by the server, so a time zone cannot move it. */
export function shiftDay(value: string): string {
  const written = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return written ? new Date(Number(written[1]), Number(written[2]) - 1, Number(written[3])).toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric" }) : value;
}
/** The server sends plain times (22:00:00); the rest of Oryx shows them as 10:00 PM. */
const clockText = (time: string): string => fromTimeInput(time.slice(0, 5)) ?? time;
export const shiftHoursText = (start: string | null, end: string | null): string => start && end ? `${clockText(start)} – ${clockText(end)}` : "Hours not recorded";
/** "Morning, Mon, 05 Jan 2099" for the shift asked about, and the one given back when it is an exchange. */
export const swapShiftText = (swap: ShiftSwap): string => `${swap.shiftName}, ${shiftDay(swap.scheduleDate)}, ${shiftHoursText(swap.startTime, swap.endTime)}`;
export const swapReturnText = (swap: ShiftSwap): string | null => swap.returnDate ? `${swap.returnShiftName ?? "Shift"}, ${shiftDay(swap.returnDate)}, ${shiftHoursText(swap.returnStartTime, swap.returnEndTime)}` : null;

export interface SwapRequestBody { shiftAssignmentId: string; colleagueId: string; returnAssignmentId: string | null; reason: string }
interface SwapPage { data?: z.input<typeof swapsSchema>; pageIndex?: number; totalRecordCount?: number }

const own = { Module: "HR Management", SubModule: "My Shifts" }, desk = { Module: "HR Management", SubModule: "Shift Swaps" };
const swaps = { type: "ShiftSwaps", id: "all" } as const;
const changed = (_result: unknown, error: unknown) => error ? [] : [swaps];
export const swapApi = api.injectEndpoints({
  endpoints: (build) => ({
    myShifts: build.query<z.input<typeof myShiftsSchema>, { from?: string; to?: string }>({ query: (params) => ({ url: "/api/v1/my-shifts", params, headers: own }), providesTags: [swaps] }),
    myShiftSwaps: build.query<z.input<typeof swapsSchema>, void>({ query: () => ({ url: "/api/v1/my-shifts/swaps", headers: own }), providesTags: [swaps] }),
    swapColleagues: build.query<z.input<typeof colleaguesSchema>, string>({ query: (shiftId) => ({ url: `/api/v1/my-shifts/${encodeURIComponent(shiftId)}/colleagues`, headers: own }), providesTags: [swaps] }),
    colleagueShifts: build.query<z.input<typeof shiftsSchema>, { shiftId: string; colleagueId: string }>({ query: ({ shiftId, colleagueId }) => ({ url: `/api/v1/my-shifts/${encodeURIComponent(shiftId)}/colleagues/${encodeURIComponent(colleagueId)}/shifts`, headers: own }), providesTags: [swaps] }),
    requestShiftSwap: build.mutation<string, SwapRequestBody>({ query: (body) => ({ url: "/api/v1/my-shifts/swaps", method: "POST", body, headers: own }), invalidatesTags: changed }),
    answerShiftSwap: build.mutation<void, { id: string; answer: "accept" | "decline" | "cancel" }>({ query: ({ id, answer }) => ({ url: `/api/v1/my-shifts/swaps/${encodeURIComponent(id)}/${answer}`, method: "POST", headers: own }), invalidatesTags: changed }),
    shiftSwapRequests: build.query<SwapPage, { page: number; pageSize: number; status?: number }>({ query: (params) => ({ url: "/api/v1/shift-swaps", params, headers: desk }), providesTags: [swaps] }),
    decideShiftSwap: build.mutation<void, { id: string; decision: "approve" | "reject"; reason: string | null }>({
      query: ({ id, decision, reason }) => ({ url: `/api/v1/shift-swaps/${encodeURIComponent(id)}/${decision}`, method: "POST", body: { reason }, headers: desk }),
      invalidatesTags: (_result, error) => error ? [] : [swaps, { type: "shift-schedule", id: "LIST" }],
    }),
  }),
});
