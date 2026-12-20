import { expect, it } from "vitest";
import { navigationCatalog } from "../navigation/catalog.generated";
import { goodsStorageConditions } from "./components/waybill-dialog";
import { allocationSchema } from "./schemas/dispatch-schema";

const entries = (groupId: string) =>
  (navigationCatalog.find((group) => group.id === groupId)?.items ?? []) as readonly { id: string; label?: string; path?: string; permissions?: readonly string[] }[];

it("lists customers, quotations, customer orders and production orders under CRM, proformas under Finance, none under FG Warehouse", () => {
  const fg = entries("fg-warehouse").map((item) => item.path);
  for (const path of ["/crm/customers", "/crm/production-order", "/crm/proforma-invoice"]) expect(fg).not.toContain(path);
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

it("starts the waybill's storage conditions from each product's label condition, said once", () => {
  const product = (id: string, storageCondition: string | null) => ({ product: { id, name: id, storageCondition }, fulfilledQuantities: [] });
  const allocation = allocationSchema.parse({ id: "a1", productionOrder: { id: "o1", customer: { id: "c1", name: "Hospital" } },
    products: [product("p1", "Store below 30 °C"), product("p2", " Store below 30 °C "), product("p3", "Protect from light"), product("p4", null)] });
  expect(allocation).not.toBeNull();
  if (allocation) expect(goodsStorageConditions(allocation)).toBe("Store below 30 °C; Protect from light");
});
