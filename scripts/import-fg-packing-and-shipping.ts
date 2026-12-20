import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// Customer packing lists per department and Loading, Batch Substitution, Waybills & Delivery (2026-12-20): the packing
// list filters and request picker, the shipping paths, and the schemas they changed or added.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourcePaths = object(source.paths ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
const added = [
  "/api/v1/production-orders/allocate", "/api/v1/production-orders/allocate/{allocateProductionOrderId}", "/api/v1/production-orders/allocate/requests",
  ...Object.keys(sourcePaths).filter((name) => name.startsWith("/api/v1/shipping/")),
];
for (const name of added) {
  const path = object(sourcePaths[name] ?? null);
  if (Object.keys(path).length === 0) throw new Error(`Missing ${name}`);
  for (const operation of Object.values(path)) {
    for (const parameter of (object(operation).parameters as Json[] | undefined) ?? []) {
      const header = object(parameter);
      if (header.in === "header" && (header.name === "Module" || header.name === "SubModule") && !header.schema) header.schema = { type: "string" };
    }
  }
  paths[name] = path;
}
const names = [
  "DOMAIN.Entities.ProductionOrders.AllocateProductionOrderRequest", "DOMAIN.Entities.ProductionOrders.AllocateProductionOrderDto",
  ...Object.keys(sourceSchemas).filter((name) => name.startsWith("DOMAIN.Entities.Shipping.") || name.startsWith("APP.Services.FinishedGoods.PackingList")
    || /^APP\.Utils\.Paginateable`1\[\[.*DOMAIN\.Entities\.Shipping\./.test(name)),
];
for (const name of names) {
  const schema = sourceSchemas[name];
  if (!schema) throw new Error(`Missing ${name}`);
  schemas[name] = schema;
}
// Every schema the imported ones refer to must already be in the contract, or be imported here.
const missing = new Set<string>();
const visit = (value: Json) => {
  if (Array.isArray(value)) { value.forEach(visit); return; }
  if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      if (key === "$ref" && typeof item === "string") { const name = item.replace("#/components/schemas/", ""); if (!schemas[name]) missing.add(name); }
      else visit(item);
    }
  }
};
names.forEach((name) => visit(schemas[name] ?? null)); added.forEach((name) => visit(paths[name] ?? null));
if (missing.size > 0) throw new Error(`Missing referenced schemas: ${[...missing].join(", ")}`);
await writeFile(target, JSON.stringify(document, null, 2));
console.log(`Imported ${added.length} paths and ${names.length} schemas`);
