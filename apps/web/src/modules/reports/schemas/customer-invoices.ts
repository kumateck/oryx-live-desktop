import { z } from "zod";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const row = z.object({ invoicedAt: z.string(), invoiceNumber: text, departmentName: text, currencyId: z.string(), currency: text, amount: z.number() });
export type CustomerInvoiceRow = z.output<typeof row>;

/** What a customer was invoiced in a year or a month, one row for each invoice and department. */
export const customerInvoicesSchema = z.object({ customerId: z.string(), customerName: text, year: z.number(), month: z.number().nullish().transform((value) => value ?? null), generatedAt: z.string(),
  rows: z.array(row).nullish().transform((value) => value ?? []) });
