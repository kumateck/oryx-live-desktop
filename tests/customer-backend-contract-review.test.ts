import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { spawnSync } from "node:child_process";
import { contractDigest, object, parse, type Json, type ObjectValue } from "../deploy/customer-server/data.ts";
import { compatibility, checkCompatibility } from "../deploy/customer-server/release.ts";
import { readConfig } from "../deploy/customer-server/config.ts";
const hostConfig = readConfig({ ORYX_SITE_URL: "http://customer.test", ORYX_API_ORIGIN: "http://backend.test" });

const approvedFingerprint = "4727f9d426d4fa53cdf6ee93f2b5df1edb959d6fa83d705ebdfc7fb2ca9648ae";
const customerFingerprint = "c89615ea1e0050bbb0ed5f61f9308ee87e5398e79b3972b00e4dee33587abdc1";
const raw = gunzipSync(readFileSync("contracts/openapi/reviewed/customer-c89615ea.swagger.json.gz")).toString("utf8");
const customer = object(parse(raw));
// Preserve the dated review independently of later additive source contracts.
const reviewedImport = () => auditHeaderReview(customer).normalized;
const policy = compatibility(parse(readFileSync("deploy/customer-server/release.json", "utf8")));
const verbs = new Set(["get", "post", "put", "patch", "delete", "options", "head", "trace"]);

// Reproduce only the exporter's documented audit-header typing adjustment. Any other
// endpoint, request/response, security, permission DTO or schema drift fails whole-document equality.
function auditHeaderReview(document: ObjectValue) {
  const normalized = object(parse(JSON.stringify(document)));
  const paths = object(normalized.paths ?? null);
  let operations = 0; let headers = 0;
  for (const item of Object.values(paths)) {
    for (const [verb, value] of Object.entries(object(item))) {
      if (!verbs.has(verb)) continue;
      operations += 1;
      const operation = object(value);
      const parameters = operation.parameters;
      if (!Array.isArray(parameters)) throw new Error("Reviewed operation has no parameter list");
      for (const entry of parameters) {
        const parameter = object(entry);
        if (parameter.in === "header" && (parameter.name === "Module" || parameter.name === "SubModule") && parameter.schema === undefined) {
          parameter.schema = { type: "string" }; headers += 1;
        }
      }
    }
  }
  return { normalized, paths: Object.keys(paths).length, operations, headers };
}

/** Finished goods adds only its owned paths, DTO fields and two allocation statuses. */
function stripFinishedGoods(document: ObjectValue) {
  stripVendorListDelete(document);
  const scope = object(parse(readFileSync("contracts/openapi/reviewed/finished-goods-scope.json", "utf8")));
  const paths = object(document.paths ?? null);
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const path of Array.isArray(scope.addedPaths) ? scope.addedPaths : []) if (typeof path === "string") delete paths[path];
  for (const name of Array.isArray(scope.addedSchemas) ? scope.addedSchemas : []) if (typeof name === "string") delete schemas[name];
  for (const [name, fields] of Object.entries(object(scope.addedFields ?? null))) {
    const schema = object(schemas[name] ?? null);
    for (const field of Array.isArray(fields) ? fields : []) if (typeof field === "string") delete object(schema.properties ?? null)[field];
  }
  for (const [name, values] of Object.entries(object(scope.previousEnums ?? null))) object(schemas[name] ?? null).enum = values;
}

/** Product assay reporting adds only its owned operation/schemas and optional recorded-result fields. */
const assayReportingSchemas = ["DOMAIN.Entities.ProductSpecifications.AssayOutputDto", "DOMAIN.Entities.ProductSpecifications.AssayReportedResultDto", "DOMAIN.Entities.ProductSpecifications.AssayReportingConfigurationDto", "DOMAIN.Entities.ProductSpecifications.AssayReportingFieldDto", "DOMAIN.Entities.ProductSpecifications.AssayReportingRule", "DOMAIN.Entities.ProductSpecifications.SaveAssayReportingRequest"] as const;
function stripPendingCoaReview(document: ObjectValue) {
  const schemas = object(object(document.components ?? null).schemas ?? null);
  delete object(object(schemas["DOMAIN.Entities.Forms.ResponseDetailDto"] ?? null).properties ?? null).coaReportingToken;
  const operation = object(object(object(document.paths ?? null)["/api/v1/approval/approve/{modelType}/{modelId}"] ?? null).post ?? null);
  if (Array.isArray(operation.parameters)) operation.parameters = operation.parameters.filter(parameter => object(parameter).name !== "If-Match");
}

function stripClearMaterialDensity(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  for (const kind of ["raw", "packaging"]) delete paths[`/api/v1/material/${kind}/{materialId}/density`];
}

function stripWarehouseVisibility(document: ObjectValue) {
  stripClearMaterialDensity(document);
  const paths = object(document.paths ?? null);
  delete paths["/api/v1/stock-issue/raw"];
  delete paths["/api/v1/stock-issue/packaging"];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  delete schemas["API.Controllers.StockIssueQueueDto"];
  for (const field of ["productCode", "productStage", "materialName", "materialCode"])
    delete object(object(schemas["DOMAIN.Entities.Approvals.ApprovalEntity"] ?? null).properties ?? null)[field];
  delete object(object(schemas["DOMAIN.Entities.AnalyticalTestRequests.AnalyticalTestRequestDto"] ?? null).properties ?? null).coaStatus;
}

function stripAssayReporting(document: ObjectValue) {
  stripWarehouseVisibility(document);
  stripPendingCoaReview(document);
  delete object(document.paths ?? null)["/api/v1/product-specifications/{id}/assay-reporting"];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const name of assayReportingSchemas) delete schemas[name];
  const properties = object(object(schemas["DOMAIN.Entities.Forms.FormResponseDto"] ?? null).properties ?? null);
  delete properties.coaReportedResults;
  delete properties.coaReportingError;
}

/** Superseded vendor-list deletion adds one operation without changing existing document contracts. */
function stripVendorListDelete(document: ObjectValue) {
  stripAssayReporting(document);
  delete object(object(document.paths ?? null)["/api/v1/approved-vendor-list/{id}"] ?? null).delete;
}

/** Versioned division price sheets and optional saved-price provenance are additive. */
const costingSchemas = ["APP.Utils.Paginateable`1[[System.Collections.Generic.IEnumerable`1[[DOMAIN.Entities.Costing.CostingPackingOptionDto, DOMAIN, Version=1.0.0.0, Culture=neutral, PublicKeyToken=null]], System.Private.CoreLib, Version=9.0.0.0, Culture=neutral, PublicKeyToken=7cec85d7bea7798e]]", "APP.Utils.Paginateable`1[[System.Collections.Generic.IEnumerable`1[[DOMAIN.Entities.Costing.CostingPriceListLineDto, DOMAIN, Version=1.0.0.0, Culture=neutral, PublicKeyToken=null]], System.Private.CoreLib, Version=9.0.0.0, Culture=neutral, PublicKeyToken=7cec85d7bea7798e]]", "DOMAIN.Entities.Costing.CostingPackingOptionDto", "DOMAIN.Entities.Costing.CostingPriceListDetailDto", "DOMAIN.Entities.Costing.CostingPriceListLineDto", "DOMAIN.Entities.Costing.CostingPriceListPageDto", "DOMAIN.Entities.Costing.CostingPriceListPrintDto", "DOMAIN.Entities.Costing.CostingPriceListSignatoryDto", "DOMAIN.Entities.Costing.CostingPriceListStatus", "DOMAIN.Entities.Costing.CostingPriceListSummaryDto", "DOMAIN.Entities.Costing.PrepareCostingPriceListRequest", "DOMAIN.Entities.Costing.ReturnCostingPriceListRequest", "DOMAIN.Entities.Costing.SaveCostingPriceListLineRequest", "DOMAIN.Entities.Costing.SubmitCostingPriceListRequest", "DOMAIN.Entities.Costing.UpdateCostingPriceListRequest"] as const;
const costingFields: Record<string, readonly string[]> = {"DOMAIN.Entities.ProductionOrders.AllocateProductionOrderProductDto": ["unitPrice", "priceCurrencyId", "priceListRevisionId"],"DOMAIN.Entities.ProformaInvoices.CreateProformaInvoiceProduct": ["productPackingId"], "DOMAIN.Entities.ProformaInvoices.ProformaInvoiceProductDto": ["productPackingId", "unitPrice", "priceCurrencyId", "priceListRevisionId"]};
function stripVersionedCosting(document: ObjectValue) {
  stripFinishedGoods(document);
  const paths = object(document.paths ?? null);
  for (const path of Object.keys(paths)) if (path.startsWith("/api/v1/costing/price-lists")) delete paths[path];
  const operation = object(object(paths["/api/v1/costing/list-prices"] ?? null).get ?? null);
  if (Array.isArray(operation.parameters)) operation.parameters = operation.parameters.filter((entry) => object(entry).name !== "division");
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const name of costingSchemas) delete schemas[name];
  for (const [name,fields] of Object.entries(costingFields)) for (const field of fields) delete object(object(schemas[name] ?? null).properties ?? null)[field];
}

function stripCountingUnit(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  for (const path of Object.keys(paths)) if (path.includes("/counting-unit")) delete paths[path];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const name of [
    "MaterialCountingUnitPreview",
    "CountingUnitValue",
    "CountingUnitRecord",
    "ChangeMaterialCountingUnit",
    "MaterialCountingUnitResult",
  ]) delete schemas[`DOMAIN.Entities.Materials.${name}`];
}

function stripBinCardPage(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  const schemas = object(object(document.components ?? null).schemas ?? null);
  if (schemas["APP.Utils.BinCardPage"] === undefined) return;

  const oldPage = "APP.Utils.Paginateable`1[[System.Collections.Generic.IEnumerable`1[[DOMAIN.Entities.BinCards.BinCardInformationDto, DOMAIN, Version=1.0.0.0, Culture=neutral, PublicKeyToken=null]], System.Private.CoreLib, Version=9.0.0.0, Culture=neutral, PublicKeyToken=7cec85d7bea7798e]]";
  const operation = object(object(paths["/api/v1/warehouse/bincardinformation/{materialId}/{departmentId}"] ?? null).get ?? null);
  const responses = object(operation.responses ?? null);
  const response = object(responses["200"] ?? null);
  for (const content of Object.values(object(response.content ?? null))) {
    const schema = object(content).schema;
    if (schema !== undefined && object(schema).$ref === "#/components/schemas/APP.Utils.BinCardPage")
      object(content).schema = { $ref: `#/components/schemas/${oldPage}` };
  }
  delete responses["409"];
  delete schemas["APP.Utils.BinCardPage"];
  schemas[oldPage] = {
    type: "object",
    properties: {
      data: { type: "array", items: { $ref: "#/components/schemas/DOMAIN.Entities.BinCards.BinCardInformationDto" }, nullable: true },
      pageIndex: { type: "integer", format: "int32" },
      pageCount: { type: "integer", format: "int32" },
      totalRecordCount: { type: "integer", format: "int32" },
      numberOfPagesToShow: { type: "integer", format: "int32" },
      startPageIndex: { type: "integer", format: "int32" },
      stopPageIndex: { type: "integer", format: "int32" },
    },
    additionalProperties: false,
  };
}

/** Structured STP revisions and specification tests citing them (2026-11-27): only their own paths and DOMAIN.Entities.StpRevisions.* schemas. */
function stripStpRevisions(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  for (const path of Object.keys(paths)) if (path.startsWith("/api/v1/stp-revisions") || path.startsWith("/api/v1/stp-test-links")) delete paths[path];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const name of Object.keys(schemas)) if (name.startsWith("DOMAIN.Entities.StpRevisions.")) delete schemas[name];
}

/** Specification microbial template (2026-11-27): optional microbialFormId / microbialForm on specification requests, DTOs and entities. */
function stripSpecificationMicrobialTemplate(document: ObjectValue) {
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const kind of ["Material", "Product"]) {
    const prefix = `DOMAIN.Entities.${kind}Specifications.`;
    for (const name of [`Create${kind}SpecificationRequest`, `Update${kind}SpecificationRequest`, `${kind}SpecificationDto`, `${kind}Specification`]) {
      const properties = object(object(schemas[prefix + name] ?? null).properties ?? null);
      delete properties.microbialFormId;
      delete properties.microbialForm;
    }
  }
}

/** Microbial testing (2026-11-27): question types 15–20, the specification microbial-limits paths and their owned schemas. */
function stripMicrobialTesting(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  for (const path of ["/api/v1/material-specifications/{id}/microbial-limits", "/api/v1/product-specifications/{id}/microbial-limits"]) delete paths[path];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const name of ["MicrobialLimitDto", "MicrobialLimitFieldDto", "MicrobialLimitKind", "MicrobialLimitRequest", "SaveMicrobialLimitsRequest", "SpecificationMicrobialLimitsDto"])
    delete schemas[`DOMAIN.Entities.Forms.${name}`];
  const questionType = object(schemas["DOMAIN.Entities.Forms.QuestionType"] ?? null);
  if (Array.isArray(questionType.enum)) questionType.enum = questionType.enum.filter((value) => typeof value !== "number" || value < 15);
}

/** COA reported tests (2026-11-27): the product specification coa-reporting path, its four owned schemas, reportOnCoa on template fields and coaHiddenFieldIds on the response detail. */
/** Material sampling id (2026-11-27): the optional id on the material sampling DTO. */
function stripMaterialSamplingId(document: ObjectValue) {
  const schemas = object(object(document.components ?? null).schemas ?? null);
  delete object(object(schemas["DOMAIN.Entities.MaterialSampling.MaterialSamplingDto"] ?? null).properties ?? null).id;
}

/** Material COA reported tests (2026-11-27): the material specification coa-reporting path. */
function stripMaterialCoaReportedTests(document: ObjectValue) {
  delete object(document.paths ?? null)["/api/v1/material-specifications/{id}/coa-reporting/{analysisType}"];
}

function stripCoaReportedTests(document: ObjectValue) {
  stripMaterialSamplingId(document);
  stripMaterialCoaReportedTests(document);
  delete object(document.paths ?? null)["/api/v1/product-specifications/{id}/coa-reporting/{analysisType}"];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const name of ["CoaReportingFieldDto", "CoaReportingOverrideRequest", "SaveCoaReportingRequest", "SpecificationCoaReportingDto"]) delete schemas[`DOMAIN.Entities.Forms.${name}`];
  for (const name of ["FormFieldDto", "Request.CreateFormFieldRequest", "Request.UpdateFormFieldRequest"]) delete object(object(schemas[`DOMAIN.Entities.Forms.${name}`] ?? null).properties ?? null).reportOnCoa;
  delete object(object(schemas["DOMAIN.Entities.Forms.ResponseDetailDto"] ?? null).properties ?? null).coaHiddenFieldIds;
}

function beforeProductionBoardOrder() {
  const document = beforePackingStyleHistory();
  stripCoaReportedTests(document);
  stripStpRevisions(document);
  stripMicrobialTesting(document);
  stripSpecificationMicrobialTemplate(document);
  stripCountingUnit(document);
  stripBinCardPage(document);
  delete object(document.paths ?? null)["/api/v1/production-board-order/{departmentId}"];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const name of ["ProductionBoardOrderDto", "ProductionBoardOperationDto", "SaveProductionBoardOrder"])
    delete schemas["DOMAIN.Entities.Base." + name];
  return document;
}

function beforeMaterialStockTrace() {
  const document = beforeProductionBoardOrder();
  const paths = object(document.paths ?? null);
  for (const path of Object.keys(paths)) if (path.startsWith("/api/v1/material-stock-trace/")) delete paths[path];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const name of Object.keys(schemas)) if (name.startsWith("DOMAIN.Entities.Materials.Batch.MaterialStockTrace")) delete schemas[name];
  return document;
}

function beforePendingCertificateChanges() {
  const document = beforeMaterialStockTrace();
  const paths = object(document.paths ?? null);
  for (const path of Object.keys(paths)) {
    if (path.startsWith("/api/v1/pending-certificates/")) delete paths[path];
  }
  const schemas = object(object(document.components ?? null).schemas ?? null);
  const prefix = "DOMAIN.Entities.Forms.";
  for (const name of ["CertificateReturnKind", "RequestCertificateChange", "SavePendingCertificate"]) delete schemas[prefix + name];
  const detail = object(object(schemas[prefix + "ResponseDetailDto"] ?? null).properties ?? null);
  for (const field of ["coaSubjectKind", "coaVersion", "coaReturnKind", "coaReturnReason", "certificateNotes"]) delete detail[field];
  const notification = object(schemas["DOMAIN.Entities.Notifications.NotificationType"] ?? null);
  if (!Array.isArray(notification.enum)) throw new Error("Notification enum is missing.");
  notification.enum = notification.enum.filter(value => value !== 21);
  return document;
}

/** Earlier contract reviews predate the vendor-list draft workflow. */
function beforeVendorListDrafts() {
  const document = beforePendingCertificateChanges();
  const paths = object(document.paths ?? null);
  const root = "/api/v1/approved-vendor-list/{id}";
  delete paths[`${root}/draft`];
  delete paths[`${root}/submit`];
  const deletion = object(object(paths[root] ?? null).delete ?? null);
  if (Array.isArray(deletion.parameters)) deletion.parameters = deletion.parameters.filter(parameter => object(parameter).name !== "reason");
  const schemas = object(object(document.components ?? null).schemas ?? null);
  const prefix = "DOMAIN.Entities.ApprovedVendorLists.";
  delete schemas[prefix + "SaveApprovedVendorListDraftRequest"];
  delete schemas[prefix + "SubmitApprovedVendorListRequest"];
  object(schemas[prefix + "ApprovedVendorListStatus"] ?? null).enum = [0, 1, 2, 3];
  delete object(object(schemas[prefix + "ApprovedVendorListDto"] ?? null).properties ?? null).draftVersion;
  const fields = object(object(schemas[prefix + "ApprovedVendorListLineDto"] ?? null).properties ?? null);
  for (const field of ["newManufacturer", "newSupplier", "newSupplierAddress", "newSupplierType"]) delete fields[field];
  for (const field of ["manufacturerId", "supplierId"]) delete object(fields[field] ?? null).nullable;
  return document;
}

/** Historical contract reviews exclude only the two optional material-lookup context parameters. */
const materialLookupPaths = ["/api/v1/material/department", "/api/v1/material/{materialId}/uom"] as const;
function stripMaterialLookupContext(document: ObjectValue) {
  stripVersionedCosting(document);
  for (const path of materialLookupPaths) {
    const operation = object(object(object(document.paths ?? null)[path] ?? null).get ?? null);
    if (Array.isArray(operation.parameters)) operation.parameters = operation.parameters.filter((entry) => object(entry).name !== "context");
  }
}
function beforeMaterialLookupContext() {
  const document = beforeVendorListDrafts();
  stripMaterialLookupContext(document);
  return document;
}

/** BOM substitute quantities and the store's material choice (2026-11-14): one path, five owned schemas, eight optional fields. */
const bomSubstituteFields: Record<string, readonly string[]> = {
  "DOMAIN.Entities.BillOfMaterials.BillOfMaterialItemSubstitute": ["baseQuantity", "baseUoMId", "baseUoM", "prescribedQuantity"],
  "DOMAIN.Entities.BillOfMaterials.BillOfMaterialItemSubstituteDto": ["baseQuantity", "baseUoM", "prescribedQuantity"],
  "DOMAIN.Entities.BillOfMaterials.Request.CreateBoMItemsRequest": ["substitutes"],
  "DOMAIN.Entities.Requisitions.RequisitionItemDto": ["substituteFor"],
};
const bomSubstituteSchemas = ["DOMAIN.Entities.BillOfMaterials.Request.CreateBoMSubstituteRequest", "DOMAIN.Entities.Requisitions.ChooseStockRequisitionMaterialRequest",
  "DOMAIN.Entities.Requisitions.StockRequisitionMaterialOptionBatchDto", "DOMAIN.Entities.Requisitions.StockRequisitionMaterialOptionDto",
  "DOMAIN.Entities.Requisitions.StockRequisitionMaterialOptionsDto"];
function stripBomSubstituteQuantities(document: ObjectValue) {
  const schemas = object(object(document.components ?? null).schemas ?? null);
  delete object(document.paths ?? null)["/api/v1/requisition/{requisitionId}/material-options"];
  for (const name of bomSubstituteSchemas) delete schemas[name];
  delete schemas["DOMAIN.Entities.Products.CreateProductPackageSubstituteRequest"];
  for (const [name, fields] of Object.entries(bomSubstituteFields)) {
    const properties = object(object(schemas[name] ?? null).properties ?? null);
    for (const field of fields) delete properties[field];
  }
}
/** Specification revision reason (2026-11-16): required on both edit requests, optional on the DTOs; history rows add reason and effective date. */
const specificationReasonFields: Record<string, readonly string[]> = {
  "DOMAIN.Entities.MaterialSpecifications.UpdateMaterialSpecificationRequest": ["revisionReason"],
  "DOMAIN.Entities.ProductSpecifications.UpdateProductSpecificationRequest": ["revisionReason"],
  "DOMAIN.Entities.MaterialSpecifications.MaterialSpecificationDto": ["revisionReason"],
  "DOMAIN.Entities.ProductSpecifications.ProductSpecificationDto": ["revisionReason"],
  "DOMAIN.Entities.Specifications.SpecificationPrintRevision": ["reason", "effectiveDate"],
};
function stripSpecificationRevisionReason(document: ObjectValue) {
  const schemas = object(object(document.components ?? null).schemas ?? null);
  delete schemas["DOMAIN.Entities.Products.CreateProductPackageSubstituteRequest"];
  for (const [name, fields] of Object.entries(specificationReasonFields)) {
    const schema = object(schemas[name] ?? null);
    for (const field of fields) delete object(schema.properties ?? null)[field];
    if (Array.isArray(schema.required)) schema.required = schema.required.filter((entry) => typeof entry !== "string" || !fields.includes(entry));
  }
}

/** Requisition issued filter (2026-11-17): one optional boolean query parameter on the store's requisition list. */
const requisitionListPath = "/api/v1/requisition/department";
function stripRequisitionIssuedFilter(document: ObjectValue) {
  const operation = object(object(object(document.paths ?? null)[requisitionListPath] ?? null).get ?? null);
  if (Array.isArray(operation.parameters)) operation.parameters = operation.parameters.filter((entry) => object(entry).name !== "issued");
}

/** Packaging issue quantity (2026-11-17): one typed PUT, its request schema, and four optional fields on the requisition line. */
const issuedQuantityPath = "/api/v1/requisition/{requisitionId}/items/{itemId}/issued-quantity";
const issuedQuantityFields = ["issuedQuantity", "issueAdjustmentReason", "issueAdjustedBy", "issueAdjustedAt"] as const;
function stripPackagingIssueQuantity(document: ObjectValue) {
  const schemas = object(object(document.components ?? null).schemas ?? null);
  delete object(document.paths ?? null)[issuedQuantityPath];
  delete schemas["DOMAIN.Entities.Requisitions.AdjustIssuedQuantityRequest"];
  const properties = object(object(schemas["DOMAIN.Entities.Requisitions.RequisitionItemDto"] ?? null).properties ?? null);
  for (const field of issuedQuantityFields) delete properties[field];
}

/** IT approval transfer (2026-11-17): one typed read listing everyone named on an approval document. */
const usersOnRecordPath = "/api/v1/approval/users-on-record";
function stripApprovalUsersOnRecord(document: ObjectValue) {
  delete object(document.paths ?? null)[usersOnRecordPath];
}

/** Material retest on the material test (2026-11-18): an AR number on the sample, read-only retest fields and three statuses. */
const retestDetailFields = ["arNumber", "materialSamplingId", "batchStatus", "materialName", "materialCode"] as const;
function stripMaterialRetestAtr(document: ObjectValue) {
  const schemas = object(object(document.components ?? null).schemas ?? null);
  const sample = object(schemas["DOMAIN.Entities.Materials.Batch.RecordMaterialRetestSample"] ?? null);
  delete object(sample.properties ?? null).arNumber;
  if (Array.isArray(sample.required)) sample.required = sample.required.filter((name) => name !== "arNumber");
  const detail = object(object(schemas["APP.Services.Materials.MaterialRetestDetailDto"] ?? null).properties ?? null);
  for (const field of retestDetailFields) delete detail[field];
  object(schemas["DOMAIN.Entities.Materials.Batch.MaterialRetestStatus"] ?? null).enum = [0, 1, 2, 3, 4, 5, 6];
}

/** Template repair (2026-11-18): four new forms-domain operations and owned schemas only. */
function stripTemplateRepairs(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  for (const path of Object.keys(paths)) if (path.startsWith("/api/v1/template-repairs/") || path.startsWith("/api/v1/test-field-reassignments/")) delete paths[path];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const name of Object.keys(schemas)) if (name.startsWith("APP.Services.Forms.") && /TemplateRepair|TestFieldReassignment|ReassignTestFields/.test(name)) delete schemas[name];
  delete schemas["DOMAIN.Entities.Products.CreateProductPackageSubstituteRequest"];
  for (const [name, fields] of Object.entries({ "DOMAIN.Entities.AnalyticalTestRequests.AnalyticalTestRequestDto": ["testedAt", "testedBy"], "DOMAIN.Entities.Forms.ResponseDetailDto": ["approvedBy", "approvedAt"], "DOMAIN.Entities.Products.CreateProductPackageRequest": ["substitutes"], "DOMAIN.Entities.Products.ProductPackageSubstituteDto": ["prescribedQuantity"] })) {
    const properties = object(object(schemas[name] ?? null).properties ?? null);
    for (const field of fields) delete properties[field];
  }
}

/** Upcoming batch issues (2026-11-18): two typed reads, their schemas, and the started batch a swap may name. */
const upcomingPaths = ["/api/v1/upcoming-batch-issues", "/api/v1/upcoming-batch-issues/{productionScheduleProductId}/alternative-batches"] as const;
const upcomingSchemas = ["UpcomingBatchIssue", "UpcomingBatchIssuePage", "UpcomingBatchMaterial"].map((name) => `DOMAIN.Entities.Products.Production.${name}`);
function stripUpcomingBatchIssues(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  for (const path of upcomingPaths) delete paths[path];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const name of upcomingSchemas) delete schemas[name];
  delete object(object(schemas["DOMAIN.Entities.Warehouses.CreateSwapRequest"] ?? null).properties ?? null).productionScheduleProductId;
}

const sharedDensityFields = {
  "DOMAIN.Entities.Materials.Material": ["densityGramsPerMilliliter"],
  "DOMAIN.Entities.Materials.MaterialDto": ["densityGramsPerMilliliter"],
  "DOMAIN.Entities.Materials.MaterialWithWarehouseStockDto": ["densityGramsPerMilliliter"],
  "DOMAIN.Entities.Materials.Batch.MaterialBatchReservedQuantity": ["densityGramsPerMilliliter"],
  "DOMAIN.Entities.Materials.Batch.BatchToSupply": ["sourceQuantityToTake"],
  "DOMAIN.Entities.Materials.HoldingMaterialTransferBatchDto": ["destinationQuantity", "destinationUoM", "receivedAt"],
};
function stripSharedDensity(document: ObjectValue) {
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const [name, fields] of Object.entries(sharedDensityFields))
    for (const field of fields) delete object(object(schemas[name] ?? null).properties ?? null)[field];
}

