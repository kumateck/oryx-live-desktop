import { readFile, writeFile } from "node:fs/promises";
import { object, parse } from "../deploy/customer-server/data.ts";

// Rejected approvals (2026-12-13). Imports only the rejection, resubmit and missing approval document operations, their schemas, the
// approvalRejectedAt mark on the records already in the contract, the parent of a waiting approval, and the rejection and review notification types.
export const approvalRejectionPaths = ["/api/v1/approval/rejection/{modelType}/{modelId}", "/api/v1/approval/resubmit/{modelType}/{modelId}",
  "/api/v1/approval/required-documents"];
export const approvalRejectionSchemas = ["DOMAIN.Entities.Approvals.ApprovalRejectionDto", "DOMAIN.Entities.Approvals.ResubmitForApprovalRequest",
  "DOMAIN.Entities.Approvals.RequiredApprovalDto"];
const notificationType = "DOMAIN.Entities.Notifications.NotificationType";

const sourcePath = process.argv[2];
if (!sourcePath) throw new Error("Pass a metadata-only backend OpenAPI export.");
const source = object(parse(await readFile(sourcePath, "utf8")));
const target = new URL("../contracts/openapi/backend.v1.json", import.meta.url);
const document = object(parse(await readFile(target, "utf8")));
const paths = object(document.paths ?? null);
const sourcePaths = object(source.paths ?? null);
for (const path of approvalRejectionPaths) {
  if (!sourcePaths[path]) throw new Error(`Missing ${path}`);
  paths[path] = sourcePaths[path];
  // The same audit-header typing scripts/export-openapi.ts applies.
  for (const operation of Object.values(object(paths[path] ?? null)))
    for (const parameter of (object(operation).parameters as { in?: string; name?: string; schema?: object }[] | undefined) ?? [])
      if (parameter.in === "header" && (parameter.name === "Module" || parameter.name === "SubModule") && !parameter.schema) parameter.schema = { type: "string" };
}
const schemas = object(object(document.components ?? null).schemas ?? null);
const sourceSchemas = object(object(source.components ?? null).schemas ?? null);
for (const name of approvalRejectionSchemas) {
  const schema = sourceSchemas[name];
  if (!schema) throw new Error(`Missing ${name}`);
  schemas[name] = schema;
}
for (const [name, value] of Object.entries(sourceSchemas)) {
  const field = object(object(value).properties ?? {}).approvalRejectedAt;
  if (field && schemas[name]) object(object(schemas[name]).properties ?? null).approvalRejectedAt = field;
}
// Documents decided on their own page open there, so the queue row names the record they belong to.
const entityName = "DOMAIN.Entities.Approvals.ApprovalEntity";
const parentId = object(object(sourceSchemas[entityName] ?? null).properties ?? null).parentId;
if (!parentId) throw new Error(`Missing parentId on ${entityName}`);
object(object(schemas[entityName] ?? null).properties ?? null).parentId = parentId;
const kinds = object(sourceSchemas[notificationType] ?? null).enum;
if (!kinds) throw new Error(`Missing ${notificationType}`);
console.log("notification types before:", JSON.stringify(object(schemas[notificationType] ?? null).enum));
object(schemas[notificationType] ?? null).enum = kinds;
await writeFile(target, JSON.stringify(document, null, 2));
