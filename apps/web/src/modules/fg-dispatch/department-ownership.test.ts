import { expect, it } from "vitest";
import { navigationCatalog } from "../navigation/catalog.generated";

const entries = (groupId: string) =>
  (navigationCatalog.find((group) => group.id === groupId)?.items ?? []) as readonly { id: string; label?: string; path?: string; permissions?: readonly string[] }[];

it("lists customers, quotations, customer orders and production orders under CRM, proformas under Finance, none under FG Warehouse", () => {
  const fg = entries("fg-warehouse").map((item) => item.path);
  for (const path of ["/crm/customers", "/crm/production-order", "/crm/proforma-invoice", "/crm/invoices", "/crm/allocations?type=1"]) expect(fg).not.toContain(path);
  expect(fg).toContain("/crm/allocations?type=0");
  expect(entries("production-planning").map((item) => item.path)).not.toContain("/crm/production-order");
  expect(entries("crm").map((item) => [item.path, item.permissions])).toEqual([
    ["/crm/customers", ["CanViewCustomers", "ViewCustomerCreditStatus", "ViewCustomerQuotations"]],
    ["/crm/production-order", ["ViewCustomerQuotations"]],
    ["/crm/department-orders", ["CanViewOrder"]],
  ]);
  expect(entries("crm").map((item) => item.label)).toEqual(["Customer Management", "Customer Orders", "Production Orders"]);
  expect(navigationCatalog.findIndex((group) => group.id === "crm")).toBe(navigationCatalog.findIndex((group) => group.id === "main") + 1);
  expect(entries("finance-and-cashflow").find((item) => item.path === "/crm/proforma-invoice")?.permissions).toEqual(["CanViewProformaInvoice"]);
});
