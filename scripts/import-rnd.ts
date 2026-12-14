import { readFile, writeFile } from "node:fs/promises";
import { object, parse } from "../deploy/customer-server/data.ts";

// R&D rebuild (2026-12-13). Replaces every /api/v1/rnd/ operation and every R&D schema with the backend's, adds the shared schemas they
// use when the contract does not have them, and removes the trial requisition issue: a trial's requisition is issued like any other stock requisition, and names the trial it is for.
export const rndPath = (path: string) => path.startsWith("/api/v1/rnd/");
export const removedPaths = ["/api/v1/requisition/issue-trial-requisition/{requisitionId}"];
const isRnd = (name: string) => name.includes("Entities.Rnd");

const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null), sourcePaths = object(source.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null), sourceSchemas = object(object(source.components ?? null).schemas ?? null);

// What stays keeps its place in the file, so a review shows only what changed.
for (const path of Object.keys(paths)) if (removedPaths.includes(path) || rndPath(path) && !sourcePaths[path]) delete paths[path];
const seen = new Set<string>();

const waiting: string[] = [];
const follow = (value: object) => { for (const match of JSON.stringify(value).matchAll(/"#\/components\/schemas\/([^"]+)"/g)) if (match[1]) waiting.push(match[1]); };
for (const [path, item] of Object.entries(sourcePaths)) {
  if (!rndPath(path) || !item) continue;
  paths[path] = item;
  // The same audit-header typing scripts/export-openapi.ts applies.
  for (const operation of Object.values(object(item)))
    for (const parameter of (object(operation).parameters as { in?: string; name?: string; schema?: object }[] | undefined) ?? [])
      if (parameter.in === "header" && (parameter.name === "Module" || parameter.name === "SubModule") && !parameter.schema) parameter.schema = { type: "string" };
  follow(object(item));
}
// Records outside R&D can name an R&D schema too.
for (const [name, schema] of Object.entries(schemas)) if (schema && !isRnd(name) && JSON.stringify(schema).includes("Entities.Rnd")) follow(object(schema));
const added: string[] = [];
for (let name = waiting.pop(); name; name = waiting.pop()) {
  if (seen.has(name) || schemas[name] && !isRnd(name)) continue;
  seen.add(name);
  const schema = sourceSchemas[name];
  if (!schema) throw new Error(`Missing ${name}`);
  schemas[name] = schema;
  if (!isRnd(name)) added.push(name);
  follow(object(schema));
}
// A stock requisition raised by a trial says so. The rest of the requisition is as it was.
const requisition = "DOMAIN.Entities.Requisitions.RequisitionDto", trial = "DOMAIN.Entities.Requisitions.RequisitionTrialDto";
object(object(schemas[requisition] ?? null).properties ?? null).trial = object(object(sourceSchemas[requisition] ?? null).properties ?? null).trial ?? null;
schemas[trial] = sourceSchemas[trial] ?? null;
// The alerts that carry R&D work to QC, Production and Quality.
const alerts = "DOMAIN.Entities.Notifications.NotificationType";
schemas[alerts] = sourceSchemas[alerts] ?? schemas[alerts] ?? null;
for (const name of Object.keys(schemas)) if (isRnd(name) && !seen.has(name)) delete schemas[name];
await writeFile(target, JSON.stringify(document, null, 2));
console.log(`Imported ${Object.keys(paths).filter(rndPath).length} R&D paths. Shared schemas added: ${added.join(", ") || "none"}.`);
