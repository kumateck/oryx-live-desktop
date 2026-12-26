import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// The four production batch reports (2026-12-25). Imports only their operations and schemas.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null), sourcePaths = object(source.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null), sourceSchemas = object(object(source.components ?? null).schemas ?? null);
const names = ["batch-yield", "planned-output", "packaging-use", "batch-time"].map((report) => `/api/v1/report/production/${report}`);

for (const schema of Object.keys(schemas)) if (schema.includes("DOMAIN.Entities.Reports.Production.")) delete schemas[schema];

/** Copies a schema the contract does not have yet, with everything it refers to. Known schemas are left as they are. */
function copy(value: Json): void {
  if (Array.isArray(value)) { value.forEach(copy); return; }
  if (!value || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value)) {
    if (key === "$ref" && typeof child === "string") {
      const wanted = child.replace("#/components/schemas/", ""), schema = sourceSchemas[wanted];
      if (!schema) throw new Error(`Missing schema ${wanted}`);
      if (!schemas[wanted]) { schemas[wanted] = schema; copy(schema); }
    } else copy(child ?? null);
  }
}

for (const name of names) {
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
