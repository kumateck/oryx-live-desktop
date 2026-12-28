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

const path = "/api/v1/form/{formId}/limits";
const item = object(sourcePaths[path] ?? null);
for (const method of ["get", "put"]) {
  const operation = object(item[method] ?? null);
  if (!Array.isArray(operation.parameters)) throw new Error("Missing parameters for " + path);
  for (const value of operation.parameters) {
    const parameter = object(value);
    if (parameter.in === "header" && !parameter.schema) parameter.schema = { type: "string" };
  }
}
paths[path] = item;

const schemas = object(object(contract.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
for (const key of ["AcceptanceRule", "AcceptanceRuleKind", "FormLimitsDto", "FormSectionLimit", "FormSectionLimitDto", "FormSectionLimitsDto", "LimitSource", "LimitStage",
  "SaveFormLimitsRequest", "SaveFormSectionLimitsRequest"].map((name) => "DOMAIN.Entities.Forms." + name)) schemas[key] = object(sourceSchemas[key] ?? null);

const ascii = (text: string) => text.replace(/[^\x00-\x7f]/g, character =>
  `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`);
const originalLines = new Map(original.split("\n").map(line => [ascii(line), line]));
const json = JSON.stringify(contract, null, 2).split("\n").map(line => originalLines.get(ascii(line)) ?? line).join("\n");
await writeFile(target, json);
console.log(contractDigest(contract));
