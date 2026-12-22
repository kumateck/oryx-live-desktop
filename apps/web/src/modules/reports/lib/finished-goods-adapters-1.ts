import type { DomainEntitiesReportsFinishedGoodsTransferNotesFinishedGoodsTransferDetailedReportDto, DomainEntitiesReportsFinishedGoodsTransferNotesFinishedGoodsTransferSummaryReportDto, DomainEntitiesReportsFinishedGoodsTransferNotesInvoicedProductsSummaryReportDtoRead, DomainEntitiesReportsFinishedGoodsTransferNotesProductStockDetailedReportDto, DomainEntitiesReportsFinishedGoodsTransferNotesProductStockSummaryReportDto } from "@/shared/api/generated/reports";
import { reportSheet, reportDate, reportMonth, reportEnum, reportQuantity } from "@/shared/reports/report-data";

export const transferSummarySheet = (name: string, rows: readonly DomainEntitiesReportsFinishedGoodsTransferNotesFinishedGoodsTransferSummaryReportDto[]) => reportSheet(name, rows, [
  { label: "No.", read: (row) => row.no },
  { label: "Product name", read: (row) => row.productName },
  { label: "Product code", read: (row) => row.productCode },
  { label: "Number of batches", read: (row) => row.numberOfBatches },
  { label: "Total quantity", read: (row) => reportQuantity(row.totalQuantity, row.uomName) },
  { label: "Production department", read: (row) => row.productionDepartment },
  { label: "Destination warehouse", read: (row) => row.destinationWarehouse },
  { label: "Transfer date", read: (row) => reportDate(row.transferDate) },
  { label: "Accepted date", read: (row) => reportDate(row.acceptedDate) },
]);

export const transferDetailSheet = (name: string, rows: readonly DomainEntitiesReportsFinishedGoodsTransferNotesFinishedGoodsTransferDetailedReportDto[]) => reportSheet(name, rows, [
  { label: "No.", read: (row) => row.no },
  { label: "Product name", read: (row) => row.productName },
  { label: "Product code", read: (row) => row.productCode },
  { label: "Batch number", read: (row) => row.batchNumber },
  { label: "Quantity transferred", read: (row) => reportQuantity(row.quantityTransferred, row.uomName) },
  { label: "Manufacturing date", read: (row) => reportMonth(row.manufacturingDate) },
  { label: "Expiry date", read: (row) => reportMonth(row.expiryDate) },
  { label: "Packing style", read: (row) => row.packingStyle },
  { label: "Production department", read: (row) => row.productionDepartment },
  { label: "Destination warehouse", read: (row) => row.destinationWarehouse },
  { label: "Transfer date", read: (row) => reportDate(row.transferDate) },
  { label: "Accepted date", read: (row) => reportDate(row.acceptedDate) },
  { label: "Status", read: (row) => row.status },
]);

export const productStockSummarySheet = (name: string, rows: readonly DomainEntitiesReportsFinishedGoodsTransferNotesProductStockSummaryReportDto[]) => reportSheet(name, rows, [
  { label: "No.", read: (row) => row.no },
  { label: "Product name", read: (row) => row.productName },
  { label: "Product code", read: (row) => row.productCode },
  { label: "Warehouse", read: (row) => row.warehouse },
  { label: "Production department", read: (row) => row.productionDepartment },
  { label: "Number of batches", read: (row) => row.numberOfBatches },
  { label: "Total quantity", read: (row) => reportQuantity(row.totalQuantity, row.uomName) },
]);

export const productStockDetailSheet = (name: string, rows: readonly DomainEntitiesReportsFinishedGoodsTransferNotesProductStockDetailedReportDto[]) => reportSheet(name, rows, [
  { label: "No.", read: (row) => row.no },
  { label: "Product name", read: (row) => row.productName },
  { label: "Product code", read: (row) => row.productCode },
  { label: "Batch number", read: (row) => row.batchNumber },
  { label: "Manufacturing date", read: (row) => reportMonth(row.manufacturingDate) },
  { label: "Expiry date", read: (row) => reportMonth(row.expiryDate) },
  { label: "Total quantity", read: (row) => reportQuantity(row.totalQuantity, row.uomName) },
  { label: "Production department", read: (row) => row.productionDepartment },
  { label: "Warehouse", read: (row) => row.warehouse },
]);

export const invoicedProductsSheet = (name: string, rows: readonly DomainEntitiesReportsFinishedGoodsTransferNotesInvoicedProductsSummaryReportDtoRead[]) => reportSheet(name, rows, [
  { label: "No.", read: (row) => row.no },
  { label: "Invoice no", read: (row) => row.invoiceNo },
  { label: "Invoice date", read: (row) => reportDate(row.invoiceDate) },
  { label: "Customer name", read: (row) => row.customerName },
  { label: "Order no", read: (row) => row.orderNo },
  { label: "Order date", read: (row) => reportDate(row.orderDate) },
  { label: "No of batches", read: (row) => row.noOfBatches },
  // These are pack counts, while the server's unit is the product's base unit, so they are not converted.
  { label: "Order quantity", read: (row) => row.orderQuantity },
  { label: "Quantity allocated", read: (row) => row.quantityAllocated },
  { label: "Outstanding quantity", read: (row) => row.outstandingQuantity },
  { label: "Product code", read: (row) => row.productCode },
  { label: "Product name", read: (row) => row.productName },
  { label: "Unit", read: (row) => row.uom },
  { label: "Price per pack", read: (row) => row.unitPrice },
  // Each line is priced in its own currency (the agreement's or the list price's); amounts are never converted.
  { label: "Currency", read: (row) => row.currency?.symbol ?? row.currency?.name },
  { label: "Price unit", read: (row) => row.priceUoM },
  { label: "Item amount", read: (row) => row.itemAmount },
]);