/** Pre-COA correction return imports only three variant paths and their three owned DTOs. */
function stripTestCorrections(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  for (const path of Object.keys(paths)) if (path.startsWith("/api/v1/test-corrections/")) delete paths[path];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const name of ["TestCorrectionStateDto", "TestCorrectionHistoryItemDto", "ReturnTestForCorrectionRequest"])
    delete schemas[`APP.Services.Forms.${name}`];
}

/** Unstart reservation release adds only material-scoped repair endpoints and DTOs. */
function stripUnstartReservations(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  for (const path of Object.keys(paths)) if (path.startsWith("/api/v1/unstart-reservations/")) delete paths[path];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const name of Object.keys(schemas)) if (name.startsWith("DOMAIN.Entities.Products.Production.") && /\.(UnstartReservationPreviewDto|UnstartReservationRowDto|ReleaseUnstartReservationsRequest|ReleaseUnstartReservationsResultDto)$/.test(name)) delete schemas[name];
}

/** Unstart leftovers: two variant paths and their repair-only DTOs. */
function stripUnstartLeftovers(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  for (const path of Object.keys(paths)) if (path.startsWith("/api/v1/unstart-leftovers/")) delete paths[path];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const name of Object.keys(schemas)) if (name.startsWith("DOMAIN.Entities.Requisitions.") && /UnstartLeftover/.test(name)) delete schemas[name];
}

/** Cross-store units and substitutes (2026-11-19): across-warehouses uomId/uoM, forecast substitute fields, the start body. */
function stripStockUnitsSubstitutes(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  const stock = object(object(paths["/api/v1/material/{materialId}/stock/across-warehouses"] ?? null).get ?? null);
  if (Array.isArray(stock.parameters)) stock.parameters = stock.parameters.filter((item) => object(item).name !== "uomId");
  delete object(object(paths["/api/v1/production-schedule/activity/start/{productionScheduleProductId}"] ?? null).post ?? null).requestBody;
  const schemas = object(object(document.components ?? null).schemas ?? null);
  delete object(object(schemas["DOMAIN.Entities.Warehouses.WarehouseStockDto"] ?? null).properties ?? null).uoM;
  const forecast = object(object(schemas["DOMAIN.Entities.ProductionSchedules.ForecastMaterialDto"] ?? null).properties ?? null);
  delete forecast.isSubstitute; delete forecast.substituteFor;
  delete schemas["DOMAIN.Entities.ProductionSchedules.StartProductionRequest"];
  delete schemas["DOMAIN.Entities.ProductionSchedules.StartProductionMaterialChoice"];
}

/** Issued register (2026-11-20): issued-bmrs filters, the register operation and its two schemas. */
function stripIssuedRegister(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  const list = object(object(paths["/api/v1/issued-bmrs"] ?? null).get ?? null);
  if (Array.isArray(list.parameters)) list.parameters = list.parameters.filter((item) => !["departmentId", "productId", "issuedFrom", "issuedTo"].includes(String(object(item).name)));
  delete paths["/api/v1/issued-bmrs/register"];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  delete schemas["DOMAIN.Entities.Products.Production.IssuedBmrRegister"];
  delete schemas["DOMAIN.Entities.Products.Production.IssuedBmrProductTotal"];
}

/** Substitute reasons (2026-11-20): substituteUnavailableReason on the batch material DTOs and ForecastMaterialDto. */
function stripSubstituteReasons(document: ObjectValue) {
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const dto of ["ProductionScheduleProcurementDto", "ProductionScheduleProcurementPackageDto", "ForecastMaterialDto"])
    delete object(object(schemas[`DOMAIN.Entities.ProductionSchedules.${dto}`] ?? null).properties ?? null).substituteUnavailableReason;
}

/** Approved vendor list (2026-11-19): its nine operations, its owned schemas and the DocumentReviewStatus enum. */
function stripApprovedVendorList(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  for (const path of Object.keys(paths)) if (path.startsWith("/api/v1/approved-vendor-list")) delete paths[path];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const name of Object.keys(schemas)) if (name.startsWith("DOMAIN.Entities.ApprovedVendorLists.")) delete schemas[name];
  delete schemas["DOMAIN.Entities.Reviews.DocumentReviewStatus"];
}

/** Transfer rejection reasons (2026-11-19): the reject body and its DTO, supplier/rejection fields and department-stock uomId. */
function stripTransferRejection(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  delete object(object(paths["/api/v1/production-schedule/stock-transfer/reject/{stockTransferId}"] ?? null).put ?? null).requestBody;
  const stock = object(object(paths["/api/v1/material/{materialId}/department-stock/{quantity}"] ?? null).get ?? null);
  if (Array.isArray(stock.parameters)) stock.parameters = stock.parameters.filter((item) => object(item).name !== "uomId");
  const schemas = object(object(document.components ?? null).schemas ?? null);
  delete schemas["DOMAIN.Entities.ProductionSchedules.StockTransfers.Request.RejectStockTransferRequest"];
  const dto = object(object(schemas["DOMAIN.Entities.ProductionSchedules.StockTransfers.DepartmentStockTransferDto"] ?? null).properties ?? null);
  for (const key of ["supplierQuantity", "supplierUoM", "rejectionReason", "rejectedAt", "rejectedBy"]) delete dto[key];
}

/** Operation departments (2026-11-18): link/unlink paths and four optional department fields. */
function stripOperationDepartments(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  delete paths["/api/v1/collection/operations/{operationId}/department/{departmentId}"];
  delete paths["/api/v1/collection/operations/{operationId}/department"];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  const item = object(object(schemas["SHARED.CollectionItemDto"] ?? null).properties ?? null);
  delete item.linkedDepartmentId; delete item.linkedDepartmentName;
  const operation = object(object(schemas["DOMAIN.Entities.Base.OperationDto"] ?? null).properties ?? null);
  delete operation.departmentId; delete operation.departmentName;
}

/** The current contract without the latest additions, which the earlier reviews below compare against. */
function reviewedHead() {
  const document = beforeMaterialLookupContext();
  stripStpRevisions(document);
  stripCountingUnit(document);
  stripBinCardPage(document);
  stripIssuedRegister(document);
  stripSubstituteReasons(document);
  stripApprovedVendorList(document);
  stripStockUnitsSubstitutes(document);
  stripTransferRejection(document);
  stripProductionFollowups(document);
  stripOperationDepartments(document);
  stripTestCorrections(document);
  stripSharedDensity(document);
  stripUnstartReservations(document);
  stripUnstartLeftovers(document);
  stripUpcomingBatchIssues(document);
  stripTemplateRepairs(document);
  stripMaterialRetestAtr(document);
  stripApprovalUsersOnRecord(document);
  stripPackagingIssueQuantity(document);
  stripRequisitionIssuedFilter(document);
  stripSpecificationRevisionReason(document);
  stripBomSubstituteQuantities(document);
  return document;
}

/** White Placebo preparation (2026-11-06): its owned schemas and the optional material/requisition markers. */
function stripWhitePlacebo(schemas: ObjectValue) {
  for (const name of Object.keys(schemas)) if (name.startsWith("DOMAIN.Entities.Materials.WhitePlacebo.")) delete schemas[name];
  for (const name of ["Material", "MaterialDto", "MaterialWithWarehouseStockDto"])
    delete object(object(schemas[`DOMAIN.Entities.Materials.${name}`] ?? null).properties ?? null).isWhitePlacebo;
  delete object(object(schemas["DOMAIN.Entities.Requisitions.RequisitionDto"] ?? null).properties ?? null).whitePlaceboPreparationId;
}

const stockLocationFields: Record<string, readonly string[]> = {
  "DOMAIN.Entities.Materials.Batch.BatchToSupply": ["warehouseLocationShelf"],
  "DOMAIN.Entities.Warehouses.SwapShelfMaterialBatchDto": ["warehouseLocationShelf"],
  "DOMAIN.Entities.Requisitions.AlternativeBatchDto": ["warehouseLocationShelf"],
  "DOMAIN.Entities.Reports.Warehouse.ReservedMaterialReportDto": ["rackName", "shelfName"],
  "DOMAIN.Entities.Materials.WhitePlacebo.WhitePlaceboStockDto": ["rack"],
  "DOMAIN.Entities.Materials.WhitePlacebo.WhitePlaceboInputDto": ["warehouseLocationShelf"],
};
function stripStockLocations(schemas: ObjectValue) {
  delete schemas["DOMAIN.Entities.Products.CreateProductPackageSubstituteRequest"];
  for (const [name, fields] of Object.entries(stockLocationFields)) {
    if (schemas[name] === undefined) continue;
    const properties = object(object(schemas[name] ?? null).properties ?? null);
    for (const field of fields) delete properties[field];
  }
}

function stripBomDensityConversion(schemas: ObjectValue) {
  for (const name of ["BillOfMaterialItemDto", "Request.CreateBoMItemsRequest"])
    delete object(object(schemas[`DOMAIN.Entities.BillOfMaterials.${name}`] ?? null).properties ?? null).useDensityConversion;
}

function stripMigrationBatchDetails(document: ObjectValue) {
  const schemas = object(object(document.components ?? null).schemas ?? null);
  delete object(document.paths ?? null)["/api/v1/material/batch/{batchId}/migration-details"];
  delete schemas["DOMAIN.Entities.Materials.Batch.UpdateMigrationBatchDetails"];
  delete object(object(schemas["DOMAIN.Entities.Materials.Batch.MaterialBatchDto"] ?? null).properties ?? null).migrationGrnNumber;
  delete object(object(schemas["DOMAIN.Entities.Materials.Batch.MaterialStockReportRow"] ?? null).properties ?? null).grnNumber;
}

const worksheetFields = ["worksheetResponseId", "worksheetFormId"] as const;
const worksheetSchema = "DOMAIN.Entities.MaterialARD.MaterialBatchArd";

function stripWorksheetFields(schemas: ObjectValue) {
  const properties = object(object(schemas[worksheetSchema] ?? null).properties ?? null);
  for (const field of worksheetFields) delete properties[field];
}

const specificationPrintOperations = {
  "raw-material": "GetRawMaterialSpecificationPrintHistory",
  "packaging-material": "GetPackagingMaterialSpecificationPrintHistory",
  product: "GetProductSpecificationPrintHistory",
} as const;

function stripFormulaRepairResponseId(document: ObjectValue) {
  const schemas = object(object(document.components ?? null).schemas ?? null);
  const schema = object(schemas["APP.Services.Formulas.FormulaRepairTestDto"] ?? null);
  delete object(object(schema.properties ?? null).responseId ?? null).nullable;
}

test("unsaved formula repair allows a null response ID and preserves the reviewed predecessor", () => {
  const current = reviewedHead();
  const schemas = object(object(current.components ?? null).schemas ?? null);
  const properties = object(object(schemas["APP.Services.Formulas.FormulaRepairTestDto"] ?? null).properties ?? null);
  assert.deepEqual(properties.responseId, { type: "string", format: "uuid", nullable: true });
  checkCompatibility(hostConfig, policy, contractDigest(current));
  stripFormulaRepairResponseId(current);
  assert.equal(contractDigest(current), "b25205abc57a22c778b7d1d54adde27e529a30a149a9d2c2c287a53e6af7d755");
});

test("material stock trace adds only kind-specific full snapshot view and print operations", () => {
  const current = beforeProductionBoardOrder();
  const paths = object(current.paths ?? null);
  for (const kind of ["raw", "packaging"]) for (const suffix of ["", "/print"]) {
    const operation = object(paths[`/api/v1/material-stock-trace/${kind}/{materialId}${suffix}`] ?? null);
    assert.deepEqual(Object.keys(operation), ["get"]);
    assert.ok(object(operation.get ?? null).operationId);
  }
  const digest = contractDigest(current);
  assert.equal(digest, "ed5a4dba5d3d9e8ff51a650289ef4ec833d8b457a9f859be7fd205af072faa93");
  checkCompatibility(hostConfig, policy, digest);
  assert.equal(contractDigest(beforeMaterialStockTrace()), "f98896c0e66ab885fdcaf8049301dad3bb0476ed46f26e85566e97474ba0b643");
});

function stripSpecificationPrint(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  for (const category of Object.keys(specificationPrintOperations)) delete paths[`/api/v1/specification-print/${category}/{id}`];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  delete schemas["DOMAIN.Entities.Specifications.SpecificationPrintHistory"];
  delete schemas["DOMAIN.Entities.Specifications.SpecificationPrintRevision"];
}

test("specification printing adds three typed reads and preserves the prior release contract", () => {
  const current = reviewedHead();
  const paths = object(current.paths ?? null);
  for (const [category, operationId] of Object.entries(specificationPrintOperations)) {
    const path = object(paths[`/api/v1/specification-print/${category}/{id}`] ?? null);
    assert.deepEqual(Object.keys(path), ["get"]);
    assert.equal(object(path.get ?? null).operationId, operationId);
  }
  checkCompatibility(hostConfig, policy, contractDigest(current));
  stripFormulaRepairResponseId(current);
  stripSpecificationPrint(current);
  assert.equal(contractDigest(current), "607760d98226801bff574edf1f8009307a230d2237f85a9126c8043e3af5511f");
});

function stripProductBatchStem(schemas: ObjectValue) {
  for (const dto of ["Product", "ProductDto", "ProductListDto", "CreateProductRequest", "UpdateProductRequest"])
    delete object(object(schemas[`DOMAIN.Entities.Products.${dto}`] ?? null).properties ?? null).batchStem;
}

function stripMigrationMaterialLinks(document: ObjectValue) {
  delete object(document.paths ?? null)["/api/v1/stock-migrations/{id}/material-links/{kind}"];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  for (const name of ["StockMigrationMaterialLinkDto", "CreateStockMigrationMaterialLinksRequest", "StockMigrationMaterialLinksResult"])
    delete schemas[`DOMAIN.Entities.Materials.StockMigrations.${name}`];
}

test("material worksheet details add only two optional response identifiers", () => {
  const current = reviewedHead();
  stripFormulaRepairResponseId(current);
  stripSpecificationPrint(current);
  const schemas = object(object(current.components ?? null).schemas ?? null);
  const schema = object(schemas[worksheetSchema] ?? null);
  const properties = object(schema.properties ?? null);
  for (const field of worksheetFields) {
    assert.deepEqual(properties[field], { type: "string", format: "uuid", nullable: true });
    assert.ok(!Array.isArray(schema.required) || !schema.required.includes(field));
  }
  const digest = contractDigest(current);
  assert.equal(digest, "607760d98226801bff574edf1f8009307a230d2237f85a9126c8043e3af5511f");
  checkCompatibility(hostConfig, policy, digest);
  stripWorksheetFields(schemas);
  assert.equal(contractDigest(current), "7fbbda4c84600f4344f97f286f092d2635854986928fac39f61bf9376e75a2cc");
  checkCompatibility(hostConfig, policy, contractDigest(current));
});

test("draft material linking adds only typed preview/create operations and preserves the approved predecessor", () => {
  const current = reviewedHead();
  stripFormulaRepairResponseId(current);
  stripSpecificationPrint(current);
  stripWorksheetFields(object(object(current.components ?? null).schemas ?? null));
  stripProductBatchStem(object(object(current.components ?? null).schemas ?? null));
  stripMigrationBatchDetails(current);
  stripBomDensityConversion(object(object(current.components ?? null).schemas ?? null));
  const digest = contractDigest(current);
  assert.equal(digest, "bca17eb640a0223896ecc0fe8cee0e29d33ebd2d76221c369bda34b54e6a9b58");
  const path = object(object(current.paths ?? null)["/api/v1/stock-migrations/{id}/material-links/{kind}"] ?? null);
  assert.deepEqual(Object.keys(path).sort(), ["get", "post"]);
  assert.equal(object(path.get ?? null).operationId, "PreviewStockMigrationMaterialLinks");
  assert.equal(object(path.post ?? null).operationId, "CreateStockMigrationMaterialLinks");
  checkCompatibility(hostConfig, policy, digest);
  stripMigrationMaterialLinks(current);
  assert.equal(contractDigest(current), "4cd376b6624dfe633457cb79f7bf8592cd283590d7a6bc855ccb7afa196bd64c");
});

test("stock picking adds only seven optional read fields and preserves the approved contract", () => {
  const current = reviewedHead();
  stripFormulaRepairResponseId(current);
  stripSpecificationPrint(current);
  stripWorksheetFields(object(object(current.components ?? null).schemas ?? null));
  stripProductBatchStem(object(object(current.components ?? null).schemas ?? null));
  stripMigrationBatchDetails(current);
  stripMigrationMaterialLinks(current);
  const schemas = object(object(current.components ?? null).schemas ?? null);
  stripBomDensityConversion(schemas);
  const digest = contractDigest(current);
  assert.equal(digest, "4cd376b6624dfe633457cb79f7bf8592cd283590d7a6bc855ccb7afa196bd64c");
  delete schemas["DOMAIN.Entities.Products.CreateProductPackageSubstituteRequest"];
  for (const [name, fields] of Object.entries(stockLocationFields)) {
    const schema = object(schemas[name] ?? null);
    const properties = object(schema.properties ?? null);
    for (const field of fields) {
      assert.ok(!Array.isArray(schema.required) || !schema.required.includes(field));
      assert.deepEqual(properties[field], field === "warehouseLocationShelf"
        ? { $ref: "#/components/schemas/DOMAIN.Entities.Warehouses.MaterialWarehouseLocationShelfDto" }
        : { type: "string", nullable: true });
    }
  }
  stripStockLocations(schemas);
  assert.equal(contractDigest(current), "5211b900a46aff5d1ece7c3e4f73c8ef9ae3127969ffb0945bfca034d3aefe35");
  checkCompatibility(hostConfig, policy, digest);
  checkCompatibility(hostConfig, policy, contractDigest(current));
});

test("the preserved customer export matches the reported digest and retains both exact approved contracts", () => {
  assert.equal(contractDigest(customer), customerFingerprint);
  assert.equal(contractDigest(reviewedImport()), approvedFingerprint);
  assert.ok(policy.backendContracts.includes(approvedFingerprint));
  assert.ok(policy.backendContracts.includes(customerFingerprint));
});

test("BOM density conversion is an optional additive marker on the request and saved item", () => {
  const current = reviewedHead();
  stripFormulaRepairResponseId(current);
  stripSpecificationPrint(current);
  stripWorksheetFields(object(object(current.components ?? null).schemas ?? null));
  stripProductBatchStem(object(object(current.components ?? null).schemas ?? null));
  stripMigrationBatchDetails(current);
  const digest = contractDigest(current);
  assert.equal(digest, "4eabf615f3d9c244ca4086698d4a4845a96c64edeb1e69bf649863f76494f726");
  assert.ok(policy.backendContracts.includes(digest));
  const schemas = object(object(current.components ?? null).schemas ?? null);
  for (const name of ["DOMAIN.Entities.BillOfMaterials.Request.CreateBoMItemsRequest", "DOMAIN.Entities.BillOfMaterials.BillOfMaterialItemDto"]) {
    const schema = object(schemas[name] ?? null);
    const property = object(object(schema.properties ?? null).useDensityConversion ?? null);
    assert.equal(property.type, "boolean");
    assert.equal(Array.isArray(schema.required) && schema.required.includes("useDensityConversion"), false);
  }
});

test("all 1,358 operations and schemas match after only 2,716 audit-header schema additions", () => {
  const review = auditHeaderReview(customer);
  assert.equal(review.paths, 1056); assert.equal(review.operations, 1358); assert.equal(review.headers, 2716);
  assert.equal(Object.keys(object(object(customer.components ?? null).schemas ?? null)).length, 1531);
  assert.equal(contractDigest(review.normalized), approvedFingerprint);
});

