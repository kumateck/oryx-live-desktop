import { formatDate } from "@/shared/format/dates";
import { parseClockValue } from "@/shared/forms/time-value";
import { writtenDay } from "@/shared/hr/hr-records";
import { day } from "@/shared/shifts/calendar";

/** Attendance is kept as the site's clock showed it, so the reader's time zone must not move it. */
export function siteTime(date: Date | null, clock: string | null): string | null {
  const time = parseClockValue(clock);
  return date && time ? `${day(date)}T${String(time.hour).padStart(2, "0")}:${String(time.minute).padStart(2, "0")}:00Z` : null;
}
export const siteDay = (value: string): string => { const date = writtenDay(value); return (date && formatDate(day(date))) ?? value.slice(0, 10); };
export const siteTimeText = (value: string): string => `${siteDay(value)}, ${value.slice(11, 16)}`;
