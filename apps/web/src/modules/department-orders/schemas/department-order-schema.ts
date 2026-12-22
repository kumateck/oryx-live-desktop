import { z } from "zod";
import { signersField } from "@/shared/reviews/document-signers";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const amount = z.number().nullish().transform((value) => typeof value === "number" && Number.isFinite(value) ? value : 0);
const named = z.object({ id: z.string().nullish(), code: text, name: text }).nullish()
  .transform((value) => ({ id: value?.id ?? null, code: value?.code ?? null, name: value?.name ?? "No department" }));
const customer = z.object({ id: z.string().nullish(), name: text, address: text }).nullish()
  .transform((value) => ({ id: value?.id ?? null, name: value?.name ?? "Unnamed customer", address: value?.address ?? null }));
const product = z.object({ id: z.string().nullish(), code: text, name: text, packingId: z.string().nullish(), packingName: text, packPerShipper: amount }).nullish()
  .transform((value) => ({ id: value?.id ?? null, code: value?.code ?? null, name: value?.name ?? "Unnamed product", packingId: value?.packingId ?? null, packing: value?.packingName ?? null, perShipper: value?.packPerShipper ?? 0 }));

/** One customer's part of a product, as their customer order line records it. */
const demand = z.object({ customer, customerOrderId: z.string().nullish(), customerOrderCode: text, quotationId: z.string().nullish(), quotationCode: text,
  ordered: amount, shippers: amount, loose: amount, fulfilled: amount, remaining: amount, approved: z.boolean().nullish(), rejected: z.boolean().nullish(), promisedDeliveryDate: z.string().nullish() })
  .transform((value) => ({ customer: value.customer, orderId: value.customerOrderId ?? null, orderCode: value.customerOrderCode ?? "New customer order", quotationId: value.quotationId ?? null,
    quotationCode: value.quotationCode, ordered: value.ordered, shippers: value.shippers, loose: value.loose, fulfilled: value.fulfilled, remaining: value.remaining,
    approved: value.approved === true, rejected: value.rejected === true, promised: value.promisedDeliveryDate ?? null }));
const line = z.object({ product, ordered: amount, fulfilled: amount, remaining: amount, customers: z.array(demand).nullish() })
  .transform((value) => ({ ...value, key: `${value.product.id ?? "product"}|${value.product.packingId ?? ""}`, customers: value.customers ?? [] }));

const summaryShape = { id: z.string().nullish(), code: text, generationId: z.string().nullish(), generationCode: text, department: named, createdAt: z.string().nullish(), createdBy: text,
  products: amount, customers: amount, ordered: amount, remaining: amount, fulfilled: z.boolean().nullish() };
type SummaryInput = z.infer<z.ZodObject<typeof summaryShape>>;
export interface DepartmentOrderRow { id: string; code: string; generationId: string | null; generationCode: string | null; department: SummaryInput["department"]; createdAt: string | null;
  createdBy: string | null; products: number; customers: number; ordered: number; remaining: number; fulfilled: boolean }
const readSummary = (value: SummaryInput): DepartmentOrderRow => ({ id: value.id ?? "", code: value.code ?? "Not yet numbered", generationId: value.generationId ?? null, generationCode: value.generationCode,
  department: value.department, createdAt: value.createdAt ?? null, createdBy: value.createdBy, products: value.products, customers: value.customers, ordered: value.ordered, remaining: value.remaining,
  fulfilled: value.fulfilled === true });

export const departmentOrderRowsSchema = z.array(z.object(summaryShape).transform(readSummary)).nullish().transform((rows) => (rows ?? []).filter((row) => row.id));

const detail = z.object({ ...summaryShape, signers: signersField, lines: z.array(line).nullish() }).transform((value) => ({ ...readSummary(value), signers: value.signers, lines: value.lines ?? [] }));
/** A department order: product first, every customer's demand underneath. */
export const departmentOrderSchema = detail;
export type DepartmentOrder = z.infer<typeof departmentOrderSchema>;
export type DepartmentOrderLine = DepartmentOrder["lines"][number];
export type DepartmentDemand = DepartmentOrderLine["customers"][number];
/** What generating would make: one unsaved department order per department. */
export const previewSchema = z.array(detail).nullish().transform((value) => value ?? []);
export const generationSchema = z.object({ generationId: z.string().nullish(), generationCode: text, orders: departmentOrderRowsSchema })
  .transform((value) => ({ generationCode: value.generationCode ?? "", orders: value.orders }));

const source = z.object({ id: z.string().nullish(), code: text, customer, createdAt: z.string().nullish(), validUntil: z.string().nullish(),
  lines: z.array(z.object({ product, department: named, quantity: amount })).nullish() })
  .transform((value) => ({ id: value.id ?? "", code: value.code ?? "No number", customer: value.customer, createdAt: value.createdAt ?? null, validUntil: value.validUntil ?? null, lines: value.lines ?? [] }));
/** Approved quotations not yet ordered, and customer orders with products not yet on a department order. */
export const sourcesSchema = z.object({ quotations: z.array(source).nullish(), customerOrders: z.array(source).nullish() }).nullish()
  .transform((value) => ({ quotations: (value?.quotations ?? []).filter((item) => item.id), customerOrders: (value?.customerOrders ?? []).filter((item) => item.id) }));
export type OrderSource = z.infer<typeof sourcesSchema>["quotations"][number];