test("historical reporting adds optional read parameters without changing existing contracts or security", () => {
  const current = reviewedHead();
  stripFormulaRepairResponseId(current);
  stripSpecificationPrint(current);
  const before = reviewedImport();
  const paths = object(current.paths ?? null);
  for (const [path, item] of Object.entries(object(before.paths ?? null))) {
    for (const [verb, oldValue] of Object.entries(object(item))) {
      const original = object(oldValue);
      const operation = object(object(paths[path] ?? null)[verb] ?? null);
      const parameters = operation.parameters;
      if (Array.isArray(parameters)) operation.parameters = parameters.filter((entry) => {
        const parameter = object(entry);
        return !(parameter.in === "query" && (parameter.name === "asOfDate" || ((path === "/api/v1/material/department" || path === "/api/v1/material/{materialId}/uom") && parameter.name === "productId") || (path === "/api/v1/attendance-records/general-summary" && parameter.name === "departmentId") || (path === "/api/v1/report/warehouse/materials-stock-batch-detail" && parameter.name === "materialId")
          || ((path === "/api/v1/material/batches/expired" || path === "/api/v1/material/batches/about-to-expire") && parameter.name === "searchQuery")
          // User directory filters (2026-11-01): optional role and department filters on the user list; additive only.
          || (path === "/api/v1/user" && (parameter.name === "roleId" || parameter.name === "departmentId"))
          // Formula repair (2026-11-05): optional response whose pinned formula configuration the form is read with; additive only.
          || (path === "/api/v1/form/{formId}" && parameter.name === "responseId")
          // Product permissions (2026-11-05): optional context (qa) on product writes picks the QA keys; additive only.
          || ((path.startsWith("/api/v1/product") || path.startsWith("/api/v1/bom")) && parameter.name === "context")));
      });
      const responses = object(operation.responses ?? null);
      if (!("409" in object(original.responses ?? null))) delete responses["409"];
      // Costing (2026-10-31): customer pricing-agreement operations declare their response types and error statuses, and the
      // 204 the server always sent for PUT/DELETE in place of an undeclared 200; requests are unchanged.
      if (path.startsWith("/api/v1/customers/{id}/pricing-agreements")) {
        const before = object(original.responses ?? null);
        if ("204" in responses && !("204" in before) && "200" in before) { delete responses["204"]; responses["200"] = before["200"] ?? null; }
        for (const code of Object.keys(responses)) if (!(code in object(original.responses ?? null))) delete responses[code];
        for (const value of Object.values(responses)) delete object(value).content;
      }
      assert.deepEqual(operation, original, `${verb.toUpperCase()} ${path}`);
    }
  }
  assert.deepEqual(Object.keys(paths).filter((path) => !(path in object(before.paths ?? null))).sort(), [
    // System alert recipients (2026-10-31): replaces an alert's roles and users only; additive only.
    "/api/v1/alert/{alertId}/recipients",
    // Admin user password reset (2026-10-31): one account sets another user's password; additive only.
    "/api/v1/auth/admin/user-password",
    "/api/v1/product/{productId}/packing/approved-product", "/api/v1/production-schedule/activity/{activityId}/step/{stepId}/records", "/api/v1/report/production-readiness", "/api/v1/report/history/capabilities", "/api/v1/report/history/vendors",
    // Opening-stock migration (2026-10-30): staged upload, row checks and approval; additive only.
    "/api/v1/stock-migrations", "/api/v1/stock-migrations/{id}", "/api/v1/stock-migrations/{id}/lines", "/api/v1/stock-migrations/{id}/lines/{lineId}",
    "/api/v1/stock-migrations/{id}/units", "/api/v1/stock-migrations/{id}/recheck", "/api/v1/stock-migrations/{id}/comparison", "/api/v1/stock-migrations/{id}/approve",
    // Finance costing (2026-10-31): list prices with their currency and agreements across customers; additive only.
    "/api/v1/costing/list-prices", "/api/v1/costing/list-prices/{productId}/history", "/api/v1/costing/list-prices/{productId}", "/api/v1/costing/pricing-agreements", "/api/v1/costing/pricing-agreements/{id}",
    // An explicit nullable assignment supplements the unchanged legacy URL.
    "/api/v1/user/switch-department",
    // Procedure repair (2026-11-01): re-applies a product's current procedure to one running batch's upcoming steps; additive only.
    "/api/v1/production-schedule/activity/{productionActivityId}/repair-procedure",
    // Stock requisition voucher (2026-11-01): reads the requisition of an issue for its warehouse check; additive only.
    "/api/v1/requisition/issue/{issueId}",
    // QA issued BMR report (2026-11-02): read-only issue-date query; additive only.
    "/api/v1/report/bmr-issued",
    // Material repairs (2026-11-02): read-only previews and explicit apply, one material kind at a time.
    "/api/v1/production-schedule/activity/{activityId}/repair-bom/preview", "/api/v1/production-schedule/activity/{activityId}/repair-bom",
    "/api/v1/production-schedule/activity/{activityId}/repair-packaging/preview", "/api/v1/production-schedule/activity/{activityId}/repair-packaging",
    // Migration validity correction and additive stock top-up drafts (2026-11-03).
    "/api/v1/material/batch/{batchId}/migration-details",
    "/api/v1/material/batch/{batchId}/migration-retest-date",
    "/api/v1/material/batches/stock-report",
    "/api/v1/stock-migrations/top-ups/upload", "/api/v1/stock-migrations/top-ups",
    "/api/v1/production-schedule/{batchId}/issued-material-repair/{kind}",
    "/api/v1/production-schedule/activity/{activityId}/unstart",
    "/api/v1/production-schedule/{scheduleId}/product/{productId}/repair/{kind}",
    "/api/v1/issued-bmrs", "/api/v1/issued-bmrs/{id}/history", "/api/v1/issued-bmrs/{id}/batch-number",
    "/api/v1/issued-bmrs/{id}/revisions", "/api/v1/issued-bmrs/{id}/revisions/{revisionId}/review",
    // Formula repair (2026-11-05): separately permissioned legacy formula repair and server recalculation; additive only.
    "/api/v1/formula-repairs/questions/{questionId}", "/api/v1/formula-repairs/questions/{questionId}/preview",
    "/api/v1/formula-repairs/questions/{questionId}/apply", "/api/v1/formula-repairs/questions/{questionId}/history",
    "/api/v1/formula-repairs/tests/{atrId}/fields/{formFieldId}/evaluate",
    // Reservation repair: additive, independently permissioned batch preview/apply.
    "/api/v1/production-schedule/{batchId}/reservation-repair",
    // Production material forecast (2026-11-05): read-only, separately permissioned warehouse report; additive only.
    "/api/v1/report/production-material-forecast",
    // White Placebo preparation (2026-11-06): one key per task, additive only.
    "/api/v1/stock-migrations/{id}/material-links/{kind}",
    "/api/v1/white-placebo/workspace", "/api/v1/white-placebo/recipe", "/api/v1/white-placebo",
    "/api/v1/white-placebo/{id}", "/api/v1/white-placebo/{id}/issue", "/api/v1/white-placebo/{id}/output"].sort());
  const schemas = object(object(current.components ?? null).schemas ?? null);
  delete schemas["DOMAIN.Entities.Materials.Batch.UpdateMigrationBatchDetails"];
  stripWorksheetFields(schemas);
  stripProductBatchStem(schemas);
  delete object(object(schemas["DOMAIN.Entities.Materials.Batch.MaterialBatchDto"] ?? null).properties ?? null).migrationGrnNumber;
  stripMigrationMaterialLinks(current);
  for (const name of Object.keys(schemas)) if (name.startsWith("DOMAIN.Entities.Reports.ProductionMaterialForecast")) delete schemas[name];
  for (const name of Object.keys(schemas)) if (name.startsWith("DOMAIN.Entities.Products.Production.ReservationRepair")) delete schemas[name];
  stripStockLocations(schemas);
  stripWhitePlacebo(schemas);
  for (const name of ["ScheduleRepairKind", "ScheduleRepairPreview", "ScheduleRepairBatchPreview", "ApplyScheduleRepair", "ScheduleRepairResult"])
    delete schemas[`DOMAIN.Entities.Products.Production.${name}`];
  for (const name of Object.keys(schemas)) if (name.startsWith("DOMAIN.Entities.Materials.Batch.MaterialStockReport")) delete schemas[name];
  for (const name of Object.keys(schemas)) if (name.startsWith("DOMAIN.Entities.Products.Production.ProductionUnstart") || name.startsWith("DOMAIN.Entities.Products.Production.IssuedMaterialRepair") || name === "DOMAIN.Entities.Products.Production.ApplyIssuedMaterialRepairRequest") delete schemas[name];
  delete object(object(schemas["DOMAIN.Entities.Requisitions.RequisitionItemDto"] ?? null).properties ?? null).approvedQuantity;
  for (const name of ["IssuedBmrPage", "IssuedBmrRow", "IssuedBmrHistory", "IssuedBmrChangeDto", "IssuedBmrRevisionDto",
    "IssuedBmrRevisionStatus", "CorrectIssuedBmrNumber", "RequestIssuedBmrRevision", "ReviewIssuedBmrRevision"])
    delete schemas[`DOMAIN.Entities.Products.Production.${name}`];
  delete schemas["DOMAIN.Entities.Materials.Batch.UpdateMigrationRetestDate"];
  for (const name of ["MaterialBatchDto", "MaterialBatchListDto", "MaterialBatchReducedDto", "DistributedMaterialBatchDto"]) {
    const properties = object(object(schemas[`DOMAIN.Entities.Materials.Batch.${name}`] ?? null).properties ?? null);
    delete properties.effectiveExpiryDate;
    if (name === "MaterialBatchDto") { delete properties.isOpeningBalanceBatch; delete properties.stockDepartments; }
  }
  delete object(object(schemas["DOMAIN.Entities.Reports.Warehouse.ReservedMaterialReportDto"] ?? null).properties ?? null).effectiveExpiryDate;

  for (const name of ["IssuedBmrReportDto", "IssuedBmrReportRowDto"])
    delete schemas[`DOMAIN.Entities.Reports.${name}`];
  delete schemas["DOMAIN.Entities.Reports.ReportHistoryCapabilitiesDto"];
  for (const name of ["ProductionStepAnalysisDto", "ProductionStepExtraMaterialDto", "ProductionStepRecordsDto"])
    delete schemas[`DOMAIN.Entities.Products.Production.${name}`];
  for (const name of ["DefinitionReadiness", "PlannedProductReadinessDto", "ProductConfigurationDto", "ProductReadiness",
    "ProductionReadinessGroupDto", "ProductionReadinessReportDto", "ProductionReadinessRowDto", "ProductionReadinessTotalsDto", "ReadinessMarketDto"])
    delete schemas[`DOMAIN.Entities.Reports.${name}`];
  for (const name of Object.keys(schemas)) if (name.includes("DOMAIN.Entities.Materials.StockMigrations.")) delete schemas[name];
  delete schemas["DOMAIN.Entities.Auth.AdminResetUserPasswordRequest"];
  for (const name of Object.keys(schemas)) if (/FormulaRepair|RepairedFormula/.test(name)) delete schemas[name];
  for (const [name, properties] of Object.entries({ FormFieldDto: ["formulaConfigurationHash"], FormResponseDto: ["formulaRepairPending", "formulaRepairEvaluated"],
    ResponseDetailDto: ["effectiveForm"], "Request.SaveResponseDraftRequest": ["formulaConfigurationHash"] }))
    for (const property of properties) delete object(object(schemas[`DOMAIN.Entities.Forms.${name}`] ?? null).properties ?? null)[property];
  delete schemas["DOMAIN.Entities.Users.Request.SwitchDepartmentRequest"];
  delete schemas["DOMAIN.Entities.Alerts.UpdateAlertRecipientsRequest"];
  // Procedure repair and voucher signatures (2026-11-01): new response schemas; the requisition gains one optional property below.
  delete schemas["DOMAIN.Entities.Products.Production.ProductionProcedureRepairResult"];
  delete schemas["DOMAIN.Entities.Requisitions.VoucherSignatoryDto"];
  delete schemas["DOMAIN.Entities.Requisitions.StockIssueSignatoriesDto"];
  for (const name of ["ProductionMaterialRepairPreview", "ProductionMaterialRepairLine", "ProductionMaterialRepairResult", "ApplyProductionMaterialRepair"])
    delete schemas[`DOMAIN.Entities.Products.Production.${name}`];
  // Repaired stock requisitions bind approvals to a content revision; all three fields are additive and optional on transport.
  for (const name of ["Approvals.ApprovalEntity", "Approvals.ApprovalRequestBody", "Requisitions.RequisitionDto"])
    delete object(object(schemas[`DOMAIN.Entities.${name}`] ?? null).properties ?? null).contentRevision;
  // Finance costing (2026-10-31): new costing schemas, and one optional currency property on each list-price and report schema.
  for (const name of Object.keys(schemas)) if (name.includes("DOMAIN.Entities.Costing.") || name.includes("DOMAIN.Entities.Customers.CustomerPricingAgreementDto")) delete schemas[name];
  const added: Readonly<Record<string, string>> = { "Products.CreateProductRequest": "priceCurrencyId", "Products.UpdateProductRequest": "priceCurrencyId", "Products.Product": "priceCurrencyId",
    "Products.ProductDto": "priceCurrencyId", "Products.ProductListDto": "priceCurrencyId", "Products.ProductPrices": "currencyId", "ProductionSchedules.ProductionScheduleReportDto": "currency",
    "ProductionSchedules.ProductionScheduleDetailedReportDto": "currency", "Reports.FinishedGoodsTransferNotes.InvoicedProductsSummaryReportDto": "currency", "Reports.FinishedGoodsTransferNotes.InvoicedProductsDetailedReportDto": "currency",
    // Stock requisition voucher (2026-11-01): who signs the voucher, optional on the requisition.
    "Requisitions.RequisitionDto": "signatories" };
  for (const [name, property] of Object.entries(added)) delete object(object(schemas[`DOMAIN.Entities.${name}`] ?? null).properties ?? null)[property];
  // Costing (2026-10-31): a product's price became optional on create and update (list prices are set in Costing), so its minimum is now 0.
  for (const name of ["CreateProductRequest", "UpdateProductRequest"]) {
    const properties = object(object(schemas[`DOMAIN.Entities.Products.${name}`] ?? null).properties ?? null);
    const reviewed = object(object(object(object(before.components ?? null).schemas ?? null)[`DOMAIN.Entities.Products.${name}`] ?? null).properties ?? null);
    properties.price = reviewed.price ?? null;
  }
  stripBomDensityConversion(schemas);
  assert.deepEqual(current.components, before.components);
  assert.deepEqual(current.security, before.security);
});

test("department switching requires an explicit nullable assignment and keeps the legacy URL", () => {
  const contract = reviewedHead();
  const paths = object(contract.paths ?? null);
  const operation = object(object(paths["/api/v1/user/switch-department"] ?? null).post ?? null);
  assert.ok(object(operation.responses ?? null)["204"]);
  const schema = object(object(object(contract.components ?? null).schemas ?? null)["DOMAIN.Entities.Users.Request.SwitchDepartmentRequest"] ?? null);
  assert.deepEqual(schema.required, ["departmentId"]);
  const department = object(object(schema.properties ?? null).departmentId ?? null);
  assert.equal(department.nullable, true);
  assert.equal(department.format, "uuid");
  assert.ok(paths["/api/v1/user/switch-department/{departmentId}"]);
});

test("alert recipients have their own endpoint that takes only roles and users", () => {
  const contract = reviewedHead();
  const operation = object(object(object(contract.paths ?? null)["/api/v1/alert/{alertId}/recipients"] ?? null).put ?? null);
  assert.ok(object(operation.responses ?? null)["204"]);
  const schema = object(object(object(contract.components ?? null).schemas ?? null)["DOMAIN.Entities.Alerts.UpdateAlertRecipientsRequest"] ?? null);
  assert.deepEqual(Object.keys(object(schema.properties ?? null)).sort(), ["roleIds", "userIds"]);
});

test("production readiness adds one typed, authenticated, parameterized operation", () => {
  const current = reviewedHead();
  const operation = object(object(object(current.paths ?? null)["/api/v1/report/production-readiness"] ?? null).get ?? null);
  assert.equal(operation.operationId, "GetProductionReadinessReport");
  assert.deepEqual(operation.tags, ["Report"]);
  const parameters = operation.parameters;
  assert.ok(Array.isArray(parameters));
  assert.deepEqual(parameters.map((entry) => object(entry)).filter((entry) => entry.in === "query")
    .map((entry) => ({ name: entry.name, required: entry.required })), [
      { name: "departmentId", required: true }, { name: "startDate", required: true }, { name: "endDate", required: true },
    ]);
  const response = object(object(operation.responses ?? null)["200"] ?? null);
  assert.deepEqual(object(object(response.content ?? null)["application/json"] ?? null).schema,
    { $ref: "#/components/schemas/DOMAIN.Entities.Reports.ProductionReadinessReportDto" });
  assert.deepEqual(current.security, reviewedImport().security);
});

test("issued BMR reporting adds only a typed date-range query under the existing security contract", () => {
  const current = reviewedHead();
  const operation = object(object(object(current.paths ?? null)["/api/v1/report/bmr-issued"] ?? null).get ?? null);
  assert.equal(operation.operationId, "GetIssuedBmrReport");
  assert.deepEqual(operation.tags, ["Report"]);
  assert.ok(Array.isArray(operation.parameters));
  assert.deepEqual(operation.parameters.map((entry) => object(entry)).filter((entry) => entry.in === "query")
    .map((entry) => ({ name: entry.name, required: entry.required ?? false })), [
      { name: "startDate", required: true }, { name: "endDate", required: true }, { name: "departmentId", required: false },
    ]);
  assert.deepEqual(current.security, reviewedImport().security);
});

test("the separate legacy host-Nginx verifier retains both reviewed exact documents", async () => {
  for (const document of [customer, reviewedImport()]) {
    checkCompatibility(hostConfig, policy, contractDigest(document));
  }
});

test("the merged forecast and migration contracts preserve the approved predecessor and pass release validation", () => {
  const head = reviewedHead();
  // The release check reports the published file, including the latest addition stripped above.
  const publishedDigest = contractDigest(object(parse(readFileSync("contracts/openapi/backend.v1.json", "utf8"))));
  stripFormulaRepairResponseId(head);
  stripSpecificationPrint(head);
  stripWorksheetFields(object(object(head.components ?? null).schemas ?? null));
  stripProductBatchStem(object(object(head.components ?? null).schemas ?? null));
  assert.equal(contractDigest(head), "474090995ed29dc1fccf7f204706e9127181e120b1ee0014fb6e6e852f5d2d23");
  stripMigrationBatchDetails(head);
  assert.equal(contractDigest(head), "4eabf615f3d9c244ca4086698d4a4845a96c64edeb1e69bf649863f76494f726");
  stripMigrationMaterialLinks(head);
  // Keep this historical predecessor review independent of the later stock-location fields.
  stripStockLocations(object(object(head.components ?? null).schemas ?? null));
  // BOM density conversion adds optional source/response markers without changing existing operations.
  stripBomDensityConversion(object(object(head.components ?? null).schemas ?? null));
  assert.equal(contractDigest(head), "5211b900a46aff5d1ece7c3e4f73c8ef9ae3127969ffb0945bfca034d3aefe35");
  // White Placebo preparation (2026-11-06) adds six paths, their owned schemas and three optional markers.
  const placeboPredecessor = structuredClone(head);
  const placeboPaths = object(placeboPredecessor.paths ?? null);
  for (const path of Object.keys(placeboPaths)) if (path === "/api/v1/white-placebo" || path.startsWith("/api/v1/white-placebo/")) delete placeboPaths[path];
  stripWhitePlacebo(object(object(placeboPredecessor.components ?? null).schemas ?? null));
  assert.equal(contractDigest(placeboPredecessor), "7598763c860877a64d36bce3f9e730bf08cd7ac3b072384a7ae30afc235b6414");
  checkCompatibility(hostConfig, policy, contractDigest(placeboPredecessor));
  // Product permissions (2026-11-05) add an optional context query parameter to product and BOM writes.
  const current = structuredClone(placeboPredecessor);
  for (const [path, item] of Object.entries(object(current.paths ?? null))) {
    if (!path.startsWith("/api/v1/product") && !path.startsWith("/api/v1/bom")) continue;
    for (const operation of Object.values(object(item))) {
      const parameters = object(operation).parameters;
      if (Array.isArray(parameters)) object(operation).parameters = parameters.filter((entry) => object(entry).name !== "context");
    }
  }
  checkCompatibility(hostConfig, policy, contractDigest(current));
  const digest = contractDigest(current);
  assert.ok(policy.backendContracts.includes("a485b5e6830f1102c312ad08b9ddd4a9992ce64109018a5b59961294b47496fe"));
  assert.ok(policy.backendContracts.includes("72b0d96542fd4728f86f4dc0f80986021abed7569010420a0734296e12bb219f"));
  assert.ok(policy.backendContracts.includes("d26ad659839ddc4ec2e1fb26aadeaac692c19e27c7e075a7cc2fe56b8d4ff4ed"));
  assert.ok(policy.backendContracts.includes("35c00c063402f8cf1248db7ca3a9093ce997e66858311b4864de7890a50d3dad"));
  assert.equal(digest, "ba9b4556768dbaf418600e907610ec613e52b3e6a89aadc2bd675c367f503f75");
  // Migration batch-number corrections (2026-11-05) add two optional fields to the correction request.
  const batchPredecessor = structuredClone(current);
  const batchRequest = object(object(object(object(batchPredecessor.components ?? null).schemas ?? null)
    ["DOMAIN.Entities.Materials.Batch.UpdateMigrationRetestDate"] ?? null).properties ?? null);
  delete batchRequest.batchNumber; delete batchRequest.expectedBatchNumber;
  // Manual migration top-ups (2026-11-05) add optional retest and full-date fields to stock migration rows.
  const topUpPredecessor = structuredClone(batchPredecessor);
  const topUpSchemas = object(object(topUpPredecessor.components ?? null).schemas ?? null);
  for (const [name, properties] of Object.entries({ StockMigrationLineDto: ["retestDate", "exactDates"],
    UpdateStockMigrationLineRequest: ["retestDate", "clearRetestDate"], CreateStockTopUpRequest: ["exactDates"] }))
    for (const property of properties) delete object(object(topUpSchemas[`DOMAIN.Entities.Materials.StockMigrations.${name}`] ?? null).properties ?? null)[property];
  // The production material forecast (2026-11-05) is one additive read path and its owned schemas.
  const forecastPredecessor = structuredClone(topUpPredecessor);
  delete object(forecastPredecessor.paths ?? null)["/api/v1/report/production-material-forecast"];
  const forecastSchemas = object(object(forecastPredecessor.components ?? null).schemas ?? null);
  for (const name of Object.keys(forecastSchemas))
    if (name.startsWith("DOMAIN.Entities.Reports.ProductionMaterialForecast")) delete forecastSchemas[name];
  assert.equal(contractDigest(forecastPredecessor), "fa46de385e587bca0821ff164522fedda3dca60d5e0b044336bd7093fe87d238");
  checkCompatibility(hostConfig, policy, contractDigest(forecastPredecessor));
  const reservationPredecessor = structuredClone(forecastPredecessor);
  delete object(reservationPredecessor.paths ?? null)["/api/v1/production-schedule/{batchId}/reservation-repair"];
  const reservationSchemas = object(object(reservationPredecessor.components ?? null).schemas ?? null);
  for (const name of Object.keys(reservationSchemas))
    if (name.startsWith("DOMAIN.Entities.Products.Production.ReservationRepair")) delete reservationSchemas[name];
  assert.equal(contractDigest(reservationPredecessor), "d31b1bc59265cc6a98c995e9c3b3249dc8f73d948701228e1573cf31d01e888f");
  checkCompatibility(hostConfig, policy, contractDigest(reservationPredecessor));
  // Formula repair and migration AR corrections (2026-11-05) are additive over the bulk repair contract.
  const bulk = structuredClone(reservationPredecessor);
  const bulkPaths = object(bulk.paths ?? null);
  for (const path of Object.keys(bulkPaths)) if (path.startsWith("/api/v1/formula-repairs/")) delete bulkPaths[path];
  const formGet = object(object(bulkPaths["/api/v1/form/{formId}"] ?? null).get ?? null);
  assert.ok(Array.isArray(formGet.parameters));
  formGet.parameters = formGet.parameters.filter((entry) => object(entry).name !== "responseId");
  const bulkSchemas = object(object(bulk.components ?? null).schemas ?? null);
  for (const name of Object.keys(bulkSchemas)) if (/FormulaRepair|RepairedFormula/.test(name)) delete bulkSchemas[name];
  for (const [name, properties] of Object.entries({ "Forms.FormFieldDto": ["formulaConfigurationHash"], "Forms.FormResponseDto": ["formulaRepairPending", "formulaRepairEvaluated"],
    "Forms.ResponseDetailDto": ["effectiveForm"], "Forms.Request.SaveResponseDraftRequest": ["formulaConfigurationHash"],
    "Materials.Batch.UpdateMigrationRetestDate": ["arNumber", "expectedArNumber"] }))
    for (const property of properties) delete object(object(bulkSchemas[`DOMAIN.Entities.${name}`] ?? null).properties ?? null)[property];
  assert.equal(contractDigest(bulk), "bfaa319fb93979896947892ba9f3e665f1cbdff24700647b6a126c60a3a90f47");
  checkCompatibility(hostConfig, policy, contractDigest(bulk));
  const predecessor = structuredClone(bulk);
  delete object(predecessor.paths ?? null)["/api/v1/production-schedule/{scheduleId}/product/{productId}/repair/{kind}"];
  const schemas = object(object(predecessor.components ?? null).schemas ?? null);
  for (const name of ["ScheduleRepairKind", "ScheduleRepairPreview", "ScheduleRepairBatchPreview", "ApplyScheduleRepair", "ScheduleRepairResult"])
    delete schemas[`DOMAIN.Entities.Products.Production.${name}`];
  const priorDigest = contractDigest(predecessor);
  assert.equal(priorDigest, "f38dceee6e53dc16783197bce0ceb9d36b902f2d1d0b5185a77a1698adec5e9f");
  checkCompatibility(hostConfig, policy, priorDigest);
  checkCompatibility(hostConfig, policy, digest);
  const check = spawnSync(process.execPath, ["deploy/customer-server/check-release.ts"], { encoding: "utf8" });
  assert.equal(check.status, 0, check.stderr);
  assert.match(check.stdout, new RegExp(`Approved backend contract: ${publishedDigest}`));
});

test("expiry department metadata is an optional read addition, with no client-controlled department parameter", () => {
  const current = reviewedHead();
  const batch = object(object(object(current.components ?? null).schemas ?? null)["DOMAIN.Entities.Materials.Batch.MaterialBatchDto"] ?? null);
  const field = object(object(batch.properties ?? null).stockDepartments ?? null);
  assert.equal(field.type, "array");
  assert.deepEqual(field.items, { $ref: "#/components/schemas/SHARED.CollectionItemDto" });
  assert.ok(!Array.isArray(batch.required) || !batch.required.includes("stockDepartments"));
  for (const path of ["/api/v1/material/batches/expired", "/api/v1/material/batches/about-to-expire"]) {
    const parameters = object(object(object(current.paths ?? null)[path] ?? null).get ?? null).parameters;
    assert.ok(Array.isArray(parameters));
    assert.ok(!parameters.some((value) => ["departmentId", "userId"].includes(String(object(value).name))));
  }
});

test("the separate legacy host-Nginx verifier still blocks unreviewed document changes", async () => {
  const changes: ((document: ObjectValue) => void)[] = [
    (document) => { delete object(document.paths ?? null)["/api/v1/auth/login"]; },
    (document) => { object(object(object(document.paths ?? null)["/api/v1/auth/login"] ?? null).post ?? null).requestBody = { required: true, content: {} }; },
    (document) => { object(object(object(document.paths ?? null)["/api/v1/auth/login"] ?? null).post ?? null).responses = { "204": { description: "Changed response" } }; },
    (document) => { document.security = []; },
    (document) => { object(document.components ?? null).securitySchemes = {}; },
    (document) => { object(object(document.components ?? null).schemas ?? null)["DOMAIN.Entities.Permissions.PermissionDto"] = { type: "object", properties: {} }; },
  ];
  for (const source of [raw, readFileSync("contracts/openapi/backend.v1.json", "utf8")]) {
    for (const change of changes) {
      const changed = object(parse(source)); change(changed);
      assert.throws(() => checkCompatibility(hostConfig, policy, contractDigest(changed)), /has not been approved/);
    }
  }
});

test("stock count reporting adds only a typed read with department, kind and expiry filters", () => {
  const current = reviewedHead();
  const path = object(object(current.paths ?? null)["/api/v1/material/batches/stock-report"] ?? null);
  assert.deepEqual(Object.keys(path), ["get"]);
  const operation = object(path.get ?? null);
  assert.ok(Array.isArray(operation.parameters));
  assert.deepEqual(operation.parameters.map((entry) => object(entry)).filter((entry) => entry.in === "query").map((entry) => entry.name), ["departmentId", "materialKind", "expiredOnly"]);
  const response = object(object(operation.responses ?? null)["200"] ?? null);
  assert.deepEqual(object(object(response.content ?? null)["application/json"] ?? null).schema, { $ref: "#/components/schemas/DOMAIN.Entities.Materials.Batch.MaterialStockReportDto" });
  assert.deepEqual(current.security, reviewedImport().security);
});

test("BOM substitute quantities add one typed read/choose path and optional fields, preserving the approved predecessor", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  stripStockUnitsSubstitutes(current);
  stripTransferRejection(current);
  stripProductionFollowups(current);
  stripOperationDepartments(current);
  stripTestCorrections(current);
  stripSharedDensity(current);
  stripUnstartReservations(current);
  stripUnstartLeftovers(current);
  stripUpcomingBatchIssues(current);
  stripTemplateRepairs(current);
  stripMaterialRetestAtr(current);
  stripApprovalUsersOnRecord(current);
  stripPackagingIssueQuantity(current);
  stripRequisitionIssuedFilter(current);
  stripSpecificationRevisionReason(current);
  const digest = contractDigest(current);
  assert.equal(digest, "6c84e6f93d57882923dc0cc61a6e7df1649371ab08a8b34ccd287150105b9806");
  checkCompatibility(hostConfig, policy, digest);
  const path = object(object(current.paths ?? null)["/api/v1/requisition/{requisitionId}/material-options"] ?? null);
  assert.deepEqual(Object.keys(path).sort(), ["get", "post"]);
  const schemas = object(object(current.components ?? null).schemas ?? null);
  delete schemas["DOMAIN.Entities.Products.CreateProductPackageSubstituteRequest"];
  for (const [name, fields] of Object.entries(bomSubstituteFields)) {
    const schema = object(schemas[name] ?? null);
    for (const field of fields) {
      assert.ok(object(schema.properties ?? null)[field] !== undefined, `${name}.${field}`);
      assert.ok(!Array.isArray(schema.required) || !schema.required.includes(field));
    }
  }
  stripBomSubstituteQuantities(current);
  assert.equal(contractDigest(current), "3e3337d5f86a3b62669a337aeb6a6fff29ad802a10fc82a86ccede6389143b33");
});

test("a specification revision requires a reason and returns it on the specification and its history", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  stripStockUnitsSubstitutes(current);
  stripTransferRejection(current);
  stripProductionFollowups(current);
  stripOperationDepartments(current);
  stripTestCorrections(current);
  stripSharedDensity(current);
  stripUnstartReservations(current);
  stripUnstartLeftovers(current);
  stripUpcomingBatchIssues(current);
  stripTemplateRepairs(current);
  stripMaterialRetestAtr(current);
  stripApprovalUsersOnRecord(current);
  stripPackagingIssueQuantity(current);
  stripRequisitionIssuedFilter(current);
  const digest = contractDigest(current);
  assert.equal(digest, "f2960caf053dd6bb3c943cc82c774328f21f6ae8409528741ba119a631dfc6f9");
  checkCompatibility(hostConfig, policy, digest);
  const schemas = object(object(current.components ?? null).schemas ?? null);
  delete schemas["DOMAIN.Entities.Products.CreateProductPackageSubstituteRequest"];
  for (const [name, fields] of Object.entries(specificationReasonFields)) {
    const schema = object(schemas[name] ?? null);
    for (const field of fields) {
      assert.ok(object(schema.properties ?? null)[field] !== undefined, `${name}.${field}`);
      const required = Array.isArray(schema.required) && schema.required.includes(field);
      assert.equal(required, name.includes(".Update"), `${name}.${field} required`);
    }
  }
  stripSpecificationRevisionReason(current);
  assert.equal(contractDigest(current), "6c84e6f93d57882923dc0cc61a6e7df1649371ab08a8b34ccd287150105b9806");
});

test("the store's requisition list adds only an optional issued filter, preserving the approved predecessor", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  stripStockUnitsSubstitutes(current);
  stripTransferRejection(current);
  stripProductionFollowups(current);
  stripOperationDepartments(current);
  stripTestCorrections(current);
  stripSharedDensity(current);
  stripUnstartReservations(current);
  stripUnstartLeftovers(current);
  stripUpcomingBatchIssues(current);
  stripTemplateRepairs(current);
  stripMaterialRetestAtr(current);
  stripApprovalUsersOnRecord(current);
  stripPackagingIssueQuantity(current);
  const digest = contractDigest(current);
  assert.equal(digest, "e4bf7bc3756169634fc42cc65d9de3e0c0c00fb245ccf90c8b8f8a381bf6a42a");
  checkCompatibility(hostConfig, policy, digest);
  const operation = object(object(object(current.paths ?? null)[requisitionListPath] ?? null).get ?? null);
  assert.ok(Array.isArray(operation.parameters));
  const issued = operation.parameters.map((entry) => object(entry)).find((entry) => entry.name === "issued");
  assert.deepEqual(issued && { in: issued.in, required: issued.required, schema: issued.schema }, { in: "query", required: undefined, schema: { type: "boolean" } });
  stripRequisitionIssuedFilter(current);
  assert.equal(contractDigest(current), "f2960caf053dd6bb3c943cc82c774328f21f6ae8409528741ba119a631dfc6f9");
});

