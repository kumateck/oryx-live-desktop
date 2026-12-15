import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// Packing list revisions (2026-12-15). Imports only:
// - POST finished-goods/allocations/{id}/revise (CanReviseFinishedGoodsPackingList);
// - AllocateProductionOrderDto, which gains its cancellation and revision fields.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourcePaths = object(source.paths ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);

export const revisionPaths = ["/api/v1/finished-goods/allocations/{id}/revise"];
export const revisionSchemas = ["DOMAIN.Entities.ProductionOrders.AllocateProductionOrderDto"];

for (const name of revisionPaths) {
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
for (const name of revisionSchemas) {
  if (!sourceSchemas[name]) throw new Error(`Missing ${name}`);
  schemas[name] = sourceSchemas[name];
}
await writeFile(target, JSON.stringify(document, null, 2));
