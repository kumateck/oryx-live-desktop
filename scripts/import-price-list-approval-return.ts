import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// Price-list return at approval (2026-12-19). Imports only:
// - POST costing/price-lists/{id}/return (CanReturnCostingPriceListApproval) and its request;
// - canReturnFromApproval on the price-list detail.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);

const name = "/api/v1/costing/price-lists/{id}/return";
const path = object(source.paths ?? null)[name];
if (!path) throw new Error(`Missing ${name}`);
paths[name] = path;
// The backend declares its audit headers without a type; record them as strings, as scripts/export-openapi.ts does.
for (const operation of Object.values(object(path))) {
  for (const parameter of (object(operation).parameters as Json[] | undefined) ?? []) {
    const header = object(parameter);
    if (header.in === "header" && (header.name === "Module" || header.name === "SubModule") && !header.schema) header.schema = { type: "string" };
  }
}
const request = "DOMAIN.Entities.Costing.ReturnCostingPriceListRequest";
if (!sourceSchemas[request]) throw new Error(`Missing ${request}`);
schemas[request] = sourceSchemas[request];
const detail = "DOMAIN.Entities.Costing.CostingPriceListDetailDto";
const field = object(object(sourceSchemas[detail] ?? null).properties ?? null).canReturnFromApproval;
if (!field) throw new Error(`Missing ${detail}.canReturnFromApproval`);
object(object(schemas[detail] ?? null).properties ?? null).canReturnFromApproval = field;
await writeFile(target, JSON.stringify(document, null, 2));