test("packaging issue quantity adds one typed PUT and optional line fields, preserving the approved predecessor", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  stripStockUnitsSubstitutes(current);
  stripTransferRejection(current);
  stripProductionFollowups(current);
  stripOperationDepartments(current);
  stripTestCorrections(current);
  stripSharedDensity(current);
  stripUnstartReservations(current);
  stripUnstartLeftovers(current);
  stripUpcomingBatchIssues(current);
  stripTemplateRepairs(current);
  stripMaterialRetestAtr(current);
  stripApprovalUsersOnRecord(current);
  const digest = contractDigest(current);
  assert.equal(digest, "2cc7b3a5a969853d122ab625816f1440a33be0d8a62a74574b845a438d9c5cf5");
  checkCompatibility(hostConfig, policy, digest);
  assert.deepEqual(Object.keys(object(object(current.paths ?? null)[issuedQuantityPath] ?? null)), ["put"]);
  const schemas = object(object(current.components ?? null).schemas ?? null);
  const item = object(schemas["DOMAIN.Entities.Requisitions.RequisitionItemDto"] ?? null);
  for (const field of issuedQuantityFields) {
    assert.ok(object(item.properties ?? null)[field] !== undefined, field);
    assert.ok(!Array.isArray(item.required) || !item.required.includes(field));
  }
  stripPackagingIssueQuantity(current);
  assert.equal(contractDigest(current), "e4bf7bc3756169634fc42cc65d9de3e0c0c00fb245ccf90c8b8f8a381bf6a42a");
});

test("IT approval transfer adds only a typed read of the users on approval documents, preserving the approved predecessor", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  stripStockUnitsSubstitutes(current);
  stripTransferRejection(current);
  stripProductionFollowups(current);
  stripOperationDepartments(current);
  stripTestCorrections(current);
  stripSharedDensity(current);
  stripUnstartReservations(current);
  stripUnstartLeftovers(current);
  stripUpcomingBatchIssues(current);
  stripTemplateRepairs(current);
  stripMaterialRetestAtr(current);
  const digest = contractDigest(current);
  assert.equal(digest, "dca46e49d205cc65b0572d43a710dcc6c6e0ac79e0de1412e5de1d5bacf61f6f");
  checkCompatibility(hostConfig, policy, digest);
  assert.deepEqual(Object.keys(object(object(current.paths ?? null)[usersOnRecordPath] ?? null)), ["get"]);
  stripApprovalUsersOnRecord(current);
  assert.equal(contractDigest(current), "2cc7b3a5a969853d122ab625816f1440a33be0d8a62a74574b845a438d9c5cf5");
});

test("material retests add an AR number, read-only retest fields and three statuses, preserving the approved predecessor", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  stripStockUnitsSubstitutes(current);
  stripTransferRejection(current);
  stripProductionFollowups(current);
  stripOperationDepartments(current);
  stripTestCorrections(current);
  stripSharedDensity(current);
  stripUnstartReservations(current);
  stripUnstartLeftovers(current);
  stripUpcomingBatchIssues(current);
  stripTemplateRepairs(current);
  const digest = contractDigest(current);
  assert.equal(digest, "7a00169a25431d5dd0424332097da09b423ef4271a12908bfeedb4e3694220d6");
  checkCompatibility(hostConfig, policy, digest);
  const schemas = object(object(current.components ?? null).schemas ?? null);
  assert.deepEqual(object(schemas["DOMAIN.Entities.Materials.Batch.MaterialRetestStatus"] ?? null).enum, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  stripMaterialRetestAtr(current);
  assert.equal(contractDigest(current), "dca46e49d205cc65b0572d43a710dcc6c6e0ac79e0de1412e5de1d5bacf61f6f");
});

 test("QC repair, partial reassignment and packaging quantities preserve the approved predecessor", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  stripStockUnitsSubstitutes(current);
  stripTransferRejection(current);
  stripProductionFollowups(current);
  stripOperationDepartments(current);
  stripTestCorrections(current);
  stripSharedDensity(current);
  stripUnstartReservations(current);
  stripUnstartLeftovers(current);
  stripUpcomingBatchIssues(current);
  const paths = object(current.paths ?? null);
  const operations = Object.entries(paths).filter(([path]) => path.startsWith("/api/v1/template-repairs/"));
  assert.equal(operations.length, 4);
  assert.deepEqual(operations.flatMap(([, item]) => Object.values(object(item)).map(op => object(op).operationId)).sort(),
    ["ApplyTemplateRepair", "GetTemplateRepairContext", "GetTemplateRepairHistory", "PreviewTemplateRepair"]);
  const transfers = Object.entries(paths).filter(([path]) => path.startsWith("/api/v1/test-field-reassignments/"));
  assert.equal(transfers.length, 3);
  assert.deepEqual(transfers.flatMap(([, item]) => Object.values(object(item)).map(op => object(op).operationId)).sort(),
    ["ReassignPackagingMaterialTestFields", "ReassignProductTestFields", "ReassignRawMaterialTestFields"]);
  stripTemplateRepairs(current);
  assert.equal(contractDigest(current), "7a00169a25431d5dd0424332097da09b423ef4271a12908bfeedb4e3694220d6");
});

test("upcoming batch issues add two typed reads and the started batch a swap may name, preserving the approved predecessor", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  stripStockUnitsSubstitutes(current);
  stripTransferRejection(current);
  stripProductionFollowups(current);
  stripOperationDepartments(current);
  stripTestCorrections(current);
  stripSharedDensity(current);
  stripUnstartReservations(current);
  stripUnstartLeftovers(current);
  stripTemplateRepairs(current);
  const digest = contractDigest(current);
  assert.equal(digest, "0feb3b56925a1248f279fbce9668b02ffb18c50d06249be0f0fd1468de812bb5");
  checkCompatibility(hostConfig, policy, digest);
  for (const path of upcomingPaths) assert.deepEqual(Object.keys(object(object(current.paths ?? null)[path] ?? null)), ["get"]);
  stripUpcomingBatchIssues(current);
  assert.equal(contractDigest(current), "7a00169a25431d5dd0424332097da09b423ef4271a12908bfeedb4e3694220d6");
});

test("the combined QC repair and upcoming-issues contract is reviewed without dropping either addition", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  stripStockUnitsSubstitutes(current);
  stripTransferRejection(current);
  stripProductionFollowups(current);
  stripOperationDepartments(current);
  stripTestCorrections(current);
  stripSharedDensity(current);
  stripUnstartReservations(current);
  stripUnstartLeftovers(current);
  const digest = contractDigest(current);
  assert.equal(digest, "3bf7e9598e05b34f624541f573204aad101320f66b0ace2a56342ea067a33f0b");
  checkCompatibility(hostConfig, policy, digest);
  stripTemplateRepairs(current);
  assert.equal(contractDigest(current), "0feb3b56925a1248f279fbce9668b02ffb18c50d06249be0f0fd1468de812bb5");
  stripUpcomingBatchIssues(current);
  assert.equal(contractDigest(current), "7a00169a25431d5dd0424332097da09b423ef4271a12908bfeedb4e3694220d6");
});

test("Unstart leftovers add only two typed variant repair paths and owned DTOs", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  stripStockUnitsSubstitutes(current);
  stripTransferRejection(current);
  stripProductionFollowups(current);
  stripOperationDepartments(current);
  stripTestCorrections(current);
  stripSharedDensity(current);
  stripUnstartReservations(current);
  const digest = contractDigest(current);
  assert.equal(digest, "8740d29923b194db052c53a97aff5fcdf863b619e8317a3b5c1c95bb7b433f4b");
  checkCompatibility(hostConfig, policy, digest);
  const paths = object(current.paths ?? null);
  for (const variant of ["raw", "packaging"]) assert.deepEqual(Object.keys(object(paths[`/api/v1/unstart-leftovers/${variant}`] ?? null)), ["get", "post"]);
  stripUnstartLeftovers(current);
  assert.equal(contractDigest(current), "3bf7e9598e05b34f624541f573204aad101320f66b0ace2a56342ea067a33f0b");
});


test("shared density combines with the reviewed Unstart reservation contract", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  stripStockUnitsSubstitutes(current);
  stripTransferRejection(current);
  stripProductionFollowups(current);
  stripOperationDepartments(current);
  stripTestCorrections(current);
  checkCompatibility(hostConfig, policy, contractDigest(current));
  stripSharedDensity(current);
  assert.equal(contractDigest(current), "492bb17cb7c98b859259ae356d670a091c1045483600bdf2e4137e79751bc1d4");
  stripUnstartReservations(current);
  assert.equal(contractDigest(current), "8740d29923b194db052c53a97aff5fcdf863b619e8317a3b5c1c95bb7b433f4b");
});
test("Unstart reservations combine with the reviewed shared-density contract", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  stripStockUnitsSubstitutes(current);
  stripTransferRejection(current);
  stripProductionFollowups(current);
  stripOperationDepartments(current);
  stripTestCorrections(current);
  const paths = object(current.paths ?? null);
  for (const variant of ["raw", "packaging"]) assert.deepEqual(Object.keys(object(paths[`/api/v1/unstart-reservations/{materialId}/${variant}`] ?? null)), ["get", "post"]);
  stripUnstartReservations(current);
  assert.equal(contractDigest(current), "54d15fbce18e5e1cf519c483f27d83da4960f8f6e41863cad71992a213d7d326");
});

function stripProductionFollowups(document: ObjectValue) {
  const paths = object(document.paths ?? null);
  for (const path of Object.keys(paths)) if (path.startsWith("/api/v1/production-stock-requisitions/")) delete paths[path];
  const schemas = object(object(document.components ?? null).schemas ?? null);
  delete schemas["APP.Services.Approvals.RejectProductionStockRequisitionRequest"];
  const properties = object(object(schemas["DOMAIN.Entities.Warehouses.ShelfMaterialBatchDto"] ?? null).properties ?? null);
  delete properties.warehouseQuantity; delete properties.warehouseUoM;
}

test("production follow-ups add two rejection operations and optional warehouse quantities only", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  checkCompatibility(hostConfig, policy, contractDigest(current));
  const paths = object(current.paths ?? null);
  for (const variant of ["raw", "packaging"]) {
    assert.deepEqual(Object.keys(object(paths[`/api/v1/production-stock-requisitions/{requisitionId}/${variant}/reject`] ?? null)), ["post"]);
  }
  assert.deepEqual(current.security, reviewedImport().security);
  stripStockUnitsSubstitutes(current);
  stripTransferRejection(current);
  stripProductionFollowups(current);
  stripOperationDepartments(current);
  stripTestCorrections(current);
  assert.equal(contractDigest(current), "e9f0e6838046b0db5121ed1611371bd6f8096c611c37a2eb22c0a9649e4bdcaa");
});

test("pre-COA correction imports three typed variant paths, a required reason and history only", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  stripStockUnitsSubstitutes(current);
  stripTransferRejection(current);
  stripProductionFollowups(current);
  stripOperationDepartments(current);
  checkCompatibility(hostConfig, policy, contractDigest(current));
  const paths = object(current.paths ?? null);
  for (const kind of ["product", "raw-material", "packaging-material"])
    assert.deepEqual(Object.keys(object(paths[`/api/v1/test-corrections/{responseId}/${kind}`] ?? null)), ["get", "post"]);
  const schemas = object(object(current.components ?? null).schemas ?? null);
  assert.deepEqual(object(schemas["APP.Services.Forms.ReturnTestForCorrectionRequest"] ?? null).required, ["reason"]);
  stripTestCorrections(current);
  assert.equal(contractDigest(current), "e9f0e6838046b0db5121ed1611371bd6f8096c611c37a2eb22c0a9649e4bdcaa");
});

test("operation departments add a typed link and unlink and optional department fields only", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  stripStockUnitsSubstitutes(current);
  stripTransferRejection(current);
  stripProductionFollowups(current);
  const digest = contractDigest(current);
  assert.equal(digest, "dfc02620ae1fddd96dfe39228840ce8089f17d177ebe701aa0086518ce14198b");
  checkCompatibility(hostConfig, policy, digest);
  const paths = object(current.paths ?? null);
  assert.deepEqual(Object.keys(object(paths["/api/v1/collection/operations/{operationId}/department/{departmentId}"] ?? null)), ["put"]);
  assert.deepEqual(Object.keys(object(paths["/api/v1/collection/operations/{operationId}/department"] ?? null)), ["delete"]);
  stripOperationDepartments(current);
  assert.equal(contractDigest(current), "aa0c7ce5baebd3ef474598cf8ebf10520dc44f08aa7eb9f19b22e2c137ace5af");
});

test("transfer rejection adds a required reason body, optional supplier and rejection fields and a department-stock unit only", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  stripStockUnitsSubstitutes(current);
  const digest = contractDigest(current);
  assert.equal(digest, "131197bfcb2cebd380f15e839d01f8326f7c403c175e234de342e67a176a0281");
  checkCompatibility(hostConfig, policy, digest);
  const reject = object(object(object(current.paths ?? null)["/api/v1/production-schedule/stock-transfer/reject/{stockTransferId}"] ?? null).put ?? null);
  assert.ok(reject.requestBody);
  assert.deepEqual(current.security, reviewedImport().security);
  stripStockUnitsSubstitutes(current);
  stripTransferRejection(current);
  assert.equal(contractDigest(current), "5125e67ffa628c1514db817e9006369e43e105c9ddf2efca7daa58a531f19bc1");
});

test("cross-store units and substitutes add an optional unit, optional substitute fields and an optional start body only", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  const digest = contractDigest(current);
  assert.equal(digest, "08c2823c661cab08eb9f3106b2e859eec2799b52a4bec5a55c46a4c1a69ad231");
  checkCompatibility(hostConfig, policy, digest);
  const start = object(object(object(current.paths ?? null)["/api/v1/production-schedule/activity/start/{productionScheduleProductId}"] ?? null).post ?? null);
  assert.equal(object(start.requestBody ?? null).required ?? false, false);
  assert.deepEqual(current.security, reviewedImport().security);
  stripStockUnitsSubstitutes(current);
  assert.equal(contractDigest(current), "131197bfcb2cebd380f15e839d01f8326f7c403c175e234de342e67a176a0281");
});

test("the approved vendor list adds typed list, read, print, options, mapping, eligibility, create, revise and correct operations only", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  const digest = contractDigest(current);
  assert.equal(digest, "c38ebab2b55ea78797f4e8b971fe86e98b0253b0473f256ceba80fef5e34d79b");
  checkCompatibility(hostConfig, policy, digest);
  const paths = object(current.paths ?? null);
  assert.deepEqual(Object.keys(object(paths["/api/v1/approved-vendor-list"] ?? null)).sort(), ["get", "post"]);
  assert.deepEqual(Object.keys(object(paths["/api/v1/approved-vendor-list/{id}"] ?? null)).sort(), ["get", "put"]);
  assert.deepEqual(Object.keys(object(paths["/api/v1/approved-vendor-list/revise"] ?? null)), ["post"]);
  assert.deepEqual(Object.keys(object(paths["/api/v1/approved-vendor-list/eligibility"] ?? null)), ["post"]);
  assert.deepEqual(current.security, reviewedImport().security);
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  stripApprovedVendorList(current);
  assert.equal(contractDigest(current), "08c2823c661cab08eb9f3106b2e859eec2799b52a4bec5a55c46a4c1a69ad231");
});

test("substitute reasons add one optional field to the batch material and forecast rows only", () => {
  const current = beforeMaterialLookupContext();
  stripIssuedRegister(current);
  const digest = contractDigest(current);
  assert.equal(digest, "a49aa7b16b9748debe24ac90081168a61c465fce5087be12c18bdf8b5034860e");
  checkCompatibility(hostConfig, policy, digest);
  assert.deepEqual(current.security, reviewedImport().security);
  stripIssuedRegister(current);
  stripSubstituteReasons(current);
  assert.equal(contractDigest(current), "c38ebab2b55ea78797f4e8b971fe86e98b0253b0473f256ceba80fef5e34d79b");
});

test("the issued register adds optional list filters and one typed read operation only", () => {
  const current = beforeMaterialLookupContext();
  const digest = contractDigest(current);
  assert.equal(digest, "6fb1587bcddbb7f4765ec5903a49a185a15794d6a0dbf2bbb7d1f1c7d183b520");
  checkCompatibility(hostConfig, policy, digest);
  assert.deepEqual(Object.keys(object(object(current.paths ?? null)["/api/v1/issued-bmrs/register"] ?? null)), ["get"]);
  assert.deepEqual(current.security, reviewedImport().security);
  stripIssuedRegister(current);
  assert.equal(contractDigest(current), "a49aa7b16b9748debe24ac90081168a61c465fce5087be12c18bdf8b5034860e");
});

test("material lookups add only optional page context, preserving all preceding contracts", () => {
  const current = beforeVendorListDrafts();
  for (const path of materialLookupPaths) {
    const operation = object(object(object(current.paths ?? null)[path] ?? null).get ?? null);
    assert.ok(Array.isArray(operation.parameters));
    const context = operation.parameters.map((entry) => object(entry)).filter((entry) => entry.name === "context");
    assert.equal(context.length, 1);
    assert.deepEqual(context[0], { name: "context", in: "query", schema: { type: "string" } });
  }
  stripMaterialLookupContext(current);
  assert.equal(contractDigest(current), "6fb1587bcddbb7f4765ec5903a49a185a15794d6a0dbf2bbb7d1f1c7d183b520");
});

test("versioned costing adds scoped pack-price documents without changing previous contracts", () => {
  const current = beforeVendorListDrafts();
  const paths = object(current.paths ?? null);
  assert.equal(Object.keys(paths).filter(path => path.startsWith("/api/v1/costing/price-lists")).length,7);
  stripVersionedCosting(current);
  assert.equal(contractDigest(current), "014f1ea1bd6abb85ec092620319d7e3f9655e2d9717355b0a381be07a5a15bd7");
});

test("finished goods has typed workflow endpoints and preserves the reviewed costing predecessor", () => {
  const current = beforeVendorListDrafts();
  const paths = object(current.paths ?? null);
  assert.equal(Object.keys(paths).filter(path => path.startsWith("/api/v1/finished-goods/")).length, 28);
  const schemas = object(object(current.components ?? null).schemas ?? null);
  assert.deepEqual(object(schemas["DOMAIN.Entities.ProductionOrders.AllocateProductionOrderStatus"] ?? null).enum, [0, 1, 2, 3, 4, 5]);
  stripFinishedGoods(current);
  assert.equal(contractDigest(current), "86104d8759092ceec330de43d3aded8420dda15a869d600c8c71a47d28fbf119");
});

test("superseded vendor-list deletion adds only a typed delete operation", () => {
  const current = beforeVendorListDrafts();
  const path = object(object(current.paths ?? null)["/api/v1/approved-vendor-list/{id}"] ?? null);
  assert.deepEqual(Object.keys(path).sort(), ["delete", "get", "put"]);
  const operation = object(path.delete ?? null);
  assert.ok(object(operation.responses ?? null)["204"]);
  assert.ok(object(operation.responses ?? null)["403"]);
  assert.ok(object(operation.responses ?? null)["409"]);
  stripVendorListDelete(current);
  assert.equal(contractDigest(current), "4de3b27dd44baafb881ae47d3cfd4489fb3023fb0db7a3090764eadd83539083");
});

test("per-product assay reporting is additive and leaves every previously reviewed operation intact", () => {
  const current = beforeVendorListDrafts();
  checkCompatibility(hostConfig, policy, contractDigest(current));
  const path = object(object(current.paths ?? null)["/api/v1/product-specifications/{id}/assay-reporting"] ?? null);
  assert.deepEqual(Object.keys(path).sort(), ["get", "put"]);
  assert.ok(object(object(path.put ?? null).responses ?? null)["409"]);
  assert.deepEqual(current.security, reviewedImport().security);
  stripAssayReporting(current);
  assert.equal(contractDigest(current), "1d528fdcdfa83245abf471694dd7a95ced8e47aafa3c4e2f05a11a8df7a091a8");
});

test("pending COA review adds only an optional evidence token and conditional approval header", () => {
  const current = beforeVendorListDrafts();
  stripWarehouseVisibility(current);
  const schemas = object(object(current.components ?? null).schemas ?? null);
  assert.ok(object(object(schemas["DOMAIN.Entities.Forms.ResponseDetailDto"] ?? null).properties ?? null).coaReportingToken);
  const operation = object(object(object(current.paths ?? null)["/api/v1/approval/approve/{modelType}/{modelId}"] ?? null).post ?? null);
  assert.ok(Array.isArray(operation.parameters) && operation.parameters.some(parameter => object(parameter).name === "If-Match"));
  stripPendingCoaReview(current);
  assert.equal(contractDigest(current), "6fd6d54f02a89cf876f59bdb801e585884b0d6b3c02e65e1bf7d0122f0290150");
});

test("warehouse queue visibility adds only scoped queue reads and optional certificate identity/status fields", () => {
  const current = beforeVendorListDrafts();
  checkCompatibility(hostConfig, policy, contractDigest(current));
  for (const kind of ["raw", "packaging"]) {
    const path = object(object(current.paths ?? null)[`/api/v1/stock-issue/${kind}`] ?? null);
    assert.deepEqual(Object.keys(path), ["get"]);
    const parameters = object(path.get ?? null).parameters;
    assert.ok(Array.isArray(parameters));
    assert.ok(parameters.some(parameter => object(parameter).name === "productId"));
  }
  stripWarehouseVisibility(current);
  assert.equal(contractDigest(current), "0ea14c2cec5f976c94d1d8c924404e9c4df677ab1896aa09bd26a4f705674382");
});

test("combined queue and pending-COA contracts preserve both independently reviewed predecessors", () => {
  const current = beforeVendorListDrafts();
  stripClearMaterialDensity(current);
  const queueOnly = object(parse(JSON.stringify(current)));
  stripPendingCoaReview(queueOnly);
  assert.equal(contractDigest(queueOnly), "c086962947f8bd43225d8a487f07ffd7c0afc150b4b65964e408fc39410465b3");
  stripWarehouseVisibility(current);
  assert.equal(contractDigest(current), "0ea14c2cec5f976c94d1d8c924404e9c4df677ab1896aa09bd26a4f705674382");
});

test("combined density and queue contracts preserve the reviewed queue contract", () => {
  const current = beforeVendorListDrafts();
  assert.equal(contractDigest(current), "a9df0b96e20cea76d95d5e1f35b1bf01db171111c879c35ea17dff1ecc141f86");
  checkCompatibility(hostConfig, policy, contractDigest(current));
  for (const kind of ["raw", "packaging"]) {
    const path = object(object(current.paths ?? null)[`/api/v1/material/${kind}/{materialId}/density`] ?? null);
    assert.deepEqual(Object.keys(path), ["delete"]);
    assert.ok(object(object(path.delete ?? null).responses ?? null)["204"]);
  }
  stripClearMaterialDensity(current);
  assert.equal(contractDigest(current), "ac2f9bb848dbf7bfac8288eed035c43d3c15f1a7a35d699818b33169e48d4d49");
});


test("vendor-list draft changes preserve the previous reviewed contract", () => {
  const current = beforePendingCertificateChanges();
  const paths = object(current.paths ?? null);
  const root = "/api/v1/approved-vendor-list/{id}";
  assert.ok(object(paths[`${root}/draft`] ?? null).put);
  assert.ok(object(paths[`${root}/submit`] ?? null).post);
  const digest = contractDigest(current);
  assert.equal(digest, "c52621b3f8d8ebc6c969be4afd1cbe0719e95a9712d0beea3283166b7a473757");
  checkCompatibility(hostConfig, policy, digest);
  assert.equal(contractDigest(beforeVendorListDrafts()), "a9df0b96e20cea76d95d5e1f35b1bf01db171111c879c35ea17dff1ecc141f86");
});


test("pending certificate changes add only typed subject-specific actions and certificate state", () => {
  const current = beforeMaterialStockTrace();
  const paths = object(current.paths ?? null);
  for (const subject of ["product", "raw-material", "packaging-material"]) {
    const root = `/api/v1/pending-certificates/{responseId}/${subject}`;
    assert.ok(object(paths[root] ?? null).put);
    assert.ok(object(paths[`${root}/review-request`] ?? null).post);
    assert.ok(object(paths[`${root}/correction-request`] ?? null).post);
  }
  const digest = contractDigest(current);
  assert.equal(digest, "f98896c0e66ab885fdcaf8049301dad3bb0476ed46f26e85566e97474ba0b643");
  checkCompatibility(hostConfig, policy, digest);
  assert.equal(contractDigest(beforePendingCertificateChanges()), "c52621b3f8d8ebc6c969be4afd1cbe0719e95a9712d0beea3283166b7a473757");
});


test("production board ordering adds only its department-scoped read and write contract", () => {
  const current = beforePackingStyleHistory();
  const path = object(object(current.paths ?? null)["/api/v1/production-board-order/{departmentId}"] ?? null);
  assert.deepEqual(Object.keys(path).sort(), ["get", "put"]);
  assert.equal(object(path.get ?? null).operationId, "GetDepartmentProductionBoardOrder");
  assert.equal(object(path.put ?? null).operationId, "SaveDepartmentProductionBoardOrder");
  checkCompatibility(hostConfig, policy, contractDigest(current));
  assert.equal(contractDigest(beforeProductionBoardOrder()), "ed5a4dba5d3d9e8ff51a650289ef4ec833d8b457a9f859be7fd205af072faa93");
});

test("structured STP revisions and STP test links add only their own operations and schemas", () => {
  const current = beforePackingStyleHistory();
  stripCoaReportedTests(current);
  checkCompatibility(hostConfig, policy, contractDigest(current));
  const paths = Object.keys(object(current.paths ?? null)).filter(path => path.startsWith("/api/v1/stp-revisions") || path.startsWith("/api/v1/stp-test-links"));
  assert.deepEqual(paths.sort(), [
    "/api/v1/stp-revisions", "/api/v1/stp-revisions/import", "/api/v1/stp-revisions/import/document", "/api/v1/stp-revisions/numbers",
    "/api/v1/stp-revisions/revise", "/api/v1/stp-revisions/{id}", "/api/v1/stp-revisions/{id}/docx", "/api/v1/stp-revisions/{id}/draft",
    "/api/v1/stp-revisions/{id}/print", "/api/v1/stp-revisions/{id}/submit",
    "/api/v1/stp-test-links/material-specification/{materialSpecificationId}", "/api/v1/stp-test-links/material-specification/{materialSpecificationId}/{formSectionId}",
    "/api/v1/stp-test-links/product-specification/{productSpecificationId}", "/api/v1/stp-test-links/product-specification/{productSpecificationId}/{formSectionId}",
  ]);
  stripStpRevisions(current);
  // Removing only these additions (and the microbial specification additions also in this contract) restores the previously approved contract.
  stripMicrobialTesting(current);
  stripSpecificationMicrobialTemplate(current);
  assert.equal(contractDigest(current), "8c11b59e53c09375328ce898ab3e6f96034990f0683a7125cef186fe62746961");
});

