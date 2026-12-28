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

// A specification's own acceptance limits, and how a certificate's tests were judged against typed limits.
for (const path of ["material-specifications", "product-specifications"].map((kind) => `/api/v1/${kind}/{id}/acceptance-limits`)) {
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
}

const schemas = object(object(contract.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
for (const key of ["AcceptanceVerdict", "CertificateAcceptanceDto", "CertificateLimitDecisionDto", "CertificateTestDecisionDto", "LimitOrigin", "LimitQuestionDto", "OwnLimitTextDto",
  "SaveSpecificationLimitsRequest", "SpecificationLimitTestDto", "SpecificationLimitsDto"].map((name) => "DOMAIN.Entities.Forms." + name)) schemas[key] = object(sourceSchemas[key] ?? null);
for (const [schema, field] of [["Forms.ResponseDetailDto", "acceptance"], ["Forms.ResponseDetailDto", "acceptanceNow"],
  ["MaterialSpecifications.MaterialSpecificationDto", "ownLimits"], ["ProductSpecifications.ProductSpecificationDto", "ownLimits"]]) {
  const name = "DOMAIN.Entities." + String(schema), key = String(field);
  object(object(schemas[name] ?? null).properties ?? null)[key] = object(object(object(sourceSchemas[name] ?? null).properties ?? null)[key] ?? null);
}

const ascii = (text: string) => text.replace(/[^\x00-\x7f]/g, character =>
  `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`);
const originalLines = new Map(original.split("\n").map(line => [ascii(line), line]));
const json = JSON.stringify(contract, null, 2).split("\n").map(line => originalLines.get(ascii(line)) ?? line).join("\n");
await writeFile(target, json);
console.log(contractDigest(contract));
