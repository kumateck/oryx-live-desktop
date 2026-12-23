import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// Procurement "Save only" (2026-12-23). Imports the five operations that record a request or order without emailing it.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourcePaths = object(source.paths ?? null);

/** The bodies are the ones the sending operations already use, so no schema may be missing. */
function checkSchemas(value: Json): void {
  if (Array.isArray(value)) { value.forEach(checkSchemas); return; }
  if (!value || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value)) {
    if (key === "$ref" && typeof child === "string" && !schemas[child.replace("#/components/schemas/", "")]) throw new Error(`Missing schema ${child}`);
    checkSchemas(child ?? null);
  }
}

const added = Object.keys(sourcePaths).filter((name) => name.endsWith("/without-email"));
if (added.length !== 5) throw new Error(`Expected 5 save-only paths, found ${added.length}.`);
for (const name of added) {
  const path = object(sourcePaths[name] ?? null);
  // The backend declares its audit headers without a type; record them as strings, as scripts/export-openapi.ts does.
  for (const operation of Object.values(path)) for (const parameter of (object(operation).parameters as Json[] | undefined) ?? []) {
    const header = object(parameter);
    if (header.in === "header" && (header.name === "Module" || header.name === "SubModule") && !header.schema) header.schema = { type: "string" };
  }
  checkSchemas(path);
  paths[name] = path;
}
await writeFile(target, JSON.stringify(document, null, 2));
