import { z } from "zod";
import { chosen } from "./ledger";

const text = z.string().nullish().transform((value) => value?.trim() || null);
const linkSchema = z.object({ id: z.string(), batchId: z.string(), batchNumber: text, material: text, grnNumber: text, quantity: z.number(), note: text, createdAt: z.string(), createdBy: text, undoneAt: text, undoneBy: text, undoReason: text });
export type GroupGoodsLink = z.infer<typeof linkSchema>;
/** A batch bought from another company of the group, and the batches the store received it as. */
export const groupGoodsSchema = z.object({ lotId: z.string(), number: z.string(), itemName: z.string(), unit: z.string(), seller: text, bought: z.number(), linked: z.number(), inQuarantine: z.number(),
  links: linkSchema.array().nullish().transform((value) => value ?? []) }).transform((value) => ({ ...value, id: value.lotId }));
export type GroupGoods = z.infer<typeof groupGoodsSchema>;
export const receivedBatchSchema = z.object({ batchId: z.string(), batchNumber: text, material: text, grnNumber: text, receivedOn: z.string(), quantity: z.number(), unit: text, inLedgerUnit: z.number().nullish().transform((value) => value ?? null), needsNote: z.boolean(), refusal: text });
export type ReceivedBatch = z.infer<typeof receivedBatchSchema>;

export const linkFormSchema = z.object({ batch: chosen("Choose the batch the store received"), note: z.string().trim().max(500, "Keep this within 500 characters") });
export type LinkFormValues = z.infer<typeof linkFormSchema>;
