import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// Commercial documents (2026-12-20). Imports only:
// - the PFI, invoice, send, customer PO, approve, reject and customer-orders operations on /api/v1/commercial-transactions;
// - their new request schemas and the new fields on the commercial-transaction DTOs;
// - approvedByName on CostingPriceListSummaryDto and its detail.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
const root = "/api/v1/commercial-transactions";
const added = ["/{id}/pfi", "/{id}/invoice", "/{id}/send-pfi", "/{id}/customer-po", "/{id}/approve", "/{id}/reject", "/customer-orders"].map((path) => root + path);
for (const name of added) {
  const path = object(object(source.paths ?? null)[name] ?? null);
  if (Object.keys(path).length === 0) throw new Error(`Missing ${name}`);
  // The backend declares its audit headers without a type; record them as strings, as scripts/export-openapi.ts does.
  for (const operation of Object.values(path)) {
    for (const parameter of (object(operation).parameters as Json[] | undefined) ?? []) {
      const header = object(parameter);
      if (header.in === "header" && (header.name === "Module" || header.name === "SubModule") && !header.schema) header.schema = { type: "string" };
    }
  }
  paths[name] = path;
}
const prefix = "DOMAIN.Entities.CommercialTransactions.";
for (const name of ["CommercialTransactionStepRequest", "RecordCustomerPoRequest", "CustomerPoLineRequest", "DecideCommercialTransactionRequest",
  "CommercialTransactionStatus"]) {
  const schema = sourceSchemas[prefix + name];
  if (!schema) throw new Error(`Missing ${prefix + name}`);
  schemas[prefix + name] = schema;
}
const fields: Record<string, readonly string[]> = {
  [`${prefix}CommercialTransactionSummaryDto`]: ["pfiCode", "invoiceCode", "pfiSentAt", "customerPoNumber", "customerPoDate", "approvedAt", "rejectedAt", "rejectionReason"],
  [`${prefix}CommercialTransactionDetailDto`]: ["pfiCode", "invoiceCode", "pfiSentAt", "customerPoNumber", "customerPoDate", "approvedAt", "rejectedAt", "rejectionReason",
    "customerAddress", "customerEmail", "customerPhone", "pfiGeneratedAt", "pfiGeneratedBy", "invoiceGeneratedAt", "invoiceGeneratedBy", "pfiSentBy",
    "customerPoAttachmentId", "customerPoAttachmentName", "customerPoAttachmentLink", "customerPoNotes", "attachments", "customerPoReconciledAt", "customerPoReconciledBy"],
  [`${prefix}CommercialLineDto`]: ["lineId"],
  "DOMAIN.Entities.Costing.CostingPriceListSummaryDto": ["approvedByName"],
  "DOMAIN.Entities.Costing.CostingPriceListDetailDto": ["approvedByName"],
};
for (const [schema, names] of Object.entries(fields)) {
  const from = object(object(sourceSchemas[schema] ?? null).properties ?? null);
  const into = object(object(schemas[schema] ?? null).properties ?? null);
  for (const name of names) {
    if (!from[name]) throw new Error(`Missing ${schema}.${name}`);
    into[name] = from[name];
  }
}
await writeFile(target, JSON.stringify(document, null, 2));
console.log(`Imported ${added.length} paths`);