test("specification microbial template adds only the optional microbial template on specifications", () => {
  const current = beforePackingStyleHistory();
  stripCoaReportedTests(current);
  const schemas = object(object(current.components ?? null).schemas ?? null);
  for (const kind of ["Material", "Product"]) {
    const prefix = `DOMAIN.Entities.${kind}Specifications.`;
    for (const name of [`Create${kind}SpecificationRequest`, `Update${kind}SpecificationRequest`]) {
      const schema = object(schemas[prefix + name] ?? null);
      assert.deepEqual(object(object(schema.properties ?? null).microbialFormId ?? null), { type: "string", format: "uuid", nullable: true });
      assert.ok(!(Array.isArray(schema.required) && schema.required.includes("microbialFormId")));
    }
    assert.ok(object(object(schemas[`${prefix}${kind}SpecificationDto`] ?? null).properties ?? null).microbialForm);
  }
  checkCompatibility(hostConfig, policy, contractDigest(current));
  stripMicrobialTesting(current);
  stripSpecificationMicrobialTemplate(current);
  stripStpRevisions(current);
  assert.equal(contractDigest(current), "8c11b59e53c09375328ce898ab3e6f96034990f0683a7125cef186fe62746961");
});

test("microbial testing adds only its question types and specification limit paths", () => {
  const current = beforePackingStyleHistory();
  stripCoaReportedTests(current);
  const paths = object(current.paths ?? null);
  for (const subject of ["material", "product"])
    assert.deepEqual(Object.keys(object(paths[`/api/v1/${subject}-specifications/{id}/microbial-limits`] ?? null)).sort(), ["get", "put"]);
  const schemas = object(object(current.components ?? null).schemas ?? null);
  assert.deepEqual(object(schemas["DOMAIN.Entities.Forms.QuestionType"] ?? null).enum, Array.from({ length: 21 }, (_, index) => index));
  // The combined STP revisions + microbial testing contract of this release.
  const digest = contractDigest(current);
  assert.equal(digest, "d4e3613c13eac5db34e18c33c544e858c842696227c5fef0ff708f149e415abe");
  checkCompatibility(hostConfig, policy, digest);
  stripMicrobialTesting(current);
  assert.equal(contractDigest(current), "a4c38356a13b862fbec3ef7eb5f369b2c2acc8d4b6d3beb20d11a99a9875af05");
});

test("COA reported tests add only the specification override path, its schemas and two optional fields", () => {
  const current = beforePackingStyleHistory();
  const path = object(object(current.paths ?? null)["/api/v1/product-specifications/{id}/coa-reporting/{analysisType}"] ?? null);
  assert.deepEqual(Object.keys(path).sort(), ["get", "put"]);
  assert.equal(object(path.get ?? null).operationId, "GetProductSpecificationCoaReporting");
  assert.equal(object(path.put ?? null).operationId, "SaveProductSpecificationCoaReporting");
  const schemas = object(object(current.components ?? null).schemas ?? null);
  assert.deepEqual(object(object(schemas["DOMAIN.Entities.Forms.FormFieldDto"] ?? null).properties ?? null).reportOnCoa, { type: "boolean" });
  stripMaterialSamplingId(current);
  stripMaterialCoaReportedTests(current);
  const digest = contractDigest(current);
  assert.equal(digest, "0e720b0d14b7eaad942d0b6498811849e8048e96a5175861c9f578db4a2ad142");
  checkCompatibility(hostConfig, policy, digest);
  stripCoaReportedTests(current);
  assert.equal(contractDigest(current), "d4e3613c13eac5db34e18c33c544e858c842696227c5fef0ff708f149e415abe");
});

test("Material sampling id adds only the optional id on the material sampling DTO", () => {
  const current = beforePackingStyleHistory();
  const schemas = object(object(current.components ?? null).schemas ?? null);
  assert.equal(object(object(object(schemas["DOMAIN.Entities.MaterialSampling.MaterialSamplingDto"] ?? null).properties ?? null).id ?? null).format, "uuid");
  stripMaterialCoaReportedTests(current);
  const digest = contractDigest(current);
  assert.equal(digest, "2b5e639f83a018ec5f37af5b3142cd804eb1cbd9a657bd129dbe24ab69fe1e4b");
  checkCompatibility(hostConfig, policy, digest);
  stripMaterialSamplingId(current);
  assert.equal(contractDigest(current), "0e720b0d14b7eaad942d0b6498811849e8048e96a5175861c9f578db4a2ad142");
});

test("Material COA reported tests add only the material specification override path", () => {
  const current = beforePackingStyleHistory();
  const path = object(object(current.paths ?? null)["/api/v1/material-specifications/{id}/coa-reporting/{analysisType}"] ?? null);
  assert.deepEqual(Object.keys(path).sort(), ["get", "put"]);
  assert.equal(object(path.get ?? null).operationId, "GetMaterialSpecificationCoaReporting");
  assert.equal(object(path.put ?? null).operationId, "SaveMaterialSpecificationCoaReporting");
  stripMaterialSamplingId(current);
  const digest = contractDigest(current);
  assert.equal(digest, "26bbe4f6f2ab2f33a50693297e280f8eeab0c969abe1199be90811133e4b5f15");
  checkCompatibility(hostConfig, policy, digest);
  stripMaterialCoaReportedTests(current);
  assert.equal(contractDigest(current), "0e720b0d14b7eaad942d0b6498811849e8048e96a5175861c9f578db4a2ad142");
});

test("The merged material contract combines only the sampling id and the material COA path", () => {
  const current = beforePackingStyleHistory();
  const digest = contractDigest(current);
  assert.equal(digest, "4e8382b95b2b1e63c874b8e43cfb107969bddbd7fa5074d276fbe9bb38b3e116");
  checkCompatibility(hostConfig, policy, digest);
  stripMaterialSamplingId(current);
  stripMaterialCoaReportedTests(current);
  assert.equal(contractDigest(current), "0e720b0d14b7eaad942d0b6498811849e8048e96a5175861c9f578db4a2ad142");
});


const stockLotSchema = "DOMAIN.Entities.Materials.MaterialStockLotDto";
const stockLotFields = {
  "DOMAIN.Entities.Materials.MaterialPipelineStockDto": ["lots"],
  "DOMAIN.Entities.ProductionSchedules.ProductionScheduleProcurementDto": ["freeLots", "reservedLots"],
  "DOMAIN.Entities.ProductionSchedules.ProductionScheduleProcurementPackageDto": ["freeLots", "reservedLots"],
  "DOMAIN.Entities.Products.Production.UpcomingBatchMaterial": ["arNumber"],
  "DOMAIN.Entities.Requisitions.StockRequisitionMaterialOptionBatchDto": ["arNumber"],
};
const stockCorrectionSchemas = [
  "DOMAIN.Entities.StockAdjustments.StockAdjustmentLineDetailDto",
  "DOMAIN.Entities.StockAdjustments.StockDiscrepancyDto",
];

function stripStockLotFields(schemas: ObjectValue) {
  for (const [name, fields] of Object.entries(stockLotFields)) {
    const properties = object(object(schemas[name] ?? null).properties ?? null);
    for (const field of fields) delete properties[field];
  }
  delete schemas[stockLotSchema];
}

function beforeStockLotArNumbers() {
  const contract = beforeMaterialDisposal();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  for (const name of stockCorrectionSchemas) delete object(object(schemas[name] ?? null).properties ?? null).arNumber;
  stripStockLotFields(schemas);
  return contract;
}

function beforePackingStyleHistory() {
  const contract = beforeStockLotArNumbers();
  const paths = object(contract.paths ?? null);
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  for (const variant of ["production", "qa"]) delete paths[`/api/v1/product/{productId}/packing/history/${variant}`];
  const prefix = "DOMAIN.Entities.Products.";
  for (const name of ["ProductPackingRevisionDto", "ProductPackingRevisionUnit"]) delete schemas[prefix + name];
  const request = object(object(schemas[prefix + "CreateProductPacking"] ?? null).properties ?? null);
  delete request.changeReason;
  delete request.expectedRevisionNumber;
  delete object(object(schemas[prefix + "ProductPackingDto"] ?? null).properties ?? null).currentRevisionNumber;
  return contract;
}

test("packing style history adds two typed reads and preserves the preceding product contract", () => {
  const current = beforeStockLotArNumbers();
  const paths = object(current.paths ?? null);
  for (const variant of ["production", "qa"]) {
    const path = object(paths[`/api/v1/product/{productId}/packing/history/${variant}`] ?? null);
    assert.deepEqual(Object.keys(path), ["get"]);
    const responses = object(object(path.get ?? null).responses ?? null);
    const content = object(object(responses["200"] ?? null).content ?? null);
    const schema = object(object(content["application/json"] ?? null).schema ?? null);
    assert.deepEqual(schema, { type: "array", items: { $ref: "#/components/schemas/DOMAIN.Entities.Products.ProductPackingRevisionDto" } });
  }
  assert.equal(contractDigest(current), "8b9bf25c37b848ce87b91867518a1361c6b6b2c5043d2e5fcf6f0ab1576e111e");
  checkCompatibility(hostConfig, policy, contractDigest(current));
  assert.equal(contractDigest(beforePackingStyleHistory()), "4e8382b95b2b1e63c874b8e43cfb107969bddbd7fa5074d276fbe9bb38b3e116");
});

test("stock lot AR numbers add only optional lot details and AR references, preserving the reviewed contract", () => {
  const current = beforeMaterialDisposal();
  const schemas = object(object(current.components ?? null).schemas ?? null);
  assert.equal(contractDigest(current), "96452611445a5f74d20601a2c42b452addad79b93be595331daf91a5bfb9df46");
  checkCompatibility(hostConfig, policy, contractDigest(current));

  for (const name of stockCorrectionSchemas) {
    const properties = object(object(schemas[name] ?? null).properties ?? null);
    assert.deepEqual(properties.arNumber, { type: "string", nullable: true });
    delete properties.arNumber;
  }
  assert.equal(contractDigest(current), "17968747e8024711e02c394bf0a426c2c42d06d963fec5b24ed28cd79411af94");
  assert.deepEqual(object(object(schemas[stockLotSchema] ?? null).properties ?? null).arNumber, { type: "string", nullable: true });
  for (const [name, fields] of Object.entries(stockLotFields)) {
    const properties = object(object(schemas[name] ?? null).properties ?? null);
    for (const field of fields) {
      assert.deepEqual(properties[field], field === "arNumber"
        ? { type: "string", nullable: true }
        : { type: "array", items: { $ref: `#/components/schemas/${stockLotSchema}` }, nullable: true });
    }
  }
  stripStockLotFields(schemas);
  assert.equal(contractDigest(current), "8b9bf25c37b848ce87b91867518a1361c6b6b2c5043d2e5fcf6f0ab1576e111e");
});

const disposalSchemas = ["MaterialDisposalEvidence", "MaterialDisposalPage", "MaterialDisposalRow", "MaterialDisposalStatus", "RequestMaterialDisposal"];
function beforeMaterialDisposal() {
  const contract = beforeVendorDirectoryReports();
  const paths = object(contract.paths ?? null);
  for (const variant of ["raw", "packaging"]) {
    const start = `/api/v1/material-disposals/${variant}`;
    for (const suffix of ["", "/{id}/approve", "/{id}/reject", "/{id}/complete"]) delete paths[start + suffix];
  }
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  for (const name of disposalSchemas) delete schemas[`DOMAIN.Entities.Materials.Batch.${name}`];
  return contract;
}

test("material disposal adds distinct raw and packaging lifecycle operations", () => {
  const current = beforeVendorDirectoryReports();
  const paths = object(current.paths ?? null);
  for (const variant of ["raw", "packaging"]) {
    const start = `/api/v1/material-disposals/${variant}`;
    assert.deepEqual(Object.keys(object(paths[start] ?? null)).sort(), ["get", "post"]);
    for (const action of ["approve", "reject", "complete"])
      assert.deepEqual(Object.keys(object(paths[`${start}/{id}/${action}`] ?? null)), ["post"]);
  }
  assert.equal(contractDigest(beforeMaterialDisposal()), "96452611445a5f74d20601a2c42b452addad79b93be595331daf91a5bfb9df46");
  assert.equal(contractDigest(current), "f9a363fe820a348ea313b435ae82d41007d3999de9a241339a31152ca4f8660d");
  checkCompatibility(hostConfig, policy, contractDigest(current));
});

const vendorReportPaths = ["/api/v1/report/supplier-directory", "/api/v1/report/manufacturer-directory", "/api/v1/approved-vendor-list/current/print"];
const vendorReportSchemas = ["DOMAIN.Entities.Reports.Procurement.SupplierDirectoryRow", "DOMAIN.Entities.Reports.Procurement.ManufacturerDirectoryRow"];

function beforeVendorDirectoryReports() {
  const contract = beforeWhitePlaceboActorNames();
  const paths = object(contract.paths ?? null);
  for (const path of vendorReportPaths) delete paths[path];
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  for (const schema of vendorReportSchemas) delete schemas[schema];
  return contract;
}

test("the three vendor print reports extend the reviewed contract", () => {
  const contract = beforeWhitePlaceboActorNames();
  const paths = object(contract.paths ?? null);
  for (const path of vendorReportPaths) assert.deepEqual(Object.keys(object(paths[path] ?? null)), ["get"]);
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  for (const schema of vendorReportSchemas) assert.ok(schemas[schema]);
  assert.equal(contractDigest(beforeVendorDirectoryReports()), "f9a363fe820a348ea313b435ae82d41007d3999de9a241339a31152ca4f8660d");
  assert.equal(contractDigest(contract), "6611b88e07e1af32d788cbfefd1c971ff1f1c78dec670e848a69d0d54e0b3380");
  checkCompatibility(hostConfig, policy, contractDigest(contract));
});

function whitePlaceboPreparationSchema(contract: ReturnType<typeof object>) {
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  return object(schemas["DOMAIN.Entities.Materials.WhitePlacebo.WhitePlaceboPreparationDto"] ?? null);
}

function beforeWhitePlaceboActorNames() {
  const contract = beforeProductTestFormulaSelection();
  const properties = object(whitePlaceboPreparationSchema(contract).properties ?? null);
  delete properties.issuedByName;
  delete properties.recordedByName;
  return contract;
}

test("White Placebo preparation adds optional actor display names to the reviewed contract", () => {
  const contract = beforeProductTestFormulaSelection();
  const schema = whitePlaceboPreparationSchema(contract);
  const properties = object(schema.properties ?? null);
  for (const name of ["issuedByName", "recordedByName"]) {
    assert.deepEqual(properties[name], { type: "string", nullable: true });
    assert.ok(!Array.isArray(schema.required) || !schema.required.includes(name));
  }
  assert.equal(contractDigest(beforeWhitePlaceboActorNames()), "6611b88e07e1af32d788cbfefd1c971ff1f1c78dec670e848a69d0d54e0b3380");
  assert.equal(contractDigest(contract), "09f372d82e02b1c7063a2b59ef8819b79fbb505f9264e0a7138defc2df07e76a");
  checkCompatibility(hostConfig, policy, contractDigest(contract));
});

const adjustmentOptionsPage = "APP.Utils.Paginateable`1[[System.Collections.Generic.IEnumerable`1[[SHARED.CollectionItemDto, SHARED, Version=1.0.0.0, Culture=neutral, PublicKeyToken=null]], System.Private.CoreLib, Version=9.0.0.0, Culture=neutral, PublicKeyToken=7cec85d7bea7798e]]";

/**
 * The R&D rebuild replaces every R&D operation and schema, so the parts it replaced are kept beside the contract.
 * The only change outside R&D is the removed issue of trial requisitions, which trials now ask for themselves.
 */
// Read afresh each time: the reviews of earlier contracts take parts out of what they are given.
const beforeRnd = () => object(parse(gunzipSync(readFileSync("contracts/openapi/reviewed/before-rnd-rebuild.json.gz")).toString("utf8")));
function beforeRndRebuild() {
  const contract = beforeFgCustomerOrders(), before = beforeRnd();
  const paths = object(contract.paths ?? null), schemas = object(object(contract.components ?? null).schemas ?? null);
  for (const name of Object.keys(paths)) if (name.startsWith("/api/v1/rnd/")) delete paths[name];
  for (const name of Object.keys(schemas)) if (name.includes("Entities.Rnd")) delete schemas[name];
  Object.assign(paths, before.paths); Object.assign(schemas, before.schemas);
  object(schemas["DOMAIN.Entities.Notifications.NotificationType"] ?? null).enum = Array.from({ length: 33 }, (_value, index) => index);
  delete object(object(schemas["DOMAIN.Entities.Requisitions.RequisitionDto"] ?? null).properties ?? null).trial;
  delete schemas["DOMAIN.Entities.Requisitions.RequisitionTrialDto"];
  return contract;
}

/** Rejected approvals add two operations and the missing approval document read, their schemas, one optional date on the records, and the later notification types. */
function beforeApprovalRejections() {
  const contract = beforeRndRebuild();
  const paths = object(contract.paths ?? null);
  delete paths["/api/v1/approval/rejection/{modelType}/{modelId}"];
  delete paths["/api/v1/approval/resubmit/{modelType}/{modelId}"];
  delete paths["/api/v1/approval/required-documents"];
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  delete schemas["DOMAIN.Entities.Approvals.ApprovalRejectionDto"];
  delete schemas["DOMAIN.Entities.Approvals.ResubmitForApprovalRequest"];
  delete schemas["DOMAIN.Entities.Approvals.RequiredApprovalDto"];
  for (const schema of Object.values(schemas)) delete object(object(schema ?? null).properties ?? {}).approvalRejectedAt;
  delete object(object(schemas["DOMAIN.Entities.Approvals.ApprovalEntity"] ?? null).properties ?? null).parentId;
  object(schemas["DOMAIN.Entities.Notifications.NotificationType"] ?? null).enum = Array.from({ length: 22 }, (_value, index) => index);
  return contract;
}

function beforeCostingRevisionActions() {
  const contract = beforeApprovalRejections();
  const paths = object(contract.paths ?? null);
  delete object(paths["/api/v1/costing/price-lists/{id}"] ?? null).delete;
  delete paths["/api/v1/costing/price-lists/{id}/correction"];
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const properties = object(object(schemas["DOMAIN.Entities.Costing.CostingPriceListDetailDto"] ?? null).properties ?? null);
  delete properties.correctionOfId;
  delete properties.openCorrectionId;
  return contract;
}

function beforeWarehouseWorkflowChanges() {
  const contract = beforeCostingRevisionActions();
  const paths = object(contract.paths ?? null);
  delete paths["/api/v1/stock-adjustment/material-options"];
  const update = object(object(paths["/api/v1/approved-vendor-list/{id}"] ?? null).put ?? null);
  const responses = object(update.responses ?? null);
  delete responses["201"];
  delete responses["403"];
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  delete schemas[adjustmentOptionsPage];
  const summary = object(object(schemas["DOMAIN.Entities.ApprovedVendorLists.ApprovedVendorListSummaryDto"] ?? null).properties ?? null);
  const detail = object(object(schemas["DOMAIN.Entities.ApprovedVendorLists.ApprovedVendorListDto"] ?? null).properties ?? null);
  delete summary.correctionOfId;
  delete detail.correctionOfId;
  delete detail.followUpCorrectionId;
  delete detail.hasListInPreparation;
  return contract;
}

function beforeProductTestFormulaSelection() {
  const contract = beforeWarehouseWorkflowChanges();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const properties = object(object(schemas["DOMAIN.Entities.AnalyticalTestRequests.AnalyticalTestRequestDto"] ?? null).properties ?? null);
  delete properties.chemicalArdId;
  delete properties.worksheetFormulaDefinitions;
  return contract;
}

test("product test formula selection adds two optional worksheet fields", () => {
  const contract = beforeWarehouseWorkflowChanges();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const schema = object(schemas["DOMAIN.Entities.AnalyticalTestRequests.AnalyticalTestRequestDto"] ?? null);
  const properties = object(schema.properties ?? null);
  assert.deepEqual(properties.chemicalArdId, { type: "string", format: "uuid", nullable: true });
  assert.deepEqual(properties.worksheetFormulaDefinitions, { type: "object", nullable: true, additionalProperties: { type: "string", nullable: true } });
  assert.ok(!Array.isArray(schema.required) || !schema.required.some(name => name === "chemicalArdId" || name === "worksheetFormulaDefinitions"));
  assert.equal(contractDigest(beforeProductTestFormulaSelection()), "09f372d82e02b1c7063a2b59ef8819b79fbb505f9264e0a7138defc2df07e76a");
  assert.equal(contractDigest(contract), "9e35c3c31fa9ac0728d4e93cff4552045ee14c3baebbd04194ebaf6adb63c39c");
  checkCompatibility(hostConfig, policy, contractDigest(contract));
});

test("department-scoped adjustment choices and vendor corrections extend the typed contract", () => {
  const contract = beforeCostingRevisionActions();
  const paths = object(contract.paths ?? null);
  const options = object(object(paths["/api/v1/stock-adjustment/material-options"] ?? null).get ?? null);
  assert.ok(object(object(options.responses ?? null)["200"] ?? null).content);
  const update = object(object(paths["/api/v1/approved-vendor-list/{id}"] ?? null).put ?? null);
  assert.deepEqual(Object.keys(object(update.responses ?? null)).sort(), ["201", "204", "400", "403", "409"]);
  assert.equal(contractDigest(beforeWarehouseWorkflowChanges()), "9e35c3c31fa9ac0728d4e93cff4552045ee14c3baebbd04194ebaf6adb63c39c");
  checkCompatibility(hostConfig, policy, contractDigest(contract));
});

test("costing revision deletion and correction extend the typed contract", () => {
  const contract = beforeApprovalRejections();
  const paths = object(contract.paths ?? null);
  const resource = "/api/v1/costing/price-lists/{id}";
  const deletion = object(object(paths[resource] ?? null).delete ?? null);
  const correction = object(object(paths[resource + "/correction"] ?? null).post ?? null);
  assert.ok(object(deletion.responses ?? null)["204"]);
  assert.ok(object(object(correction.responses ?? null)["201"] ?? null).content);
  assert.equal(contractDigest(beforeCostingRevisionActions()), "e287f5480144e8a8113898947679424ac50f513ecf137071e5fa8980bf33690c");
  checkCompatibility(hostConfig, policy, contractDigest(contract));
});

test("rejected approvals can be read and sent for approval again", () => {
  const contract = beforeRndRebuild();
  const paths = object(contract.paths ?? null);
  const read = object(object(paths["/api/v1/approval/rejection/{modelType}/{modelId}"] ?? null).get ?? null);
  assert.ok(object(object(read.responses ?? null)["200"] ?? null).content);
  const send = object(object(paths["/api/v1/approval/resubmit/{modelType}/{modelId}"] ?? null).post ?? null);
  assert.ok(object(send.responses ?? null)["204"]);
  assert.equal(contractDigest(beforeApprovalRejections()), "fb0ce784ad19821d25c1a5eea1ee13c18c64f95f28bc5b4513548cac7e30af3d");
  checkCompatibility(hostConfig, policy, contractDigest(contract));
});

test("the R&D rebuild changes R&D, its alerts and the trial requisition only", () => {
  const contract = beforeStockTopUpNames(beforePackingDeviations());
  assert.equal(contractDigest(beforeRndRebuild()), "f748300fd086b1bdc0ac26b9d9078a0baae8df457de777115d0ff500cdbed3ea");
  const outside = Object.keys(object(beforeRnd().paths ?? null)).filter((name) => !name.startsWith("/api/v1/rnd/"));
  assert.deepEqual(outside, ["/api/v1/requisition/issue-trial-requisition/{requisitionId}"]);
  assert.equal(object(contract.paths ?? null)[outside[0] ?? ""], undefined);
  checkCompatibility(hostConfig, policy, contractDigest(contract));
});

/** Customer-held finished goods add the schedule batch plan, packing lists from a transfer note, and the customer on the FGTN. */
function beforeFgCustomerOrders() {
  const contract = beforePackingListRevisions();
  const paths = object(contract.paths ?? null), schemas = object(object(contract.components ?? null).schemas ?? null);
  delete paths["/api/v1/production-schedule/batch-plan"];
  for (const name of ["ScheduleBatchPlanRequest", "ScheduleBatchPlanLineRequest", "ScheduleBatchPlanLineDto"]) delete schemas[`DOMAIN.Entities.ProductionSchedules.${name}`];
  for (const name of Object.keys(paths)) if (name.startsWith("/api/v1/department-production-orders")) delete paths[name];
  for (const name of Object.keys(schemas)) if (/DepartmentOrder|DepartmentProductionOrder/.test(name)) delete schemas[name];
  return contract;
}

test("department production orders add the batch plan and the department order paths only", () => {
  const contract = beforeStockTopUpNames(beforePackingDeviations());
  assert.equal(contractDigest(beforeFgCustomerOrders()), "372e4adbef852d909bd54d1c543c89966b8c1d14f14f258164db07ff20309367");
  const paths = object(contract.paths ?? null);
  assert.ok(object(paths["/api/v1/production-schedule/batch-plan"] ?? null).post);
  assert.ok(object(paths["/api/v1/department-production-orders"] ?? null).post);
  checkCompatibility(hostConfig, policy, contractDigest(contract));
});

/** Manual top-up lines accept optional manufacturer and supplier names. */
const stockMigrationSchema = "DOMAIN.Entities.Materials.StockMigrations.";
const stockTopUpNameFields = ["manufacturerName", "supplierName"];
const notificationType = "DOMAIN.Entities.Notifications.NotificationType";
const approvalRoutingPath = "/api/v1/approval/requests/{modelType}/{modelId}/routing";
const approvalRoutingDto = "DOMAIN.Entities.Approvals.ApprovalRoutingDto";

function beforeRequestApprovalRouting(contract: ObjectValue) {
  delete object(contract.paths ?? null)[approvalRoutingPath];
  delete object(object(contract.components ?? null).schemas ?? null)[approvalRoutingDto];
  return contract;
}

function beforeApprovalRouting(contract: ObjectValue) {
  beforeRequestApprovalRouting(contract);
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const schema = object(schemas[notificationType] ?? null);
  if (!Array.isArray(schema.enum)) throw new Error("Notification enum is missing.");
  schema.enum = schema.enum.filter((value) => value !== 36);
  return contract;
}

function beforeStockTopUpNames(contract: ObjectValue) {
  beforeApprovalRouting(contract);
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const create = object(object(schemas[stockMigrationSchema + "CreateStockTopUpRequest"] ?? null).properties ?? null);
  object(object(create.lines ?? null).items ?? null).$ref = "#/components/schemas/" + stockMigrationSchema + "UpdateStockMigrationLineRequest";
  delete schemas[stockMigrationSchema + "CreateStockTopUpLineRequest"];
  const row = object(object(schemas[stockMigrationSchema + "StockMigrationLineDto"] ?? null).properties ?? null);
  for (const name of stockTopUpNameFields) delete row[name];
  return contract;
}

