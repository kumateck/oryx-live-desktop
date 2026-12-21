import { z } from "zod";
import { isQuotationStatus, linePacks, type QuotationStatus } from "../lib/quotations";

const text = z.string().nullish().transform((value) => value ?? null);
const status = z.custom<QuotationStatus>((value) => typeof value === "number" && isQuotationStatus(value), "Unknown status");

export const quotationRowSchema = z.object({
  id: z.string(), code: text, customerId: z.string(), customerName: text, quotationDate: text, requiredDeliveryDate: text,
  products: z.number(), totalPacks: z.number(), status, holdNote: text,
});
export const quotationRowsSchema = z.array(quotationRowSchema);
export type QuotationRow = z.infer<typeof quotationRowSchema>;

export const quotationSchema = quotationRowSchema.extend({
  notes: text,
  lines: z.array(z.object({
    productId: z.string(), productName: text, productCode: text, productPackingId: z.string(), packingStyle: text, packPerShipper: z.number(),
    shippers: z.number(), loose: z.number(), totalPacks: z.number(), departmentName: text,
  })).nullish().transform((value) => value ?? []),
  productionOrders: z.array(z.object({ id: z.string(), code: text, departmentName: text, products: z.number() })).nullish().transform((value) => value ?? []),
  holds: z.array(z.object({ held: z.boolean(), note: text, by: text, at: z.string() })).nullish().transform((value) => value ?? []),
});
export type Quotation = z.infer<typeof quotationSchema>;

const option = z.object({ value: z.string(), label: z.string() });
export const quotationLineSchema = z.object({
  product: option.nullable(),
  packing: option.nullable(),
  perShipper: z.number(),
  // A cleared number field holds NaN; shippers and loose packs are each optional and count as 0 when empty.
  shippers: z.union([z.number(), z.nan()]),
  loose: z.union([z.number(), z.nan()]),
}).superRefine((line, context) => {
  if (!line.product) context.addIssue({ code: "custom", path: ["product"], message: "Select the product" });
  if (!line.packing) context.addIssue({ code: "custom", path: ["packing"], message: "Select the packing style" });
  for (const name of ["shippers", "loose"] as const) {
    const value = line[name];
    if (Number.isFinite(value) && (value < 0 || !Number.isInteger(value))) context.addIssue({ code: "custom", path: [name], message: "Enter a whole number, 0 or more" });
  }
  if (line.packing && linePacks(line.shippers, line.loose, line.perShipper) <= 0) context.addIssue({ code: "custom", path: ["loose"], message: "Enter shippers or loose packs" });
});
export type QuotationLineValues = z.infer<typeof quotationLineSchema>;

export const quotationFormSchema = z.object({
  customer: option.nullable(),
  quotationDate: z.date().nullable(),
  requiredDeliveryDate: z.date().nullable(),
  lines: z.array(quotationLineSchema).min(1, "Add at least one product line"),
  notes: z.string().max(2000, "Keep the order notes within 2,000 characters"),
}).superRefine((values, context) => {
  if (!values.customer) context.addIssue({ code: "custom", path: ["customer"], message: "Select the customer" });
  if (!values.quotationDate) context.addIssue({ code: "custom", path: ["quotationDate"], message: "Enter the quotation date" });
  if (!values.requiredDeliveryDate) context.addIssue({ code: "custom", path: ["requiredDeliveryDate"], message: "Enter the required delivery date" });
  if (values.quotationDate && values.requiredDeliveryDate && values.requiredDeliveryDate < values.quotationDate)
    context.addIssue({ code: "custom", path: ["requiredDeliveryDate"], message: "The delivery date cannot be before the quotation date" });
  const seen = new Set<string>();
  values.lines.forEach((line, index) => {
    const key = line.packing?.value;
    if (!key) return;
    if (seen.has(key)) context.addIssue({ code: "custom", path: ["lines", index, "packing"], message: "This product and packing style is already on the quotation" });
    seen.add(key);
  });
});
export type QuotationFormValues = z.infer<typeof quotationFormSchema>;

export const emptyQuotationLine = (): QuotationLineValues => ({ product: null, packing: null, perShipper: 0, shippers: Number.NaN, loose: Number.NaN });
