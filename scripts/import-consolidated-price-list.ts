import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// Consolidated Price List Master (2026-12-20). Imports only:
// - optional division (and department) filters on the three price-list reads;
// - department and division on packing options and price lines;
// - hasDivisionHistory and openDivisionRevisionId on the price-list page.
// The division on revision summaries and requests is unchanged in the contract: the backend now sends null for the master.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const sourcePaths = object(source.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);

for (const name of ["/api/v1/costing/price-lists", "/api/v1/costing/price-lists/products", "/api/v1/costing/price-lists/{id}/lines"]) {
  const incoming = object(object(sourcePaths[name] ?? null).get ?? null);
  const parameters = (incoming.parameters as Json[] | undefined) ?? [];
  if (parameters.length === 0) throw new Error(`Missing GET ${name}`);
  // The backend declares its audit headers without a type; record them as strings, as scripts/export-openapi.ts does.
  for (const parameter of parameters) {
    const header = object(parameter);
    if (header.in === "header" && (header.name === "Module" || header.name === "SubModule") && !header.schema) header.schema = { type: "string" };
  }
  object(object(paths[name] ?? null).get ?? null).parameters = parameters;
}
const fields: Record<string, readonly string[]> = {
  "DOMAIN.Entities.Costing.CostingPackingOptionDto": ["departmentId", "departmentName", "division"],
  "DOMAIN.Entities.Costing.CostingPriceListLineDto": ["departmentId", "departmentName", "productDivision"],
  "DOMAIN.Entities.Costing.CostingPriceListPageDto": ["hasDivisionHistory", "openDivisionRevisionId"],
};
for (const [schema, names] of Object.entries(fields)) {
  for (const field of names) {
    const incoming = object(object(sourceSchemas[schema] ?? null).properties ?? null)[field];
    if (!incoming) throw new Error(`Missing ${schema}.${field}`);
    object(object(schemas[schema] ?? null).properties ?? null)[field] = incoming;
  }
}
await writeFile(target, JSON.stringify(document, null, 2));
