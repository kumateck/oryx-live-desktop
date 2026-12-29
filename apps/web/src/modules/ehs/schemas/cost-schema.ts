import { z } from "zod";
import { choice, currencyChoice, longText, option, text } from "./report-schema";

const money = z.number();
const cost = z.object({ id: z.string(), title: z.string(), type: choice, currency: currencyChoice, date: z.string(), rate: money, quantity: z.number(), total: money, notes: text, actionId: text, action: text });
export type IncidentCost = z.output<typeof cost>;
/** The server adds up each currency on its own. */
export const costsSchema = z.object({ costs: z.array(cost), totals: z.array(z.object({ currency: currencyChoice, total: money })) });
export type IncidentCosts = z.output<typeof costsSchema>;
export type Currency = z.output<typeof currencyChoice>;

// What people fill in. The server checks the same, and is the one that counts.
const mostOfCost = 1_000_000_000;
const amount = (what: string) => z.number({ error: `Enter the ${what}` }).nullable().refine((value): boolean => value !== null, `Enter the ${what}`)
  .refine((value) => value === null || value > 0, "It must be more than zero").refine((value) => value === null || value <= mostOfCost, "This is too high")
  .refine((value) => value === null || Number(value.toFixed(4)) === value, "Use at most four decimals");
export const costFormSchema = z.object({
  title: longText(200).min(1, "Say what the cost is for"), type: option.nullable().refine((value): boolean => value !== null, "Choose the type"), currency: option.nullable().refine((value): boolean => value !== null, "Choose the currency"),
  date: z.date({ error: "Choose the date" }).nullable().refine((value): boolean => value !== null, "Choose the date").refine((value) => value === null || value <= new Date(), "This is in the future"),
  rate: amount("rate"), quantity: amount("quantity"), action: option.nullable(), notes: longText(2000),
});
export type CostValues = z.input<typeof costFormSchema>;
