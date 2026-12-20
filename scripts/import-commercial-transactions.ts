import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// Commercial transactions (2026-12-20). Imports only:
// - every /api/v1/commercial-transactions operation and the schemas they reference that the contract lacks;
// - code (PL Ref) on AllocateProductionOrderDto.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);

const names = Object.keys(object(source.paths ?? null)).filter((name) => name.startsWith("/api/v1/commercial-transactions"));
if (names.length !== 6) throw new Error(`Expected 6 commercial-transaction paths, found ${names.length}.`);
const pending: string[] = [];
function collect(value: Json): void {
  if (Array.isArray(value)) { value.forEach(collect); return; }
  if (value === null || typeof value !== "object") return;
  for (const [key, item] of Object.entries(value)) {
    if (key === "$ref" && typeof item === "string") pending.push(item.replace("#/components/schemas/", ""));
    else collect(item);
  }
}
for (const name of names) {
  const path = object(object(source.paths ?? null)[name] ?? null);
  // The backend declares its audit headers without a type; record them as strings, as scripts/export-openapi.ts does.
  for (const operation of Object.values(path)) {
    for (const parameter of (object(operation).parameters as Json[] | undefined) ?? []) {
      const header = object(parameter);
      if (header.in === "header" && (header.name === "Module" || header.name === "SubModule") && !header.schema) header.schema = { type: "string" };
    }
  }
  paths[name] = path;
  collect(path);
}
const added: string[] = [];
while (pending.length > 0) {
  const name = pending.pop() ?? "";
  if (schemas[name]) continue;
  const schema = sourceSchemas[name];
  if (!schema) throw new Error(`Missing schema ${name}`);
  schemas[name] = schema; added.push(name); collect(schema);
}
const allocation = "DOMAIN.Entities.ProductionOrders.AllocateProductionOrderDto";
const code = object(object(sourceSchemas[allocation] ?? null).properties ?? null).code;
if (!code) throw new Error(`Missing ${allocation}.code`);
object(object(schemas[allocation] ?? null).properties ?? null).code = code;
await writeFile(target, JSON.stringify(document, null, 2));
console.log(`Imported ${names.length} paths and ${added.length} schemas: ${added.sort().join(", ")}`);
