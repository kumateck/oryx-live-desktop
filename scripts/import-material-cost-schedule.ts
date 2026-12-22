import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// Material Cost Schedule (2026-12-22). Imports its operation and schemas, and the two landed cost schemas that now know local purchases.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourcePaths = object(source.paths ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
const owned = /^\/api\/v1\/costing\/material-cost-schedule$/;
const changed = ["DOMAIN.Entities.Costing.ConsignmentMode", "DOMAIN.Entities.Costing.LandedCostPendingDto"];

/** Copies a schema the contract does not have yet, with everything it refers to. Known schemas are left as they are. */
function copy(value: Json): void {
  if (Array.isArray(value)) { value.forEach(copy); return; }
  if (!value || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value)) {
    if (key === "$ref" && typeof child === "string") {
      const name = child.replace("#/components/schemas/", "");
      const schema = sourceSchemas[name];
      if (!schema) throw new Error(`Missing schema ${name}`);
      if (!schemas[name]) { schemas[name] = schema; copy(schema); }
    } else copy(child ?? null);
  }
}

const added = Object.keys(sourcePaths).filter((name) => owned.test(name));
if (added.length !== 1) throw new Error(`Expected 1 schedule path, found ${added.length}.`);
for (const name of changed) {
  const schema = sourceSchemas[name];
  if (!schema || !schemas[name]) throw new Error(`Missing schema ${name}`);
  schemas[name] = schema;
}
for (const name of added) {
  const path = object(sourcePaths[name] ?? null);
  // The backend declares its audit headers without a type; record them as strings, as scripts/export-openapi.ts does.
  for (const operation of Object.values(path)) for (const parameter of (object(operation).parameters as Json[] | undefined) ?? []) {
    const header = object(parameter);
    if (header.in === "header" && (header.name === "Module" || header.name === "SubModule") && !header.schema) header.schema = { type: "string" };
  }
  paths[name] = path;
  copy(path);
}
await writeFile(target, JSON.stringify(document, null, 2));