test("manual stock top-ups record optional manufacturer and supplier names", () => {
  const contract = beforeApprovalRouting(beforePackingDeviations());
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const create = object(object(schemas[stockMigrationSchema + "CreateStockTopUpRequest"] ?? null).properties ?? null);
  const request = object(schemas[stockMigrationSchema + "CreateStockTopUpLineRequest"] ?? null);
  const requestFields = object(request.properties ?? null);
  const row = object(object(schemas[stockMigrationSchema + "StockMigrationLineDto"] ?? null).properties ?? null);
  assert.equal(object(object(create.lines ?? null).items ?? null).$ref, "#/components/schemas/" + stockMigrationSchema + "CreateStockTopUpLineRequest");
  for (const name of stockTopUpNameFields) {
    assert.deepEqual(requestFields[name], { type: "string", maxLength: 500, minLength: 0, nullable: true });
    assert.ok(!Array.isArray(request.required) || !request.required.includes(name));
    assert.deepEqual(row[name], { type: "string", nullable: true });
  }
  checkCompatibility(hostConfig, policy, contractDigest(contract));
  assert.equal(contractDigest(beforeStockTopUpNames(contract)), "b8274c40713cc0f88dc1b39f1bfc1d4a4340530e2acaba460807e4eb8ad018b3");
});

test("approval assignment adds only the requester notification type", () => {
  const contract = beforeRequestApprovalRouting(beforePackingDeviations());
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  assert.deepEqual(object(schemas[notificationType] ?? null).enum, Array.from({ length: 37 }, (_item, index) => index));
  checkCompatibility(hostConfig, policy, contractDigest(contract));
  assert.equal(contractDigest(beforeApprovalRouting(contract)), "2b527c3bf1f89b3b63847274386b2fbf246a0499b8fce5d0d64daed6db8a2149");
});

test("the requester approval read adds only the routing operation and its response", () => {
  const contract = beforePackingDeviations();
  const operation = object(object(object(contract.paths ?? null)[approvalRoutingPath] ?? null).get ?? null);
  assert.equal(operation.operationId, "GetOwnApprovalRouting");
  checkCompatibility(hostConfig, policy, contractDigest(contract));
  assert.equal(contractDigest(beforeRequestApprovalRouting(contract)), "3a04b775cfecf54fc1b5cd92eb3a174a71d0a7b76067b1ad8a4c8fb019677f7a");
});

const revisionFields = ["cancelledAt", "cancellationReason", "revisionRequiredAt", "revisionRequiredByQuotationId", "revisionRequiredReason", "revisedAt", "revisionOfId", "revisionNumber"];
/** Packing list revisions add the revise operation and optional cancellation and revision fields on the packing list. */
function beforePackingListRevisions() {
  const contract = beforeStockTopUpNames(beforePackingDeviations());
  const paths = object(contract.paths ?? null), schemas = object(object(contract.components ?? null).schemas ?? null);
  delete paths["/api/v1/finished-goods/allocations/{id}/revise"];
  const properties = object(object(schemas["DOMAIN.Entities.ProductionOrders.AllocateProductionOrderDto"] ?? null).properties ?? null);
  for (const name of revisionFields) delete properties[name];
  return contract;
}

test("packing list revisions add the revise operation and optional packing list fields only", () => {
  const contract = beforeStockTopUpNames(beforePackingDeviations());
  assert.equal(contractDigest(beforePackingListRevisions()), "6d453c49aa75a733027affd614d0568beab2cc7f5e008030d47038489d6b37c7");
  const revise = object(object(object(contract.paths ?? null)["/api/v1/finished-goods/allocations/{id}/revise"] ?? null).post ?? null);
  assert.deepEqual(revise.tags, ["FinishedGoods"]);
  const dto = object(object(object(contract.components ?? null).schemas ?? null)["DOMAIN.Entities.ProductionOrders.AllocateProductionOrderDto"] ?? null);
  // Every addition is optional, so older readers are unaffected.
  assert.equal((dto.required as Json[] | undefined)?.some((name) => typeof name === "string" && revisionFields.includes(name)) ?? false, false);
  checkCompatibility(hostConfig, policy, contractDigest(contract));
});

/** COA output choices add four owned schemas and optional fields on the reported-tests DTOs and worksheet answers; no paths. */
/** The consolidated Price List Master adds optional read filters and optional department, division and history fields. */
function beforeConsolidatedPriceList() {
  const contract = beforeCommercialTransactions();
  const paths = object(contract.paths ?? null);
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const added: Record<string, readonly string[]> = {
    "/api/v1/costing/price-lists/products": ["departmentId"],
    "/api/v1/costing/price-lists/{id}/lines": ["departmentId", "division"],
  };
  for (const [path, names] of Object.entries(added)) {
    const get = object(object(paths[path] ?? null).get ?? null);
    const parameters = (get.parameters as Json[] | undefined) ?? [];
    for (const name of names) assert.ok(parameters.some((item) => object(item).name === name && object(item).in === "query"), `${path} ${name}`);
    get.parameters = parameters.filter((item) => !names.includes(String(object(item).name)) || object(item).in !== "query");
  }
  const fields: Record<string, readonly string[]> = {
    "DOMAIN.Entities.Costing.CostingPackingOptionDto": ["departmentId", "departmentName", "division"],
    "DOMAIN.Entities.Costing.CostingPriceListLineDto": ["departmentId", "departmentName", "productDivision"],
    "DOMAIN.Entities.Costing.CostingPriceListPageDto": ["hasDivisionHistory", "openDivisionRevisionId"],
  };
  for (const [schema, names] of Object.entries(fields)) {
    const properties = object(object(schemas[schema] ?? null).properties ?? null);
    for (const name of names) { assert.ok(properties[name], `${schema}.${name}`); delete properties[name]; }
  }
  return contract;
}

test("the consolidated Price List Master adds only optional filters and fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeCommercialTransactions()));
  assert.equal(contractDigest(beforeConsolidatedPriceList()), "5b5c9822fa8fd8790c5a74c8d1c542a6aac8b41b6ba11d3492ceae6570690c46");
});

/** An approver's return of a price list adds one operation, its request and one optional detail field. */
function beforePriceListApprovalReturn() {
  const contract = beforeConsolidatedPriceList();
  const paths = object(contract.paths ?? null);
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const path = "/api/v1/costing/price-lists/{id}/return";
  const request = "DOMAIN.Entities.Costing.ReturnCostingPriceListRequest";
  const detail = object(object(schemas["DOMAIN.Entities.Costing.CostingPriceListDetailDto"] ?? null).properties ?? null);
  assert.deepEqual(Object.keys(object(paths[path] ?? null)), ["post"]);
  assert.ok(schemas[request]); assert.ok(detail.canReturnFromApproval);
  delete paths[path]; delete schemas[request]; delete detail.canReturnFromApproval;
  return contract;
}

test("price-list return at approval adds only its operation, request and detail field", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeConsolidatedPriceList()));
  assert.equal(contractDigest(beforePriceListApprovalReturn()), "8a6e9f58b19afcdce50e8d7b3ccac453957e94231ed43e496655177f4d75bb6f");
});

/** COA formula revisions add one owned schema and two optional fields on the reported-tests field DTO; no paths. */
function beforeCoaFormulaRevisions() {
  const contract = beforePriceListApprovalReturn();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  assert.ok(schemas["DOMAIN.Entities.Forms.CoaPendingFormulaRevisionDto"]);
  delete schemas["DOMAIN.Entities.Forms.CoaPendingFormulaRevisionDto"];
  const properties = object(object(schemas["DOMAIN.Entities.Forms.CoaReportingFieldDto"] ?? null).properties ?? null);
  for (const field of ["outputsRevision", "pendingRevision"]) { assert.ok(properties[field], field); delete properties[field]; }
  return contract;
}

test("COA formula revisions add only the pending revision schema and two optional fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforePriceListApprovalReturn()));
  assert.equal(contractDigest(beforeCoaFormulaRevisions()), "c5eed9a4e470f7fa6339e13501d6a153c9254e243e9586ae4aa4e66890930d8f");
});

function beforeCoaOutputChoices() {
  const contract = beforeCoaFormulaRevisions();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const forms = "DOMAIN.Entities.Forms.";
  for (const name of ["CoaOutputChoiceDto", "CoaOutputChoiceRequest", "CoaOutputOptionDto", "CoaUnitConversion"]) {
    assert.ok(schemas[forms + name], name);
    delete schemas[forms + name];
  }
  for (const [schema, fields] of [["CoaReportingFieldDto", ["outputs", "outputsError", "outputChoice"]], ["SaveCoaReportingRequest", ["outputs"]],
    ["FormResponseDto", ["coaOutputChoice"]]] as const) {
    const properties = object(object(schemas[forms + schema] ?? null).properties ?? null);
    for (const field of fields) { assert.ok(properties[field], schema + "." + field); delete properties[field]; }
  }
  return contract;
}

/** Packing investigations add four production operations and two schemas; pending certificates add three worksheet returns. */
function beforePackingDeviations() {
  const contract = beforeCoaOutputChoices();
  const paths = object(contract.paths ?? null);
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const prefix = "/api/v1/production-schedule/packing-deviations";
  for (const suffix of ["/batch/{batchId}", "/{id}", "/{id}/approve", "/{id}/reject"]) {
    assert.deepEqual(Object.keys(object(paths[prefix + suffix] ?? null)), [suffix.endsWith("}") ? "get" : "post"]);
    delete paths[prefix + suffix];
  }
  for (const kind of ["product", "raw-material", "packaging-material"]) {
    const path = "/api/v1/pending-certificates/{responseId}/" + kind + "/worksheet-return";
    assert.deepEqual(Object.keys(object(paths[path] ?? null)), ["post"]);
    delete paths[path];
  }
  for (const name of ["PackingDeviationDto", "PackingDeviationDecision"]) delete schemas["DOMAIN.Entities.ProductionSchedules.Packing." + name];
  return contract;
}

test("COA output choices add only owned schemas and optional fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeCoaFormulaRevisions()));
  assert.equal(contractDigest(beforeCoaOutputChoices()), "a8ca0d17444eed9d131b502a79f6ea170a33354f210f2dda712972bed0ac5bab");
});

test("packing investigations and worksheet returns add seven operations and two schemas", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeCoaOutputChoices()));
  assert.equal(contractDigest(beforePackingDeviations()), "caefdeca776ebf9a3c5afd00689b9b9e538e384321bab8b2b95b2b66261293c2");
});

/** Commercial transactions add seven operations on six paths, their owned schemas and the optional packing-list code. */
function beforeCommercialTransactions() {
  const contract = beforeCommercialDocuments();
  const paths = object(contract.paths ?? null);
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const names = Object.keys(paths).filter((name) => name.startsWith("/api/v1/commercial-transactions"));
  assert.equal(names.length, 6);
  for (const name of names) delete paths[name];
  const owned = Object.keys(schemas).filter((name) => name.includes("DOMAIN.Entities.CommercialTransactions."));
  assert.equal(owned.length, 16);
  for (const name of owned) delete schemas[name];
  const allocation = object(object(schemas["DOMAIN.Entities.ProductionOrders.AllocateProductionOrderDto"] ?? null).properties ?? null);
  assert.ok(allocation.code); delete allocation.code;
  return contract;
}

test("commercial transactions add only their operations, schemas and the packing-list code", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeCommercialDocuments()));
  assert.equal(contractDigest(beforeCommercialTransactions()), "3338cb5c1c7d58ba0dcbe193c9ac8a2a966cf092e3e3893f74d00d76c7261be6");
});

/**
 * The PFI, invoice, customer PO and approval steps add seven operations, four requests, four later statuses and optional fields,
 * and the approver's name on price-list rows.
 */
function beforeCommercialDocuments() {
  const contract = beforeCrmQuotations();
  const paths = object(contract.paths ?? null);
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const root = "/api/v1/commercial-transactions";
  for (const name of ["/{id}/pfi", "/{id}/invoice", "/{id}/send-pfi", "/{id}/customer-po", "/{id}/approve", "/{id}/reject", "/customer-orders"]) {
    assert.ok(paths[root + name], name); delete paths[root + name];
  }
  const prefix = "DOMAIN.Entities.CommercialTransactions.";
  for (const name of ["CommercialTransactionStepRequest", "RecordCustomerPoRequest", "CustomerPoLineRequest", "DecideCommercialTransactionRequest"]) {
    assert.ok(schemas[prefix + name], name); delete schemas[prefix + name];
  }
  const status = object(schemas[`${prefix}CommercialTransactionStatus`] ?? null);
  assert.deepEqual(status.enum, [0, 1, 2, 3, 4, 5]); status.enum = [0, 1];
  const summary = ["pfiCode", "invoiceCode", "pfiSentAt", "customerPoNumber", "customerPoDate", "approvedAt", "rejectedAt", "rejectionReason"];
  const fields: Record<string, readonly string[]> = {
    [`${prefix}CommercialTransactionSummaryDto`]: summary,
    [`${prefix}CommercialTransactionDetailDto`]: [...summary, "customerAddress", "customerEmail", "customerPhone", "pfiGeneratedAt", "pfiGeneratedBy",
      "invoiceGeneratedAt", "invoiceGeneratedBy", "pfiSentBy", "customerPoAttachmentId", "customerPoAttachmentName", "customerPoAttachmentLink",
      "customerPoNotes", "attachments", "customerPoReconciledAt", "customerPoReconciledBy"],
    [`${prefix}CommercialLineDto`]: ["lineId"],
    "DOMAIN.Entities.Costing.CostingPriceListSummaryDto": ["approvedByName"],
    "DOMAIN.Entities.Costing.CostingPriceListDetailDto": ["approvedByName"],
  };
  for (const [schema, names] of Object.entries(fields)) {
    const properties = object(object(schemas[schema] ?? null).properties ?? null);
    for (const name of names) { assert.ok(properties[name], `${schema}.${name}`); delete properties[name]; }
  }
  return contract;
}

test("the PFI, invoice and customer PO steps add only their operations, requests, statuses and optional fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeCrmQuotations()));
  assert.equal(contractDigest(beforeCommercialDocuments()), "33d472b5910fbe38fd3fb1af46df744a032682e91c6f3d86232a02a10c2a04ae");
});

/** CRM quotations and production orders add seven /api/v1/crm paths and the eleven CRM schemas with their page. */
function beforeCrmQuotations() {
  const contract = beforeFgtnReceipt();
  const paths = object(contract.paths ?? null);
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const names = Object.keys(paths).filter((name) => name.startsWith("/api/v1/crm/"));
  assert.equal(names.length, 7);
  for (const name of names) delete paths[name];
  const owned = Object.keys(schemas).filter((name) => /DOMAIN\.Entities\.Customers\.(Crm|SaveCrm)/.test(name) && !name.startsWith("APP.Utils."));
  assert.equal(owned.length, 11);
  for (const name of owned) delete schemas[name];
  const page = Object.keys(schemas).filter((name) => name.startsWith("APP.Utils.Paginateable`1") && name.includes("CrmQuotationRowDto"));
  assert.equal(page.length, 1);
  for (const name of page) delete schemas[name];
  return contract;
}

test("CRM quotations add only their seven paths and schemas", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFgtnReceipt()));
  assert.equal(contractDigest(beforeCrmQuotations()), "7f8ecb8e63bd71a858beb547209799e669813ade0092bf1e66fdb8a890a27a91");
});

/**
 * Customer packing lists per department and Loading, Batch Substitution, Waybills & Delivery add the request picker, the
 * nine shipping paths and their schemas, the customer and department filters on the packing list read, optional fields on
 * the packing list request and response, and the edit operation's new description.
 */
