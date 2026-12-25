import { readFile, writeFile } from "node:fs/promises";
import { contractDigest, object, parse } from "../deploy/customer-server/data.ts";

const exportPath = process.argv[2];
if (!exportPath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const source = object(parse(await readFile(exportPath, "utf8")));
const original = await readFile(target, "utf8");
const contract = object(parse(original));
const paths = object(contract.paths ?? null);
const sourcePaths = object(source.paths ?? null);

const base = "/api/v1/production-schedule";
for (const [path, method] of [[`${base}/activity-step/{stepId}/raw-material-reconciliation`, "post"],
  [`${base}/activity-step/{stepId}/raw-material-reconciliation/confirm`, "put"], [`${base}/raw-material-reconciliation/{id}/send-back`, "put"]] as const) {
  const operation = object(object(sourcePaths[path] ?? null)[method] ?? null);
  if (!Array.isArray(operation.parameters)) throw new Error("Missing parameters for " + path);
  for (const value of operation.parameters) {
    const parameter = object(value);
    if (parameter.in === "header" && !parameter.schema) parameter.schema = { type: "string" };
  }
  paths[path] = { [method]: operation };
}

const schemas = object(object(contract.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
const production = "DOMAIN.Entities.Products.Production.";
for (const key of ["RecordRawMaterialReconciliationRequest", "RawMaterialReconciliationLine", "ConfirmRawMaterialReconciliationRequest", "RawMaterialToReconcileDto",
  "SendBackRawMaterialReconciliationRequest", "RawMaterialReconciliationDto",
  "RawMaterialReconciliationStatus", "ProductionStepRecordsDto"].map(name => production + name).concat("DOMAIN.Entities.Routes.OperationAction",
  "DOMAIN.Entities.StepSigning.StepSigningAction")) {
  if (!(key in sourceSchemas)) throw new Error("Missing schema " + key);
  // The step signing screens are written by hand; their action list is only here if something already uses it.
  if (key.endsWith("StepSigningAction") && !(key in schemas)) continue;
  schemas[key] = object(sourceSchemas[key] ?? null);
}

const ascii = (text: string) => text.replace(/[^\x00-\x7f]/g, character =>
  `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`);
const originalLines = new Map(original.split("\n").map(line => [ascii(line), line]));
const json = JSON.stringify(contract, null, 2).split("\n").map(line => originalLines.get(ascii(line)) ?? line).join("\n");
await writeFile(target, json);
console.log(contractDigest(contract));
