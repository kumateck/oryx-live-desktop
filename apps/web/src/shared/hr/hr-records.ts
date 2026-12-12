import { toast } from "sonner";
import { z } from "zod";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { parseClockValue } from "@/shared/forms/time-value";
import { day } from "@/shared/shifts/calendar";

/** Reading helpers the HR records share: the server leaves out empty values. */
export const rowsOf = <T extends z.ZodType>(row: T) => z.array(row).nullish().transform((value) => value ?? []);
export const text = z.string().nullish().transform((value) => value?.trim() || null);
export const amount = z.number().nullish().transform((value) => value ?? null);
export const named = (fallback: string) => text.transform((value) => value ?? fallback);

/** People to choose from in a form. The signed-in person is not offered: nobody handles their own record. */
export const peopleSchema = rowsOf(z.object({ id: z.string(), name: named("Unnamed employee"), staffNumber: text, department: text }));
export type PersonChoice = z.output<typeof peopleSchema>[number];
export const personOptions = (people: readonly PersonChoice[]) => people.map((row) => ({ value: row.id, label: [row.name, row.staffNumber, row.department].filter(Boolean).join(" · ") }));

export const choiceSchema = z.object({ value: z.string().min(1), label: z.string() });
export const chosen = (message: string) => choiceSchema.nullable().refine((value): boolean => Boolean(value), message);
export const dated = (message: string) => z.date().nullable().refine((value): boolean => Boolean(value), message);

/** A calendar day as the server stores it. */
export const sentDay = (value: Date): string => `${day(value)}T00:00:00Z`;
export const sentDayOrNull = (value: Date | null): string | null => value ? sentDay(value) : null;
/** Read as it is written, so a time zone cannot move the day. */
export const writtenDay = (value: string | null | undefined): Date | null => {
  const parts = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "");
  return parts ? new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])) : null;
};
export const monthsAfter = (start: Date, months: number): Date => {
  const end = new Date(start.getFullYear(), start.getMonth() + months, 1);
  // 31 January and one month is the last day of February.
  end.setDate(Math.min(start.getDate(), new Date(end.getFullYear(), end.getMonth() + 1, 0).getDate()));
  return end;
};
/** A day and a clock time, as the person typed them, in their own time zone. */
export const sentMoment = (date: Date | null, clock: string | null): string | null => {
  const time = parseClockValue(clock);
  return date && time ? new Date(date.getFullYear(), date.getMonth(), date.getDate(), time.hour, time.minute).toISOString() : null;
};

type Refusal = Parameters<typeof apiErrorMessage>[0];
/** Checks the permission, sends the change and says it is done. Returns why it failed, or null. */
export async function send(check: () => string | null, change: () => Promise<{ error?: Refusal } | object>, done: string): Promise<string | null> {
  const denied = check();
  if (denied) return denied;
  const result = await change();
  if ("error" in result && result.error) return apiErrorMessage(result.error);
  toast.success(done);
  return null;
}