function beforePackingAndShipping() {
  const contract = beforeRepackaging();
  const paths = object(contract.paths ?? null);
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const added = ["/api/v1/production-orders/allocate/requests", ...Object.keys(paths).filter((name) => name.startsWith("/api/v1/shipping/"))];
  assert.equal(added.length, 11);
  const requests = object(object(paths["/api/v1/production-orders/allocate/requests"] ?? null).get ?? null);
  assert.ok(((requests.parameters as Json[] | undefined) ?? []).some((parameter) => object(parameter).name === "packingListId"));
  for (const name of added) delete paths[name];
  const list = object(object(paths["/api/v1/production-orders/allocate"] ?? null).get ?? null);
  const parameters = (list.parameters as Json[] | undefined) ?? [];
  list.parameters = parameters.filter((parameter) => !["customerId", "departmentId"].includes(String(object(parameter).name)));
  assert.equal((list.parameters as Json[]).length, parameters.length - 2);
  const edit = object(object(paths["/api/v1/production-orders/allocate/{allocateProductionOrderId}"] ?? null).put ?? null);
  edit.summary = "Changes a packing list that is still waiting for approval; approval starts again";
  const names = Object.keys(schemas).filter((name) => name.startsWith("DOMAIN.Entities.Shipping.") || name.startsWith("APP.Services.FinishedGoods.PackingList")
    || /^APP\.Utils\.Paginateable`1\[\[.*DOMAIN\.Entities\.Shipping\./.test(name));
  assert.equal(names.length, 29);
  for (const name of names) delete schemas[name];
  const fields: Record<string, string[]> = {
    "DOMAIN.Entities.ProductionOrders.AllocateProductionOrderDto": ["departmentId", "departmentName", "departmentProductionOrderId", "departmentProductionOrderCode",
      "packingDate", "notes", "submittedAt", "totalPacks", "commercialTransactionCode"],
    "DOMAIN.Entities.ProductionOrders.AllocateProductionOrderRequest": ["departmentId", "departmentProductionOrderId", "packingDate", "notes", "submit"],
  };
  for (const [name, extra] of Object.entries(fields)) {
    const properties = object(object(schemas[name] ?? null).properties ?? null);
    for (const field of extra) { assert.ok(properties[field], `${name}.${field}`); delete properties[field]; }
  }
  return contract;
}

test("packing lists per department and shipping add only their paths, filters and fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeRepackaging()));
  assert.equal(contractDigest(beforePackingAndShipping()), "9ff2e3fabbf5c93a7e68f5c93c515b6d700d05772b6926a926086356633e3c7d");
});

/** The FGTN receipt adds the Adjust operation, its request and adjustment schemas, and optional count and disposition fields. */
function beforeFgtnReceipt() {
  const contract = beforePackingAndShipping();
  const paths = object(contract.paths ?? null);
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const receipt = "/api/v1/production-schedule/finished-goods-transfer-note/{id}/receipt";
  assert.ok(paths[receipt]);
  delete paths[receipt];
  for (const name of ["DOMAIN.Entities.FinishedGoods.FinishedGoodsReceiptAdjustmentDto", "DOMAIN.Entities.ProductionSchedules.AdjustTransferNoteReceiptRequest"]) {
    assert.ok(schemas[name]);
    delete schemas[name];
  }
  const fields: Record<string, string[]> = {
    "DOMAIN.Entities.Materials.Batch.ApprovedProductStockDto": ["quarantinedAtReceipt"],
    "DOMAIN.Entities.Materials.Batch.FinishedGoodsTransferNoteDto": ["physicalCount", "quarantinedAtReceipt", "damagedAtReceipt", "rejectedAtReceipt", "acceptedAt", "receivedByName", "departmentName", "receiptAdjustments"],
    "DOMAIN.Entities.ProductionSchedules.ApproveTransferNoteRequest": ["physicalCount", "quarantined", "damaged", "rejected"],
  };
  for (const [name, added] of Object.entries(fields)) {
    const properties = object(object(schemas[name] ?? null).properties ?? null);
    for (const field of added) { assert.ok(properties[field], `${name}.${field}`); delete properties[field]; }
  }
  return contract;
}

test("the FGTN receipt adds only Adjust, its schemas and optional count fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforePackingAndShipping()));
  assert.equal(contractDigest(beforeFgtnReceipt()), "07e05d2187c2d9c8796df7d9cb6a8bf2261c205002310df4ba78d7b991a5834b");
});

/**
 * Repackaging returned shippers, damage at loading, and approving the documents before they go to the customer add four paths,
 * two transfer note filters, a recall department filter, their schemas and optional fields. Two parts are replaced: sending the PFI takes its own request,
 * and approving a transfer note takes shippers without a label in place of quarantined and rejected packs.
 */
function beforeRepackaging() {
  const contract = beforeBatchRequests();
  const paths = object(contract.paths ?? null);
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const propertiesOf = (name: string) => object(object(schemas[name] ?? null).properties ?? null);
  for (const name of ["/api/v1/finished-goods-repackaging", "/api/v1/finished-goods-repackaging/{id}",
    "/api/v1/production-schedule/finished-goods-transfer-note/{id}/return", "/api/v1/commercial-transactions/{id}/recost", "/api/v1/shipping/loading-records/{id}/unload"]) {
    assert.ok(paths[name], name);
    delete paths[name];
  }
  const notes = object(object(paths["/api/v1/production-schedule/finished-goods-transfer-note"] ?? null).get ?? null);
  const parameters = (notes.parameters as Json[] | undefined) ?? [];
  notes.parameters = parameters.filter((parameter) => !["productDepartmentId", "returned"].includes(String(object(parameter).name)));
  assert.equal((notes.parameters as Json[]).length, parameters.length - 2);
  const recalls = object(object(paths["/api/v1/finished-goods/recalls"] ?? null).get ?? null);
  const recallFilters = (recalls.parameters as Json[] | undefined) ?? [];
  recalls.parameters = recallFilters.filter((parameter) => object(parameter).name !== "departmentId");
  assert.equal((recalls.parameters as Json[]).length, recallFilters.length - 1);
  const send = object(object(paths["/api/v1/commercial-transactions/{id}/send-pfi"] ?? null).post ?? null);
  send.summary = "\"Send PFI\" to the customer.";
  for (const content of Object.values(object(object(send.requestBody ?? null).content ?? null)))
    object(content).schema = { $ref: "#/components/schemas/DOMAIN.Entities.CommercialTransactions.CommercialTransactionStepRequest" };
  const ready = object(object(paths["/api/v1/shipping/ready-for-loading"] ?? null).get ?? null);
  ready.summary = "Approved commercial transactions with packs still to load.";
  const names = Object.keys(schemas).filter((name) => /FinishedGoodsRepackaging(Dto|MaterialDto|NoteDto|Source)(,|$)/.test(name)
    || /\.(ReturnTransferNoteRequest|LoadingReplacementRequest|UnloadRequest|OwedPacksDto|ReplacementStockDto|CommercialTransactionRevisionDto|SendCommercialTransactionPfiRequest)$/.test(name));
  assert.equal(names.length, 12);
  for (const name of names) delete schemas[name];
  object(schemas["DOMAIN.Entities.CommercialTransactions.CommercialTransactionStatus"] ?? null).enum = [0, 1, 2, 3, 4, 5];
  const fields: Record<string, string[]> = {
    "DOMAIN.Entities.CommercialTransactions.CommercialTransactionDetailDto": ["documentsApprovedAt", "revisionNumber", "pfiSentTo", "revisions"],
    "DOMAIN.Entities.CommercialTransactions.CommercialTransactionSummaryDto": ["documentsApprovedAt", "revisionNumber"],
    "DOMAIN.Entities.CommercialTransactions.CommercialTransactionPackingListDto": ["awaitingApproval"],
    "DOMAIN.Entities.FinishedGoods.FinishedGoodsReceiptAdjustmentDto": ["previousNoLabel", "noLabel"],
    "DOMAIN.Entities.Materials.Batch.CreateFinishedGoodsTransferNoteRequest": ["repackagingId"],
    "DOMAIN.Entities.Materials.Batch.FinishedGoodsTransferNoteDto": ["noLabelAtReceipt", "repackagingId", "repackagingCode", "returnedAt", "returnedByName", "returnReason"],
    "DOMAIN.Entities.ProductionOrders.AllocateProductionOrderDto": ["customerPoMatched"],
    "DOMAIN.Entities.ProductionSchedules.AdjustTransferNoteReceiptRequest": ["noLabel"],
    "DOMAIN.Entities.ProductionSchedules.ApproveTransferNoteRequest": ["noLabel"],
    "DOMAIN.Entities.ProductionSchedules.CreateProductionExtraPacking": ["repackagingId"],
    "DOMAIN.Entities.Shipping.CreateLoadingRecordLine": ["damagedPacks", "damageNotes"],
    "DOMAIN.Entities.Shipping.CreateLoadingRecordRequest": ["replacements"],
    "DOMAIN.Entities.Shipping.LoadingRecordLineDto": ["damagedPacks", "isReplacement"],
    "DOMAIN.Entities.Shipping.ReadyForLoadingDto": ["owed", "stock", "orderApproved"],
    "DOMAIN.Entities.Shipping.LoadingRecordDto": ["orderApproved", "dispatched"],
  };
  for (const [name, added] of Object.entries(fields)) {
    const properties = propertiesOf(name);
    for (const field of added) { assert.ok(properties[field], `${name}.${field}`); delete properties[field]; }
  }
  const approve = propertiesOf("DOMAIN.Entities.ProductionSchedules.ApproveTransferNoteRequest");
  for (const field of ["quarantined", "rejected"]) { assert.equal(approve[field], undefined); approve[field] = { type: "number", format: "double" }; }
  return contract;
}

test("repackaging and document approval change only their paths, requests and fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeBatchRequests()));
  assert.equal(contractDigest(beforeRepackaging()), "2ebb09c6e5ada722fdb3cdeebaaf14a403a0388dc6e5dc280ba66f9b138b2581");
});

/** Finding the bulk test of a finished test's batch adds one optional filter to the analytical test request list. */
function beforeBatchRequests() {
  const contract = beforeFinishedGoodsDashboard();
  const list = object(object(object(contract.paths ?? null)["/api/v1/qa/analytical-tests"] ?? null).get ?? null);
  const parameters = (list.parameters as Json[] | undefined) ?? [];
  list.parameters = parameters.filter((parameter) => object(parameter).name !== "batchManufacturingRecordId");
  assert.equal((list.parameters as Json[]).length, parameters.length - 1);
  return contract;
}

test("the batch filter adds only one optional parameter to the analytical test request list", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinishedGoodsDashboard()));
  assert.equal(contractDigest(beforeBatchRequests()), "088aaa372145593c331d78175cfd4f16cb0ba55a30265d4e0d7d6abc4142fa57");
});

/** The finished goods dashboard and the monthly transfers by department add two reads and their schemas; the bin card gains an optional batch. */
function beforeFinishedGoodsDashboard() {
  const contract = beforeDocumentSigners();
  const paths = object(contract.paths ?? null);
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  for (const name of ["finished-goods-dashboard", "finished-goods-transfers-by-department"]) {
    assert.ok(paths[`/api/v1/report/${name}`]);
    delete paths[`/api/v1/report/${name}`];
  }
  for (const name of ["FinishedGoodsDashboardDto", "FinishedGoodsDepartmentStockDto", "FinishedGoodsDepartmentTransferDto", "FinishedGoodsTransfersByDepartmentReportDto", "FinishedGoodsReportCustomerDto", "FinishedGoodsDepartmentMonthDto", "FinishedGoodsCustomerLoadingDto", "FinishedGoodsMonthSection", "FinishedGoodsMonthRowDto", "FinishedGoodsCustomerPacksDto"]) {
    assert.ok(schemas[`DOMAIN.Entities.Reports.FinishedGoodsTransferNotes.${name}`]);
    delete schemas[`DOMAIN.Entities.Reports.FinishedGoodsTransferNotes.${name}`];
  }
  const card = object(object(paths["/api/v1/warehouse/bincardinformation/{productId}/product"] ?? null).get ?? null);
  const parameters = (card.parameters as Json[] | undefined) ?? [];
  assert.equal(parameters.filter((parameter) => object(parameter).name === "batchId" && object(parameter).required !== true).length, 1);
  card.parameters = parameters.filter((parameter) => object(parameter).name !== "batchId");
  delete card.summary;
  return contract;
}

test("the finished goods dashboard adds only its two reads, their schemas and one optional bin card filter", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeDocumentSigners()));
  assert.equal(contractDigest(beforeFinishedGoodsDashboard()), "ffd6aadaad3cb29db70ac2d021c2c8b116fe3473eb39ea489a8df29c1a3913c4");
});

/** The PFI and invoice print shippers, terms of payment and the people who signed; the customer orders list gives the customer's email. */
function beforeDocumentSigners() {
  const contract = beforePrintedDocumentSigners();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const added: Record<string, readonly string[]> = {
    "DOMAIN.Entities.CommercialTransactions.CommercialLineDto": ["packsPerShipper"],
    "DOMAIN.Entities.CommercialTransactions.CommercialTransactionSummaryDto": ["customerEmail"],
    "DOMAIN.Entities.CommercialTransactions.CommercialTransactionDetailDto": ["paymentTerms", "pfiSigners", "invoiceSigners"],
    "DOMAIN.Entities.CommercialTransactions.CommercialTransactionPackingListDto": ["signers"],
    "DOMAIN.Entities.RndTrialBatches.RndSignatureDto": ["signature"],
  };
  for (const [name, properties] of Object.entries(added)) {
    const shape = object(object(schemas[name] ?? null).properties ?? null);
    for (const property of properties) { assert.ok(shape[property]); delete shape[property]; }
  }
  for (const name of ["DocumentSignerDto", "DocumentSignerRole"]) {
    assert.ok(schemas[`DOMAIN.Entities.Reviews.${name}`]);
    delete schemas[`DOMAIN.Entities.Reviews.${name}`];
  }
  return contract;
}

test("the PFI and invoice details add only optional fields and the signer schemas", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforePrintedDocumentSigners()));
  assert.equal(contractDigest(beforeDocumentSigners()), "c3eee5b00efb1d7a9cb2b0a0235a660b04f3f6761153bc0b5cc356f700343237");
});

/** Every other printed document names the people who signed it, and one customer's invoices can be read for a year or a month. */
function beforePrintedDocumentSigners() {
  const contract = beforeProcedureAtrs();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  for (const name of ["Checklists.ChecklistDto", "FinishedGoods.FinishedGoodsRecallDetailDto", "Grns.GrnDto", "Materials.Batch.FinishedGoodsTransferNoteDto", "Materials.MaterialReturnNoteDto", "ProductionOrders.DepartmentProductionOrderDto",
    "Products.ProductDto", "ProformaInvoices.ProformaInvoiceDto", "RndDocuments.RndDocumentDto", "Shipments.ShipmentDocumentDto", "Shipments.ShipmentInvoiceDto", "Shipping.ShipmentWaybillDto"]) {
    const shape = object(object(schemas[`DOMAIN.Entities.${name}`] ?? null).properties ?? null);
    assert.ok(shape.signers, name); delete shape.signers;
  }
  const paths = object(contract.paths ?? null);
  assert.ok(paths["/api/v1/report/customer-invoices"]); delete paths["/api/v1/report/customer-invoices"];
  for (const name of ["CustomerInvoicesReportDto", "CustomerInvoiceRowDto"]) {
    assert.ok(schemas[`DOMAIN.Entities.Reports.${name}`]); delete schemas[`DOMAIN.Entities.Reports.${name}`];
  }
  return contract;
}

test("signers on printed documents and the customer invoice report add only optional fields, one read and its schemas", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeProcedureAtrs()));
  assert.equal(contractDigest(beforePrintedDocumentSigners()), "e35f84bc7a8149f0ded5122cf6dc5b64030bac33d590355c836bc70d24eb6b30");
});

/** Copying a procedure reads the receiving product's own ATRs and can ask QC for a missing one, which has its own notification kind. */
function beforeProcedureAtrs() {
  const contract = beforeLandedCosts();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  for (const name of ["procedure-atr-matches", "procedure-atr-requests"].map((name) => `/api/v1/product/{productId}/${name}`)) { assert.ok(paths[name]); delete paths[name]; }
  for (const name of ["ProcedureAtrMatchDto", "ProcedureAtrMatchStatus", "RequestProcedureAtrRequest"].map((name) => `DOMAIN.Entities.Routes.${name}`)) { assert.ok(schemas[name]); delete schemas[name]; }
  const kinds = object(schemas["DOMAIN.Entities.Notifications.NotificationType"] ?? null);
  const values = kinds.enum as Json[];
  assert.ok(values.includes(37)); kinds.enum = values.filter((value) => value !== 37);
  return contract;
}

test("a procedure copy adds only the ATR read, the request to QC, their schemas and one notification kind", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeLandedCosts()));
  assert.equal(contractDigest(beforeProcedureAtrs()), "5acd6af5954bd63846a97cfcfb7a78fb729e8c9fbf4945ac88f35c1154dcef12");
});

/** Landed costs add their own paths and schemas, and when a billing sheet charge was added and whether it is a top-up. */
function beforeLandedCosts() {
  const contract = beforeCreditNotes();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const root = "/api/v1/costing/";
  for (const name of ["landed-costs", "landed-costs/pending", "landed-costs/preview", "landed-costs/{id}", "landed-costs/{id}/top-ups", "landed-costs/{id}/cancel", "material-batch-costs", "free-zones-rates"]) {
    assert.ok(paths[root + name]); delete paths[root + name];
  }
  const owned = Object.keys(schemas).filter((name) => /DOMAIN\.Entities\.Costing\.(\w*LandedCost\w*|MaterialBatchCostDto|\w*FreeZonesRate\w*|ConsignmentMode)\b/.test(name));
  assert.equal(owned.length, 17); for (const name of owned) delete schemas[name];
  let charges = 0;
  for (const [name, schema] of Object.entries(schemas)) {
    if (!/\.BillingSheetCharge(Dto)?$/.test(name)) continue;
    const fields = object(object(schema).properties ?? null);
    assert.ok(fields.addedAt && fields.isTopUp); delete fields.addedAt; delete fields.isTopUp; charges += 1;
  }
  assert.ok(charges > 0);
  return contract;
}

test("landed costs add only their own operations and schemas and the top-up marker on billing sheet charges", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeCreditNotes()));
  assert.equal(contractDigest(beforeLandedCosts()), "772240efd1cf65bee403569c36337b4b190ae59acf9bb8343983ae9fe7f40e3d");
});

/** Credit notes add their own paths and schemas and change nothing else. */
function beforeCreditNotes() {
  const contract = beforeMaterialSchedule();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  for (const name of ["", "/sold-batches", "/{id}", "/{id}/approve", "/{id}/reject", "/{id}/cancel"].map((name) => `/api/v1/costing/credit-notes${name}`)) { assert.ok(paths[name]); delete paths[name]; }
  const owned = Object.keys(schemas).filter((name) => /DOMAIN\.Entities\.Costing\.(\w*CreditNote\w*|SoldBatchDto)\b/.test(name));
  assert.equal(owned.length, 13); for (const name of owned) delete schemas[name];
  return contract;
}

test("credit notes add only their own operations and schemas", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeMaterialSchedule()));
  assert.equal(contractDigest(beforeCreditNotes()), "0d6406ad60ee339747f0e480fca4c96087bc1c8e9e9ce8680179dc42825a9766");
});

/** The Material Cost Schedule adds one path and its schemas, the Local mode and the local marker of an invoice waiting to be costed. */
function beforeMaterialSchedule() {
  const contract = beforeProductSchedule();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const path = "/api/v1/costing/material-cost-schedule"; assert.ok(paths[path]); delete paths[path];
  const owned = Object.keys(schemas).filter((name) => /DOMAIN\.Entities\.Costing\.MaterialCostSchedule\w*$/.test(name));
  assert.equal(owned.length, 3); for (const name of owned) delete schemas[name];
  const mode = object(schemas["DOMAIN.Entities.Costing.ConsignmentMode"] ?? null);
  assert.deepEqual(mode.enum, [0, 1, 2]); mode.enum = [0, 1];
  const pending = object(object(schemas["DOMAIN.Entities.Costing.LandedCostPendingDto"] ?? null).properties ?? null);
  assert.ok(pending.local); delete pending.local;
  return contract;
}

test("the Material Cost Schedule adds only its own operation, its schemas and local costing", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeProductSchedule()));
  assert.equal(contractDigest(beforeMaterialSchedule()), "1981fd8ed35217c307b4ca56825f83a189403d0a5e771754b78a4dd42c20a2af");
});

/** The Product Costing Schedule adds one path and its schemas and changes nothing else. */
function beforeProductSchedule() {
  const contract = beforeSaveOnly();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const path = "/api/v1/costing/product-costing-schedule"; assert.ok(paths[path]); delete paths[path];
  const owned = Object.keys(schemas).filter((name) => /DOMAIN\.Entities\.Costing\.ProductCosting\w+$/.test(name));
  assert.equal(owned.length, 4); for (const name of owned) delete schemas[name];
  return contract;
}

test("the Product Costing Schedule adds only its own operation and schemas", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeSaveOnly()));
  assert.equal(contractDigest(beforeProductSchedule()), "3a05f26008e6795201c590ff68ed302c0700e41c79662e9e9c71d49cf96c33de");
});

/** Save only adds five operations beside the sending ones, with the bodies those already use. */
function beforeSaveOnly() {
  const contract = beforeReturns();
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => name.endsWith("/without-email"));
  assert.equal(owned.length, 5); for (const name of owned) delete paths[name];
  return contract;
}

test("saving a procurement request without an email adds only its five operations", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeReturns()));
  assert.equal(contractDigest(beforeSaveOnly()), "15271933e1b3545caeb72ff838e04abfaf1665f5a7cef75f7322be75c83b91cd");
});

/** Returns and customer transfers add their own paths and schemas, and fields to a repackaging record and a recall. */
function beforeReturns() {
  const contract = beforeFinanceLedger();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /\/(finished-goods-exceptions|customer-stock-transfers)(\/|$)|\/finished-goods-repackaging\/\{id\}\/complete$/.test(name));
  assert.equal(owned.length, 17); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /DOMAIN\.Entities\.FinishedGoods\.(\w*Exception\w*|\w*ReturnedGoods\w*|CompleteRepackagingRequest|\w*CustomerStockTransfer\w*|TransferCustomerDto|CustomerHoldingDto|BatchStockDto|BatchConsignmentDto)\b/.test(name));
  assert.equal(added.length, 28);
  for (const name of added) delete schemas[name];
  const source = object(schemas["DOMAIN.Entities.FinishedGoods.FinishedGoodsRepackagingSource"] ?? null);
  assert.deepEqual(source.enum, [0, 1, 2, 3]); source.enum = [0, 1];
  const fields = { FinishedGoodsRepackagingDto: ["exceptionCode", "customerName", "rework", "repackedQuantity", "completedAt", "completionNotes"], FinishedGoodsRecallDetailDto: ["customerTransfers"] };
  for (const [name, properties] of Object.entries(fields)) {
    const from = object(object(schemas[`DOMAIN.Entities.FinishedGoods.${name}`] ?? null).properties ?? null);
    for (const property of properties) { assert.ok(from[property]); delete from[property]; }
  }
  return contract;
}

test("returns and customer transfers add only their operations, schemas and linked fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinanceLedger()));
  assert.equal(contractDigest(beforeReturns()), "d4da96264e99a6143cce3ddfb4b339f2ee0400d21472696fb8e7e00ceb2be01f");
});

function beforeEmployeeTypeFilter() {
  const contract = object(parse(readFileSync("contracts/openapi/backend.v1.json", "utf8")));
  const paths = object(contract.paths ?? null);
  const operation = object(object(paths["/api/v1/employee"] ?? null).get ?? null);
  const parameters = operation.parameters;
  assert.ok(Array.isArray(parameters));
  const index = parameters.findIndex((entry) => object(entry).name === "employeeType");
  assert.ok(index >= 0);
  assert.deepEqual(parameters.splice(index, 1), [{
    name: "employeeType", in: "query", schema: { $ref: "#/components/schemas/DOMAIN.Entities.Employees.EmployeeType" },
  }]);
  return contract;
}

test("employee listing adds only the optional employment type filter", () => {
  checkCompatibility(hostConfig, policy, contractDigest(object(parse(readFileSync("contracts/openapi/backend.v1.json", "utf8")))));
  assert.equal(contractDigest(beforeEmployeeTypeFilter()), "d5e18991a4688017b267d71f701a2dfc9e368bf19f8330eca8d4be966fbc0f30");
});

/** Recording an incident or observation step by step adds four paths, six schemas, seven fields and one kind of list, and changes nothing else. */
function beforeRecordingSteps() {
  const contract = beforeEmployeeTypeFilter();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  for (const [path, verbs] of Object.entries({ "/incidents/record": ["post"], "/observations/record": ["post"], "/incidents/{id}/costs": ["get", "post"], "/incidents/{id}/costs/{costId}": ["put", "delete"] })) {
    assert.deepEqual(Object.keys(object(paths[`/api/v1/ehs${path}`] ?? null)), verbs); delete paths[`/api/v1/ehs${path}`];
  }
  for (const name of ["RecordEhsReportRequest", "EhsIncidentCostsDto", "EhsIncidentCostDto", "EhsCurrencyChoiceDto", "EhsCostTotalDto", "SaveEhsIncidentCostRequest"]) { assert.ok(schemas[`DOMAIN.Entities.Ehs.${name}`]); delete schemas[`DOMAIN.Entities.Ehs.${name}`]; }
  const kinds = object(schemas["DOMAIN.Entities.Ehs.EhsListKind"] ?? null);
  assert.deepEqual(kinds.enum, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); kinds.enum = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const fields = { EhsReportLineDto: ["otherSites"], EhsReportDto: ["otherSites"], SaveEhsReportRequest: ["otherSiteIds"], PrintEhsRequest: ["withCosts"], EhsReportPrintDto: ["costs"], EhsOptionsDto: ["costTypes", "currencies"] };
  for (const [name, properties] of Object.entries(fields)) {
    const from = object(object(schemas[`DOMAIN.Entities.Ehs.${name}`] ?? null).properties ?? null);
    for (const property of properties) { assert.ok(from[property]); delete from[property]; }
  }
  return contract;
}

test("recording incidents and observations step by step adds only its own operations, schemas and fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(object(parse(readFileSync("contracts/openapi/backend.v1.json", "utf8")))));
  assert.equal(contractDigest(beforeRecordingSteps()), "f91b031f396aab1f3b6820fe76dc2ffbae420bd42d35c710f4c51a78271644b0");
});

/** A specification's own limits and the certificate's verdicts add two paths, ten schemas and four fields, and change nothing else. */
function beforeSpecificationLimits() {
  const contract = beforeRecordingSteps();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  for (const kind of ["material", "product"]) {
    const path = `/api/v1/${kind}-specifications/{id}/acceptance-limits`;
    assert.deepEqual(Object.keys(object(paths[path] ?? null)), ["get", "put"]); delete paths[path];
  }
  const added = Object.keys(schemas).filter((name) => /^DOMAIN\.Entities\.Forms\.(AcceptanceVerdict|Certificate(Acceptance|LimitDecision|TestDecision)Dto|LimitOrigin|LimitQuestionDto|OwnLimitTextDto|SaveSpecificationLimitsRequest|SpecificationLimit\w+)$/.test(name));
  assert.equal(added.length, 10); for (const name of added) delete schemas[name];
  for (const [name, fields] of [["Forms.ResponseDetailDto", ["acceptance", "acceptanceNow"]], ["MaterialSpecifications.MaterialSpecificationDto", ["ownLimits"]], ["ProductSpecifications.ProductSpecificationDto", ["ownLimits"]]] as const) {
    const properties = object(object(schemas[`DOMAIN.Entities.${name}`] ?? null).properties ?? null);
    for (const field of fields) { assert.ok(properties[field]); delete properties[field]; }
  }
  return contract;
}

test("a specification's own limits add only their own operations, schemas and fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(object(parse(readFileSync("contracts/openapi/backend.v1.json", "utf8")))));
  assert.equal(contractDigest(beforeSpecificationLimits()), "4f9f9351b4124d98747bfc04b0abd852f8b19997e62132a6732933fef9dfe2fb");
});

/** A template's acceptance limits add one path with two operations and ten schemas, and change nothing else. */
function beforeTemplateLimits() {
  const contract = beforeSpecificationLimits();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const path = "/api/v1/form/{formId}/limits";
  assert.deepEqual(Object.keys(object(paths[path] ?? null)), ["get", "put"]); delete paths[path];
  const added = Object.keys(schemas).filter((name) => /^DOMAIN\.Entities\.Forms\.(AcceptanceRule\w*|FormLimitsDto|FormSectionLimit\w*|SaveForm(Section)?LimitsRequest|LimitS\w+)$/.test(name));
  assert.equal(added.length, 10); for (const name of added) delete schemas[name];
  return contract;
}

test("a template's acceptance limits add only their own operations and schemas", () => {
  assert.equal(contractDigest(beforeTemplateLimits()), "2767532cb084cf5cf9af49dd37e1b0c5b593e20693a1252715091ef1cfa39c4d");
});

/** Release tests add one path with two operations, five schemas, and who started and completed a step, and change nothing else. */
function beforeReleaseTests() {
  const contract = beforeTemplateLimits();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const path = "/api/v1/product/{productId}/release-tests";
  assert.deepEqual(Object.keys(object(paths[path] ?? null)), ["get", "put"]); delete paths[path];
  const added = Object.keys(schemas).filter((name) => /DOMAIN\.Entities\.Products\.\w*ReleaseTest/.test(name));
  assert.equal(added.length, 5); for (const name of added) delete schemas[name];
  const records = object(object(schemas["DOMAIN.Entities.Products.Production.ProductionStepRecordsDto"] ?? null).properties ?? null);
  for (const field of ["startedBy", "completedBy"]) { assert.ok(records[field]); delete records[field]; }
  return contract;
}

test("the tests required for release add only their own operations, schemas and the people on a step", () => {
  checkCompatibility(hostConfig, policy, contractDigest(object(parse(readFileSync("contracts/openapi/backend.v1.json", "utf8")))));
  assert.equal(contractDigest(beforeReleaseTests()), "553615ae7b445929911a83a22067d25d4fa7002be8ec4f4b428fafdb1d590369");
});

/** The production batch reports add four paths and twenty-four schemas, and change nothing else. */
function beforeProductionReports() {
  const contract = beforeReleaseTests();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/report\/production\/(batch-yield|planned-output|packaging-use|batch-time)$/.test(name));
  assert.equal(owned.length, 4); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => name.startsWith("DOMAIN.Entities.Reports.Production."));
  assert.equal(added.length, 24); for (const name of added) delete schemas[name];
  return contract;
}

test("the production batch reports add only their own operations and schemas", () => {
  checkCompatibility(hostConfig, policy, contractDigest(object(parse(readFileSync("contracts/openapi/backend.v1.json", "utf8")))));
  assert.equal(contractDigest(beforeProductionReports()), "021c41bcd23442402dcbab87b4785c20fbb053b1215a9a551cd04cfdb2d6427c");
});

/** EHS printing adds four paths and five schemas, and changes nothing else. */
function beforeEhsPrinting() {
  const contract = beforeProductionReports();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/ehs\/\w+\/\{id\}\/print$/.test(name));
  assert.equal(owned.length, 4); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /DOMAIN\.Entities\.Ehs\.(\w+PrintDto|EhsPrintActionDto|PrintEhsRequest)$/.test(name));
  assert.equal(added.length, 5); for (const name of added) delete schemas[name];
  return contract;
}

test("EHS printing adds only its own operations and schemas", () => {
  checkCompatibility(hostConfig, policy, contractDigest(object(parse(readFileSync("contracts/openapi/backend.v1.json", "utf8")))));
  assert.equal(contractDigest(beforeEhsPrinting()), "7beb592b4f18da4f703c2369128888d2ae3861754df06f9e9df2e26d375c0df2");
});

/** The KPI reports add four paths and nine schemas. The hours worked add three EHS paths and six schemas, and three EHS schemas gain fields. */
function beforeKpiReports() {
  const contract = beforeEhsPrinting();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/(report\/(kpi-reports|product-profitability)|ehs\/hours)(\/|$)/.test(name));
  assert.equal(owned.length, 9); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /DOMAIN\.Entities\.Reports\.(Kpis|Profitability)\./.test(name) || /DOMAIN\.Entities\.Ehs\.(EhsHours\w*|SaveEhsHoursRequest|EhsClockedHoursDto|EhsWorkers|EhsInjuryOutcome)$/.test(name));
  assert.equal(added.length, 22); for (const name of added) delete schemas[name];
  const injury = ["contractor", "outcome", "daysAway", "daysRestricted"];
  for (const [name, mine] of [["EhsPersonDto", injury], ["SaveEhsInvolvedRequest", injury], ["EhsRulesDto", ["injuryRateHours"]]] as const) {
    const fields = object(object(schemas[`DOMAIN.Entities.Ehs.${name}`] ?? null).properties ?? null);
    for (const field of mine) { assert.ok(fields[field], `${name}.${field}`); delete fields[field]; }
  }
  return contract;
}

test("the KPI reports, product profitability and the hours worked add only their own operations, schemas and fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(object(parse(readFileSync("contracts/openapi/backend.v1.json", "utf8")))));
  assert.equal(contractDigest(beforeKpiReports()), "8cccb6e6f1073087bf70c90bdf099fcfb8454fec2059c24c687721f74a6554ff");
});

/** Raw material reconciliation adds three paths, seven schemas, its records and raw materials on a step and the procedure action 8, and changes nothing else. */
function beforeReconciliation() {
  const contract = beforeKpiReports();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => name.includes("raw-material-reconciliation"));
  assert.equal(owned.length, 3); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /RawMaterial(Reconciliation|ToReconcile)/.test(name));
  assert.equal(added.length, 7); for (const name of added) delete schemas[name];
  const records = object(object(schemas["DOMAIN.Entities.Products.Production.ProductionStepRecordsDto"] ?? null).properties ?? null);
  delete records.rawMaterialReconciliations; delete records.rawMaterialsToReconcile;
  const actions = object(schemas["DOMAIN.Entities.Routes.OperationAction"] ?? null), values = actions.enum as number[];
  assert.equal(values.at(-1), 8); actions.enum = values.slice(0, -1);
  return contract;
}

test("raw material reconciliation adds only its own operations, schemas and procedure action", () => {
  checkCompatibility(hostConfig, policy, contractDigest(object(parse(readFileSync("contracts/openapi/backend.v1.json", "utf8")))));
  assert.equal(contractDigest(beforeReconciliation()), "2995156d68fe7e70b2ba86bdb7615b6f0fb331a398878b39627148eb8f936648");
});

/** The expiry risk report adds one path and nine schemas. */
function beforeExpiryRisk() {
  const contract = beforeReconciliation();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  assert.ok(paths["/api/v1/report/expiry-risk"]); delete paths["/api/v1/report/expiry-risk"];
  const added = Object.keys(schemas).filter((name) => name.includes("DOMAIN.Entities.Reports.ExpiryRisk"));
  assert.equal(added.length, 9); for (const name of added) delete schemas[name];
  return contract;
}

test("the expiry risk report adds only its own operation and schemas", () => {
  checkCompatibility(hostConfig, policy, contractDigest(object(parse(readFileSync("contracts/openapi/backend.v1.json", "utf8")))));
  assert.equal(contractDigest(beforeExpiryRisk()), "1ec10db837d2fcf08b5ef70f6c1ad293c6fe616b7858f4af67ea58a7dca37f98");
});

/** Goods from the group add four paths and their schemas to the ledger. */
function beforeFinanceGroupGoods() {
  const contract = beforeExpiryRisk();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/companies\/\{companyId\}\/group-goods(\/|$)/.test(name));
  assert.equal(owned.length, 4); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinanceGroupGoods|FinanceReceivedBatch)/.test(name));
  assert.equal(added.length, 7); for (const name of added) delete schemas[name];
  return contract;
}

test("goods from the group add only their own operations and schemas", () => {
  checkCompatibility(hostConfig, policy, contractDigest(object(parse(readFileSync("contracts/openapi/backend.v1.json", "utf8")))));
  assert.equal(contractDigest(beforeFinanceGroupGoods()), "fcf40e12c96ea9cb3c6b55a2cf7ca3c697b2798c4d1ac9b0433cc2de798b84e1");
});

/** EHS adds its own 114 paths and 98 schemas, three schemas of training that its certificates use, and thirteen kinds of alert (200 to 212), and changes nothing else. */
function beforeEhs() {
  const contract = beforeFinanceGroupGoods();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/ehs(\/|$)/.test(name));
  assert.equal(owned.length, 114); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => name.includes("DOMAIN.Entities.Ehs."));
  assert.equal(added.length, 98); for (const name of added) delete schemas[name];
  for (const name of ["TrainingState", "CreateTrainingRecordsRequest", "WithdrawTrainingRecordRequest"]) { assert.ok(schemas[`DOMAIN.Entities.StaffTraining.${name}`]); delete schemas[`DOMAIN.Entities.StaffTraining.${name}`]; }
  const kinds = object(schemas["DOMAIN.Entities.Notifications.NotificationType"] ?? null), values = kinds.enum as number[];
  assert.deepEqual(values.slice(-13), [200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212]); kinds.enum = values.slice(0, -13);
  return contract;
}

test("EHS adds only its own operations, schemas and kinds of alert", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinanceGroupGoods()));
  assert.equal(contractDigest(beforeEhs()), "9dffb1df915971c6b5fd49b691604415a3a81b18d774aca0b0c9ee97751e30eb");
});

/** Credit, collections and customer losses add their paths and schemas to the ledger, three kinds of fact, three uses of an account and two readiness checks. */
function beforeFinanceCredit() {
  const contract = beforeEhs();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/(companies\/\{companyId\}\/(credit|credit-losses|collections|disputes|write-offs|write-off-recoveries)|deliveries)(\/|$)/.test(name));
  assert.equal(owned.length, 42); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinanceCredit|FinanceCollection|FinancePromise|FinanceReminder|FinanceCustomerStatement|FinanceDelivery|FinanceDispute|FinanceExposure|FinanceLoss|FinanceWriteOff)/.test(name));
  assert.equal(added.length, 58); for (const name of added) delete schemas[name];
  for (const [name, mine] of [["FinanceEventType", [140, 141, 142]], ["FinanceAccountRole", [100, 101, 102]], ["FinanceCheckCode", [44, 45]]] as const) {
    const kinds = object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null);
    assert.ok(Array.isArray(kinds.enum)); const left = kinds.enum.filter((value) => !mine.some((item) => item === value));
    assert.equal(kinds.enum.length - left.length, mine.length); kinds.enum = left;
  }
  return contract;
}

test("finance credit, collections and customer losses add only their own operations, schemas and numbers", () => {
  assert.equal(contractDigest(beforeFinanceCredit()), "894e48b001b4986295cdd7f95d73b1b83344459872d610a85ebbdbc32e86191a");
});

/** Daily work adds fourteen paths and their schemas to the ledger, and four kinds of fact. */
function beforeFinanceDaily() {
  const contract = beforeFinanceCredit();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/companies\/\{companyId\}\/(daily-[a-z]+|batch-hours)(\/|$)/.test(name));
  assert.equal(owned.length, 14); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinanceDaily|FinanceBatchHours|FinanceWorkCentre|FinanceProductionBatch|MissingFinanceFact|ConfirmFinancePaymentRequest)/.test(name));
  assert.equal(added.length, 23); for (const name of added) delete schemas[name];
  const kinds = object(schemas["DOMAIN.Entities.FinanceLedger.FinanceEventType"] ?? null);
  assert.ok(Array.isArray(kinds.enum)); const left = kinds.enum.filter((value) => ![20, 21, 22, 23].some((item) => item === value));
  assert.equal(kinds.enum.length - left.length, 4); kinds.enum = left;
  return contract;
}

test("finance daily work adds only its own operations, schemas and numbers", () => {
  assert.equal(contractDigest(beforeFinanceDaily()), "5e747adb23c1e1462611d585a34d2597c2ab77dfea02576b222a514eb0cae7fd");
});

/** Supplier rebates add twenty paths and their schemas to the ledger, two uses of an account, four kinds of fact, one part of a cost and one readiness check. */
function beforeFinanceRebates() {
  const contract = beforeFinanceDaily();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/companies\/\{companyId\}\/(rebates|rebate-accruals|rebate-claims|rebate-differences)(\/|$)/.test(name));
  assert.equal(owned.length, 20); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*FinanceRebate/.test(name));
  assert.equal(added.length, 33); for (const name of added) delete schemas[name];
  for (const [name, mine] of [["FinanceEventType", [130, 131, 132, 133]], ["FinanceAccountRole", [95, 96]], ["FinanceCostPart", [130]], ["FinanceCheckCode", [42]]] as const) {
    const kinds = object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null);
    assert.ok(Array.isArray(kinds.enum)); const left = kinds.enum.filter((value) => !mine.some((item) => item === value));
    assert.equal(kinds.enum.length - left.length, mine.length); kinds.enum = left;
  }
  return contract;
}

test("finance supplier rebates add only their own operations, schemas and numbers", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinanceDaily()));
  assert.equal(contractDigest(beforeFinanceRebates()), "eb1113c5f81f31f4a3a4e299df806648bbbe44176621d96ca28bb4f179b4dd3c");
});

/** Loans and trade credit add 73 paths and their schemas to the ledger, ten uses of an account, nine kinds of fact and two readiness checks. */
function beforeFinanceFunding() {
  const contract = beforeFinanceRebates();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/companies\/\{companyId\}\/(facilities|loans|trade-credits|guarantees|covenants|funding-(payments|due|proof|settings))(\/|$)/.test(name));
  assert.equal(owned.length, 73); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinanceFunding|FinanceFacility|FinanceCovenant|FinanceLoan|FinanceGuarantee|FinanceMargin|FinanceDocuments|FinanceDue|FinanceInterest|FinanceBankFee|FinanceFeeUse|FinanceDayBasis|FinanceInstalment|FinanceRepaymentPlan|FinanceShipmentLink|FinanceMonthEnd|FinanceNameDto)/.test(name));
  assert.equal(added.length, 64); for (const name of added) delete schemas[name];
  for (const [name, mine] of [["FinanceEventType", [90, 91, 92, 93, 94, 95, 96, 98, 99]], ["FinanceAccountRole", [65, 66, 67, 68, 69, 70, 71, 72, 73, 74]], ["FinanceCheckCode", [34, 35]]] as const) {
    const kinds = object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null);
    assert.ok(Array.isArray(kinds.enum)); const left = kinds.enum.filter((value) => !mine.some((item) => item === value));
    assert.equal(kinds.enum.length - left.length, mine.length); kinds.enum = left;
  }
  return contract;
}

test("finance loans and trade credit add only their own operations, schemas and numbers", () => {
  assert.equal(contractDigest(beforeFinanceFunding()), "960a3062ea73e31ed53c96dea3180cddf14af99d33db1c92fe2b4c09e644a01c");
});

/** Group companies add their own paths and schemas, five uses of an account, nine kinds of fact and two readiness checks. */
function beforeFinanceGroups() {
  const contract = beforeFinanceFunding();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/(groups|companies\/\{companyId\}\/group-dealings)(\/|$)/.test(name));
  assert.equal(owned.length, 35); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinanceGroup|FinanceDealing|FinanceOwnership)/.test(name));
  assert.equal(added.length, 57); for (const name of added) delete schemas[name];
  for (const [name, mine] of [["FinanceEventType", [120, 121, 122, 123, 124, 125, 126, 127, 128]], ["FinanceAccountRole", [90, 91, 92, 93, 94]], ["FinanceCheckCode", [40, 41]]] as const) {
    const kinds = object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null);
    assert.ok(Array.isArray(kinds.enum)); const left = kinds.enum.filter((value) => !mine.some((item) => item === value));
    assert.equal(kinds.enum.length - left.length, mine.length); kinds.enum = left;
  }
  return contract;
}

test("group companies add only their own operations, schemas and numbers", () => {
  assert.equal(contractDigest(beforeFinanceGroups()), "aed206051d562239dd1b66024330406e2ee898669e092e1af0b9f68747e97795");
});

/** Cost centres and budgets add their own paths and schemas, a cost centre on the lines that can name one, a rule on an account, and three choices for the lines of an account. */
function beforeFinanceBudgets() {
  const contract = beforeFinanceGroups();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/companies\/\{companyId\}\/(cost-centres|budget)/.test(name));
  assert.equal(owned.length, 31); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinanceBudget|FinanceForecast|FinanceCommitment|FinanceCostCentre)/.test(name));
  assert.equal(added.length, 37); for (const name of added) delete schemas[name];
  const fields = { PostFinanceBankCostRequest: ["costCentreId"], FinanceExpenseLineDto: ["costCentreId", "costCentre"], SaveFinanceExpenseLineRequest: ["costCentreId"], FinanceExpenseChoicesDto: ["costCentres"], FinanceAccountDto: ["needsCostCentre"],
    EditFinanceAccountRequest: ["needsCostCentre"], CreateFinanceEntryLineRequest: ["costCentreId"], FinanceEntryLineDto: ["costCentre"] };
  for (const [name, properties] of Object.entries(fields)) {
    const from = object(object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null).properties ?? null);
    for (const property of properties) { assert.ok(from[property]); delete from[property]; }
  }
  const checks = object(schemas["DOMAIN.Entities.FinanceLedger.FinanceCheckCode"] ?? null);
  assert.ok(Array.isArray(checks.enum) && checks.enum.includes(30)); checks.enum = checks.enum.filter((code) => code !== 30);
  const movements = object(object(paths["/api/v1/finance-ledger/companies/{companyId}/accounts/{id}/movements"] ?? null).get ?? null);
  const choices = ["costCentreId", "withoutCostCentre", "withoutYearTransfer"]; assert.ok(Array.isArray(movements.parameters));
  const kept = movements.parameters.filter((parameter) => !choices.includes(String(object(parameter).name))); assert.equal(movements.parameters.length - kept.length, 3); movements.parameters = kept;
  return contract;
}

test("finance cost centres and budgets add only their own operations, schemas and optional fields", () => {
  assert.equal(contractDigest(beforeFinanceBudgets()), "c0fcda28cc1545536c592f95fb0eb908d1eae9a58b51b34bfd4f482df1719a46");
});

/** Trace, recall value and batch profit add six paths and their schemas to the ledger. They only read. */
function beforeFinanceTrace() {
  const contract = beforeFinanceBudgets();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/companies\/\{companyId\}\/(trace|recall-value|batch-profit)(\/|$)/.test(name));
  assert.equal(owned.length, 6);
  for (const name of owned) { assert.deepEqual(Object.keys(object(paths[name] ?? null)), ["get"]); delete paths[name]; }
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinanceTrace|FinanceRecall|FinanceProfit)/.test(name));
  assert.equal(added.length, 20); for (const name of added) delete schemas[name];
  return contract;
}

test("finance trace, recall value and batch profit add only their own operations and schemas", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinanceBudgets()));
  assert.equal(contractDigest(beforeFinanceTrace()), "f7ccc06cb6627f48fbc11a36d64cca5eb8358a17054dc92b60e81c35a8888101");
});

/** Assets and leases add their paths and schemas to the ledger, ten uses of an account, nine kinds of fact and two readiness checks. */
function beforeFinanceAssets() {
  const contract = beforeFinanceTrace();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/companies\/\{companyId\}\/(assets|asset-[a-z-]+|depreciation|leases|lease-[a-z-]+)(\/|$)/.test(name));
  assert.equal(owned.length, 64); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinanceAsset|FinanceLease|FinanceTaxClass|FinanceDepreciation)/.test(name));
  assert.equal(added.length, 84); for (const name of added) delete schemas[name];
  for (const [name, mine] of [["FinanceEventType", [80, 81, 82, 83, 84, 85, 86, 87, 88]], ["FinanceAccountRole", [55, 56, 57, 58, 59, 60, 61, 62, 63, 64]], ["FinanceCheckCode", [32, 33]]] as const) {
    const kinds = object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null);
    assert.ok(Array.isArray(kinds.enum)); const left = kinds.enum.filter((value) => !mine.some((item) => item === value));
    assert.equal(kinds.enum.length - left.length, mine.length); kinds.enum = left;
  }
  return contract;
}

test("finance assets and leases add only their own operations, schemas and numbers", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinanceTrace()));
  assert.equal(contractDigest(beforeFinanceAssets()), "1e3790cc471f129e03760cc2e3594761903b0368fb69cba14f4a1bdbf471c538");
});

/** Payments and the bank add 55 paths and their schemas to the ledger, eight kinds of fact, four uses of an account and two readiness checks. */
function beforeFinanceBank() {
  const contract = beforeFinanceAssets();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/companies\/\{companyId\}\/(bank-|payment|receipts|waiting-|cash-position)/.test(name));
  assert.equal(owned.length, 55); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinanceBank|FinancePayment|FinanceMoney(Recorded|Request)|FinancePartyBank|FinancePayable|FinanceReceipt|FinanceReconciliation|FinanceStatement(Columns|Format|Line|Preview)|FinanceCash|FinanceCurrencyAmount|FinanceReasonRequest|FinanceVersionRequest)/.test(name));
  assert.equal(added.length, 81); for (const name of added) delete schemas[name];
  for (const [name, numbers] of [["FinanceEventType", [60, 61, 62, 63, 64, 65, 66, 67]], ["FinanceAccountRole", [45, 46, 47, 48]], ["FinanceCheckCode", [28, 29]]] as const) {
    const kinds = object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null);
    assert.ok(Array.isArray(kinds.enum)); const left = kinds.enum.filter((value) => !numbers.some((item) => item === value));
    assert.equal(kinds.enum.length - left.length, numbers.length); kinds.enum = left;
  }
  return contract;
}

test("finance payments and bank add only their own operations, schemas and numbers", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinanceAssets()));
  assert.equal(contractDigest(beforeFinanceBank()), "8f9e5730b2e3edc0166e65be02e085be2b0c9922fc3fefb0e8d1d87509dd4394");
});

/** Payroll entries add twenty-one paths and their schemas to the ledger, and numbers of their own to the kinds of fact, the uses of an account, the readiness checks and the areas of open items. */
function beforeFinancePayroll() {
  const contract = beforeFinanceBank();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/companies\/\{companyId\}\/payroll\//.test(name));
  assert.equal(owned.length, 21); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinancePay|FinanceStaffProvision|FinanceLabourCost)/.test(name));
  assert.equal(added.length, 30); for (const name of added) delete schemas[name];
  for (const [name, mine] of [["FinanceEventType", [110, 111, 112, 113]], ["FinanceAccountRole", [80, 81, 82, 83, 84, 85, 86, 87, 88, 89]], ["FinanceCheckCode", [38, 39]], ["FinanceItemArea", [80, 81]]] as const) {
    const kinds = object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null);
    assert.ok(Array.isArray(kinds.enum)); const left = kinds.enum.filter((value) => !mine.some((item) => item === value));
    assert.equal(kinds.enum.length - left.length, mine.length); kinds.enum = left;
  }
  return contract;
}

test("finance payroll adds only its own operations, schemas and numbers", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinanceBank()));
  assert.equal(contractDigest(beforeFinancePayroll()), "4fdaea025ad0574633e3cda688ed2fe345260dc4d1b1d95cfd603851b76aff68");
});

/** Expenses add 70 paths and their schemas to the ledger, five uses of an account, ten kinds of fact, two readiness checks and staff as an area of open items. */
function beforeFinanceExpenses() {
  const contract = beforeFinancePayroll();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/companies\/\{companyId\}\/(expense|my-expenses|staff-advance|petty-cash|service-bill|prepaid|project|travel-allowance)/.test(name));
  assert.equal(owned.length, 70); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*Finance(Expense|Advance|Travel|Money|PettyCash|Prepaid|Project|ServiceMemo)/.test(name));
  assert.equal(added.length, 41); for (const name of added) delete schemas[name];
  for (const [name, mine] of [["FinanceEventType", [100, 101, 102, 103, 104, 105, 106, 107, 108, 109]], ["FinanceAccountRole", [75, 76, 77, 78, 79]], ["FinanceCheckCode", [36, 37]], ["FinanceItemArea", [3]]] as const) {
    const kinds = object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null);
    assert.ok(Array.isArray(kinds.enum)); const left = kinds.enum.filter((value) => !mine.some((item) => item === value));
    assert.equal(kinds.enum.length - left.length, mine.length); kinds.enum = left;
  }
  return contract;
}

test("finance expenses add only their own operations, schemas and numbers", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinancePayroll()));
  assert.equal(contractDigest(beforeFinanceExpenses()), "9ca54c97a3ac6efb24b0ebc8110db94730866ac2db0e1dc81c25a918996146af");
});

/** Tax adds 24 paths and their schemas to the ledger, the tax part of a pack, ten uses of an account, one kind of fact and two readiness checks. */
function beforeFinanceTax() {
  const contract = beforeFinanceExpenses();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/companies\/\{companyId\}\/tax\//.test(name));
  assert.equal(owned.length, 24); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinanceTax|FinanceIncomeTax|FinancePackTax|FinancePackIncomeTax)/.test(name));
  assert.equal(added.length, 49); for (const name of added) delete schemas[name];
  for (const [name, properties] of Object.entries({ FinancePackDto: ["tax"], FinancePackChangeDto: ["usesGiven", "taxCodes"] })) for (const property of properties) {
    const from = object(object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null).properties ?? null);
    assert.ok(from[property]); delete from[property];
  }
  for (const [name, mine] of [["FinanceEventType", [50]], ["FinanceAccountRole", [35, 36, 37, 38, 39, 40, 41, 42, 43, 44]], ["FinanceCheckCode", [26, 27]]] as const) {
    const kinds = object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null);
    assert.ok(Array.isArray(kinds.enum)); const left = kinds.enum.filter((value) => !mine.some((item) => item === value));
    assert.equal(kinds.enum.length - left.length, mine.length); kinds.enum = left;
  }
  return contract;
}

test("finance tax adds only its own operations, schemas and numbers", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinanceExpenses()));
  assert.equal(contractDigest(beforeFinanceTax()), "7672636fd6002dd4a8baf24049bdfc949662d49bd560dcb0f998bd09f3ebf1be");
});

/** The settings of a company add four paths, one read and their schemas to the ledger, the person who signs a close task, and whether the person who prepared a document may approve it. */
function beforeFinanceSettings() {
  const contract = beforeFinanceTax();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null); const root = "/api/v1/finance-ledger/companies/{companyId}/settings";
  const owned = Object.keys(paths).filter((name) => name.startsWith(`${root}/`));
  assert.equal(owned.length, 4); for (const name of owned) delete paths[name];
  const own = object(paths[root] ?? null); assert.ok(own.get); delete own.get;
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.(FinanceSetting|FinanceOwnCloseTask|ChangeFinanceSetting|ChangeFinanceCloseTask)/.test(name));
  assert.equal(added.length, 9); for (const name of added) delete schemas[name];
  const fields = { FinanceRateDto: ["ownMayApprove"], FinanceEntryDto: ["ownMayApprove"], FinancePostingRuleDto: ["ownMayApprove"], FinanceProductionRateDto: ["ownMayApprove"], FinancePeriodReopeningDto: ["ownMayApprove"], FinanceCloseTaskDto: ["signerId"] };
  for (const [name, properties] of Object.entries(fields)) for (const property of properties) {
    const from = object(object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null).properties ?? null);
    assert.ok(from[property]); delete from[property];
  }
  return contract;
}

test("finance settings add only their own operations, schemas and fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinanceTax()));
  assert.equal(contractDigest(beforeFinanceSettings()), "18ba55d8cab4d88f52756a67d34ea6190e6682160b8d8eef6620f7e0f9c52903");
});

/** The month close adds nine paths and their schemas to the ledger, five uses of an account and one kind of fact. */
function beforeFinanceClose() {
  const contract = beforeFinanceSettings();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/companies\/\{companyId\}\/(close|years)(\/|$)/.test(name));
  assert.equal(owned.length, 9); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinanceClose|FinancePeriodClosing|FinancePeriodReopening|ReopenFinancePeriod|FinanceRevaluation)/.test(name));
  assert.equal(added.length, 14); for (const name of added) delete schemas[name];
  for (const [name, mine] of [["FinanceEventType", [30]], ["FinanceAccountRole", [25, 26, 27, 28, 29]]] as const) {
    const kinds = object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null);
    assert.ok(Array.isArray(kinds.enum)); const left = kinds.enum.filter((value) => !mine.some((item) => item === value));
    assert.equal(kinds.enum.length - left.length, mine.length); kinds.enum = left;
  }
  return contract;
}

test("finance month close adds only its own operations, schemas and numbers", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinanceSettings()));
  assert.equal(contractDigest(beforeFinanceClose()), "7dfbcd39ef0c1a4b7820dd611d8d0298bbb0f89c21ac38c3f28ddee247c99202");
});

/** Stock value adds seven paths and their schemas to the ledger, the batches of an entry, the cost method of a company, the rules a pack renews, two kinds of fact and one readiness check. */
function beforeFinanceStock() {
  const contract = beforeFinanceClose();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/companies\/\{companyId\}\/(stock-value|production-rates)(\/|$)/.test(name));
  assert.equal(owned.length, 7); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinanceStock|FinanceProduction|FinanceBatch|FinanceCostPart)/.test(name));
  assert.equal(added.length, 16); for (const name of added) delete schemas[name];
  const fields = { FinanceCompanyDto: ["stockCostMethod", "stockCostMethodFixed"], EditFinanceCompanySettingsRequest: ["stockCostMethod"], FinancePackChangeDto: ["rulesUpdated"], FinanceEntryDto: ["stock"] };
  for (const [name, properties] of Object.entries(fields)) for (const property of properties) {
    const from = object(object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null).properties ?? null);
    assert.ok(from[property]); delete from[property];
  }
  for (const [name, now, before] of [["FinanceEventType", 20, 18], ["FinanceCheckCode", 14, 13]] as const) {
    const kinds = object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null);
    assert.ok(Array.isArray(kinds.enum)); assert.equal(kinds.enum.length, now); kinds.enum = kinds.enum.slice(0, before);
  }
  return contract;
}

test("finance stock value adds only its own operations, schemas and fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinanceClose()));
  assert.equal(contractDigest(beforeFinanceStock()), "523a7f12d76dc416dc7212061bc01f3bb131a04647d7b7a39b60bdc0fe10c10b");
});

/** Open items add eleven paths and their schemas to the ledger, a name, document and due date on an entry line, the kind of items an account holds and one kind of fact. */
function beforeFinanceOpenItems() {
  const contract = beforeFinanceStock();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/companies\/\{companyId\}\/(payables|receivables|matches|parties)(\/|$)/.test(name));
  assert.equal(owned.length, 11); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinanceAgeing|FinanceItem|FinanceOpenItem|FinanceMatch|FinanceParty)/.test(name));
  assert.equal(added.length, 17); for (const name of added) delete schemas[name];
  const fields = { FinanceAccountDto: ["control"], CreateFinanceEntryLineRequest: ["partyId", "document", "dueDate"], FinanceEntryLineDto: ["party", "document", "dueDate"] };
  for (const [name, properties] of Object.entries(fields)) for (const property of properties) {
    const from = object(object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null).properties ?? null);
    assert.ok(from[property]); delete from[property];
  }
  const kinds = object(schemas["DOMAIN.Entities.FinanceLedger.FinanceEventType"] ?? null);
  assert.ok(Array.isArray(kinds.enum)); assert.equal(kinds.enum.length, 18); kinds.enum = kinds.enum.slice(0, 17);
  return contract;
}

test("finance open items add only their own operations, schemas and fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinanceStock()));
  assert.equal(contractDigest(beforeFinanceOpenItems()), "0c11f4c7f2367c6de785ee2cbfde3217daa3415d3984edcf6592996965bb41a5");
});

/** Statements add four paths and their schemas to the ledger, a place on four of its account records, the accounts a pack places and one readiness check. */
function beforeFinanceStatements() {
  const contract = beforeFinanceOpenItems();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/companies\/\{companyId\}\/(statements\/|accounts\/\{id\}\/movements$)/.test(name));
  assert.equal(owned.length, 4); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinanceStatement|FinanceAccountMovement)/.test(name));
  assert.equal(added.length, 8); for (const name of added) delete schemas[name];
  const fields = { FinanceAccountDto: "group", CreateFinanceAccountRequest: "group", EditFinanceAccountRequest: "group", FinancePackAccountDto: "group", FinancePackChangeDto: "grouped" };
  for (const [name, property] of Object.entries(fields)) {
    const from = object(object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null).properties ?? null);
    assert.ok(from[property]); delete from[property];
  }
  const checks = object(schemas["DOMAIN.Entities.FinanceLedger.FinanceCheckCode"] ?? null);
  assert.deepEqual(checks.enum, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]); checks.enum = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  return contract;
}

test("finance statements add only their own operations, schemas and fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinanceOpenItems()));
  assert.equal(contractDigest(beforeFinanceStatements()), "440358a5d02ae7785a002c9d45adee2dc01c183f7cc498f6906c471f5ca1cb37");
});

/** Facts and posting rules add nine paths and their schemas to the ledger, a field on three of its records and two readiness checks. */
function beforeFinanceEvents() {
  const contract = beforeFinanceStatements();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/(event-types$|companies\/\{companyId\}\/(events|posting-rules|sample|reset)(\/|$))/.test(name));
  assert.equal(owned.length, 9); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinanceEvent|FinancePostingRule|FinanceSample|FinancePackRule|FinanceEntrySource)/.test(name));
  assert.equal(added.length, 11); for (const name of added) delete schemas[name];
  const fields = { FinancePackDto: "rules", FinancePackChangeDto: "rulesAdded", FinanceEntryDto: "source" };
  for (const [name, property] of Object.entries(fields)) {
    const from = object(object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null).properties ?? null);
    assert.ok(from[property]); delete from[property];
  }
  const checks = object(schemas["DOMAIN.Entities.FinanceLedger.FinanceCheckCode"] ?? null);
  assert.deepEqual(checks.enum, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]); checks.enum = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  return contract;
}

test("finance facts and posting rules add only their own operations, schemas and fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinanceStatements()));
  assert.equal(contractDigest(beforeFinanceEvents()), "f536c23e4d331ca152603694b87e29ac11b5b1e4cd59b6efd38a574600eda65b");
});

/** Company setup adds five paths and their schemas to the ledger, and fields to its company. */
function beforeCompanySetup() {
  const contract = beforeFinanceEvents();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger\/(packs$|companies\/\{companyId\}\/(packs|settings|readiness)(\/|$))/.test(name));
  assert.equal(owned.length, 5); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => /FinanceLedger\.\w*(FinancePack|FinanceReadiness|FinanceCheck|CompanySettings)\w*$/.test(name));
  assert.equal(added.length, 11); for (const name of added) delete schemas[name];
  const fields = { FinanceCompanyDto: ["address", "taxNumber", "invoiceCurrency", "taxCurrency", "countryPack", "countryPackVersion", "industryPack", "industryPackVersion", "version"], CreateFinanceCompanyRequest: ["countryPack", "industryPack"] };
  for (const [name, properties] of Object.entries(fields)) {
    const from = object(object(schemas[`DOMAIN.Entities.FinanceLedger.${name}`] ?? null).properties ?? null);
    for (const property of properties) { assert.ok(from[property]); delete from[property]; }
  }
  return contract;
}

test("finance company setup adds only its own operations, schemas and company fields", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeFinanceEvents()));
  assert.equal(contractDigest(beforeCompanySetup()), "88601c82f4c3a1e160e6c447e145ffa53cef56f19dee3ab427b0af69d76ea1dd");
});

/** The finance ledger preview adds its own sixteen paths and their schemas and changes nothing else. */
function beforeFinanceLedger() {
  const contract = beforeCompanySetup();
  const schemas = object(object(contract.components ?? null).schemas ?? null);
  const paths = object(contract.paths ?? null);
  const owned = Object.keys(paths).filter((name) => /^\/api\/v1\/finance-ledger(\/|$)/.test(name));
  assert.equal(owned.length, 16); for (const name of owned) delete paths[name];
  const added = Object.keys(schemas).filter((name) => name.includes("DOMAIN.Entities.FinanceLedger."));
  assert.equal(added.length, 32); for (const name of added) delete schemas[name];
  return contract;
}

test("the finance ledger preview adds only its own operations and schemas", () => {
  checkCompatibility(hostConfig, policy, contractDigest(beforeCompanySetup()));
  assert.equal(contractDigest(beforeFinanceLedger()), "7e5dd26276c4c758d5fc933325d599a12b9980b02cb51618b6be152dc410af87");
});
