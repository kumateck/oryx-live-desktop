import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// EHS set-up (2026-12-25). Imports only the ehs operations, their schemas and their kinds of alert.
// Run it again when EHS grows: its own schemas are replaced, everyone else's are left as they are.
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourcePaths = object(source.paths ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
const owned = /^\/api\/v1\/ehs(\/|$)/;

for (const name of Object.keys(schemas)) if (name.includes("DOMAIN.Entities.Ehs.")) delete schemas[name];
for (const name of Object.keys(paths)) if (owned.test(name)) delete paths[name];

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
if (added.length !== 117) throw new Error(`Expected 117 EHS paths, found ${added.length}.`);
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
// The kinds of alert that EHS sends start at 200. Kinds of other parts come with their own import.
const kindsName = "DOMAIN.Entities.Notifications.NotificationType";
const kinds = (from: typeof schemas) => object(from[kindsName] ?? null).enum as number[];
const isEhs = (kind: number) => kind >= 200 && kind < 300;
object(schemas[kindsName] ?? null).enum = [...kinds(schemas).filter((kind) => !isEhs(kind)), ...kinds(sourceSchemas).filter(isEhs)].sort((one, other) => one - other);
await writeFile(target, JSON.stringify(document, null, 2));
