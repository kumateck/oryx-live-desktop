import { readFile, writeFile } from "node:fs/promises";
import { object, parse, type Json } from "../deploy/customer-server/data.ts";

// The receiving product's own ATRs when a procedure is copied (2026-12-22). Imports only:
// - GET product/{productId}/procedure-atr-matches (any key that changes the product's procedure);
// - POST product/{productId}/procedure-atr-requests (the same keys, checked in the action);
// - their three schemas, and notification kind 37 (a product needs an ATR from QC).
const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourcePaths = object(source.paths ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);

for (const name of ["procedure-atr-matches", "procedure-atr-requests"].map((name) => `/api/v1/product/{productId}/${name}`)) {
  const path = sourcePaths[name];
  if (!path) throw new Error(`Missing ${name}`);
  paths[name] = path;
  // The backend declares its audit headers without a type; record them as strings, as scripts/export-openapi.ts does.
  for (const operation of Object.values(object(path))) {
    for (const parameter of (object(operation).parameters as Json[] | undefined) ?? []) {
      const header = object(parameter);
      if (header.in === "header" && (header.name === "Module" || header.name === "SubModule") && !header.schema) header.schema = { type: "string" };
    }
  }
}
for (const name of ["Routes.ProcedureAtrMatchDto", "Routes.ProcedureAtrMatchStatus", "Routes.RequestProcedureAtrRequest", "Notifications.NotificationType"].map((name) => `DOMAIN.Entities.${name}`)) {
  if (!sourceSchemas[name]) throw new Error(`Missing ${name}`);
  schemas[name] = sourceSchemas[name];
}
await writeFile(target, JSON.stringify(document, null, 2));
