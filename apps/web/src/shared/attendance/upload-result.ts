import { z } from "zod";
const rows = <T extends z.ZodType>(row: T) => z.array(row).nullish().transform((value) => value ?? []);
/** What an attendance upload did: the records saved, the ones Oryx already had, and the rows left out with the reason. */
export const attendanceUploadSchema = z.object({
  saved: z.number().int(),
  alreadySaved: z.number().int(),
  days: rows(z.object({ date: z.string(), saved: z.number().int(), alreadySaved: z.number().int() })),
  skipped: rows(z.object({ row: z.number().int(), staffNumber: z.string().nullish(), reason: z.string() })),
});
export type AttendanceUploadResult = z.output<typeof attendanceUploadSchema>;
export type AttendanceUploadResponse = z.input<typeof attendanceUploadSchema>;
export const attendanceUnreported = "The file was sent, but the server did not report what it saved. Check the attendance reports before sending it again; the customer server may need an update.";
