import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// Returns, rework and customer transfers (2026-12-23): their operations and schemas, finishing a customer's repackaging,
// and the fields they add to a repackaging record and to a recall.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourcePaths = object(source.paths ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
const owned = /^\/api\/v1\/(finished-goods-exceptions|customer-stock-transfers)(\/|$)|^\/api\/v1\/finished-goods-repackaging\/\{id\}\/complete$/;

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
if (added.length !== 17) throw new Error(`Expected 17 paths, found ${added.length}.`);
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
const finished = "DOMAIN.Entities.FinishedGoods.";
const repackaging = `${finished}FinishedGoodsRepackagingSource`;
if (!sourceSchemas[repackaging]) throw new Error("Missing the repackaging sources");
schemas[repackaging] = sourceSchemas[repackaging];
const fields = { FinishedGoodsRepackagingDto: ["exceptionCode", "customerName", "rework", "repackedQuantity", "completedAt", "completionNotes"], FinishedGoodsRecallDetailDto: ["customerTransfers"] };
for (const [name, properties] of Object.entries(fields)) {
  const from = object(object(sourceSchemas[finished + name] ?? null).properties ?? null);
  const to = object(object(schemas[finished + name] ?? null).properties ?? null);
  for (const property of properties) {
    const value = from[property];
    if (!value) throw new Error(`Missing ${name}.${property}`);
    to[property] = value; copy(value);
  }
}
await writeFile(target, JSON.stringify(document, null, 2));
