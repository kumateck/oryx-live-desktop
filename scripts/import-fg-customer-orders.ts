import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// Customer-held finished goods (2026-12-15). Imports only:
// - POST production-schedule/batch-plan with its three ScheduleBatchPlan schemas;
// - POST production-orders/allocate/from-transfer-note/{transferNoteId} with its request schema;
// - customerId / forGeneralStock on the FGTN create request, and customerId / customerName / customerHoldReleasedAt on the FGTN DTO;
// - the optional ownDepartment query on the production order list and detail reads (production planning's view).
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourcePaths = object(source.paths ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);

export const fgCustomerPaths = ["/api/v1/production-schedule/batch-plan", "/api/v1/production-orders/allocate/from-transfer-note/{transferNoteId}"];
export const fgCustomerSchemas = [
  "DOMAIN.Entities.ProductionSchedules.ScheduleBatchPlanRequest", "DOMAIN.Entities.ProductionSchedules.ScheduleBatchPlanLineRequest",
  "DOMAIN.Entities.ProductionSchedules.ScheduleBatchPlanLineDto", "DOMAIN.Entities.ProductionOrders.GeneratePackingListFromTransferNoteRequest",
];
export const fgCustomerProperties: Record<string, string[]> = {
  "DOMAIN.Entities.Materials.Batch.CreateFinishedGoodsTransferNoteRequest": ["customerId", "forGeneralStock"],
  "DOMAIN.Entities.Materials.Batch.FinishedGoodsTransferNoteDto": ["customerId", "customerName", "customerHoldReleasedAt"],
};

for (const name of fgCustomerPaths) {
  const path = sourcePaths[name];
  if (!path) throw new Error(`Missing ${name}`);
  paths[name] = path;
  // The backend declares its audit headers without a type; record them as strings, as scripts/export-openapi.ts does.
  for (const operation of Object.values(object(path))) {
    for (const parameter of (object(operation).parameters as Json[] | undefined) ?? []) {
      const header = object(parameter);
      if (header.in === "header" && (header.name === "Module" || header.name === "SubModule") && !header.schema) header.schema = { type: "string" };
    }
  }
}
for (const name of fgCustomerSchemas) {
  if (!sourceSchemas[name]) throw new Error(`Missing ${name}`);
  schemas[name] = sourceSchemas[name];
}
for (const [name, keys] of Object.entries(fgCustomerProperties)) {
  const incoming = object(object(sourceSchemas[name] ?? null).properties ?? null);
  const properties = object(object(schemas[name] ?? null).properties ?? null);
  for (const key of keys) {
    if (!incoming[key]) throw new Error(`Missing ${name}.${key}`);
    properties[key] = incoming[key];
  }
}
export const fgCustomerQueries = ["/api/v1/production-orders", "/api/v1/production-orders/{id}"];
for (const name of fgCustomerQueries) {
  const incoming = ((object(object(sourcePaths[name] ?? null).get ?? null).parameters as Json[] | undefined) ?? []).find((parameter) => object(parameter).name === "ownDepartment");
  if (!incoming) throw new Error(`Missing ownDepartment on ${name}`);
  const operation = object(object(paths[name] ?? null).get ?? null);
  const parameters = (operation.parameters as Json[] | undefined) ?? [];
  if (!parameters.some((parameter) => object(parameter).name === "ownDepartment")) operation.parameters = [...parameters, incoming];
}
await writeFile(target, JSON.stringify(document, null, 2));
