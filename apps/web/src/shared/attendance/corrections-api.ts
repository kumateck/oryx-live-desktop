import { z } from "zod";
import { api } from "@/shared/api/base-api";
import { named, peopleSchema, rowsOf, text } from "@/shared/hr/hr-records";

export const correctionPermissions = { view: "CanViewAttendanceCorrections", create: "CanCreateAttendanceCorrection", withdraw: "CanWithdrawAttendanceCorrection" } as const;
export const attendanceSettingsPermissions = { view: "CanViewAttendanceSettings", manage: "CanManageAttendanceSettings" } as const;

export enum ClockState {
  In,
  Out,
}
export const clockStates = ["Clock-in", "Clock-out"] as const;

export const correctionsSchema = rowsOf(z.object({
  id: z.string(), staffName: named("Unnamed employee"), staffNumber: text, department: text, timeStamp: z.string(), workState: z.enum(ClockState), reason: text,
  enteredBy: text, enteredAt: z.string(), withdrawnAt: text, withdrawnBy: text, withdrawnReason: text,
}));
export const attendanceSettingsSchema = z.object({ lateAfterMinutes: z.number().int(), earlyBeforeMinutes: z.number().int(), outsideShiftMinutes: z.number().int() });
export type Correction = z.output<typeof correctionsSchema>[number];
export type AttendanceSettings = z.output<typeof attendanceSettingsSchema>;
export interface CorrectionBody { employeeId: string; timeStamp: string; workState: ClockState; reason: string }
export interface CorrectionPeriod { startDate: string; endDate: string; departmentId?: string }

const desk = { Module: "HR Management", SubModule: "Attendance Corrections" }, settings = { Module: "Settings", SubModule: "Attendance Settings" };
const root = "/api/v1/attendance-records";
const list = { type: "attendance-record", id: "LIST" } as const, limits = { type: "attendance-record", id: "settings" } as const;
// Every attendance report counts corrections and uses the limits, so they are read again too.
const changed = (_result: unknown, error: unknown) => error ? [] : [list, limits, { type: "report/hr" as const, id: "LIST" }, { type: "report" as const, id: "LIST" }];
export const attendanceCorrectionsApi = api.injectEndpoints({
  endpoints: (build) => ({
    attendanceCorrections: build.query<z.input<typeof correctionsSchema>, CorrectionPeriod>({ query: (params) => ({ url: `${root}/corrections`, params, headers: desk }), providesTags: [list] }),
    attendanceCorrectionPeople: build.query<z.input<typeof peopleSchema>, void>({ query: () => ({ url: `${root}/corrections/people`, headers: desk }), keepUnusedDataFor: 0 }),
    createAttendanceCorrection: build.mutation<string, CorrectionBody>({ query: (body) => ({ url: `${root}/corrections`, method: "POST", body, headers: desk }), invalidatesTags: changed }),
    withdrawAttendanceCorrection: build.mutation<void, { id: string; reason: string }>({ query: ({ id, reason }) => ({ url: `${root}/corrections/${encodeURIComponent(id)}/withdraw`, method: "PUT", body: { reason }, headers: desk }), invalidatesTags: changed }),
    attendanceSettings: build.query<z.input<typeof attendanceSettingsSchema>, void>({ query: () => ({ url: `${root}/settings`, headers: settings }), providesTags: [limits] }),
    saveAttendanceSettings: build.mutation<void, AttendanceSettings>({ query: (body) => ({ url: `${root}/settings`, method: "PUT", body, headers: settings }), invalidatesTags: changed }),
  }),
});
