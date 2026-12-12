import { z } from "zod";
const rows = <T extends z.ZodType>(row: T) => z.array(row).nullish().transform((value) => value ?? []);
/** What the server did with a roster change: who it put on the shift, who it left out and why, and the days left free. */
export const rosterResultSchema = z.object({
  assigned: rows(
    z.object({ employeeId: z.uuid(), name: z.string().nullish(), staffNumber: z.string().nullish(), days: z.number().int(), daysAway: z.number().int().default(0) }),
  ),
  skipped: rows(
    z.object({
      row: z.number().int().nullish(),
      employeeId: z.uuid().nullish(),
      name: z.string().nullish(),
      staffNumber: z.string().nullish(),
      reason: z.string(),
    }),
  ),
  holidaysOff: rows(z.string()),
  removedShifts: z.number().int().default(0),
  /** Advice, such as long runs of nights. The change was still made. */
  warnings: rows(z.string()),
});
export type RosterResult = z.output<typeof rosterResultSchema>;
export type RosterResponse = z.input<typeof rosterResultSchema>;
export const rosterUnreported =
  "The change was sent, but the server did not report who was rostered. Check the calendar before trying again; the customer server may need an update.";
