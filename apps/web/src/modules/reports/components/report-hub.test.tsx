// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useParams } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider, useCurrentUser } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { ReportHub } from "./report-hub";
import { ReportPage } from "./report-page";

afterEach(() => { cleanup(); forgetSession(); });
function Ready() { return useCurrentUser() ? <p>Session ready</p> : null; }
function renderAt(path: string, permissions: string[], endpoint?: { path: string; response: object }) {
  const { fetcher } = stubBackend({ permissions, departmentType: 1 }); rememberSession();
  if (endpoint) vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) => {
    if (input instanceof Request && new URL(input.url).pathname === endpoint.path)
      return Promise.resolve(Response.json(endpoint.response));
    return fetcher(input, init);
  });
  render(<SessionProvider><ApiProvider><MemoryRouter initialEntries={[path]}><Ready /><Routes>
    <Route path="/reports" element={<ReportHub />} />
    <Route path="/reports/:report" element={<RouteReport />} />
  </Routes></MemoryRouter></ApiProvider></SessionProvider>);
}
function RouteReport() { return <ReportPage slug={useParams().report} />; }

it("shows only the reports whose own key the user holds", async () => {
  renderAt("/reports", ["CanViewApprovedManufacturerListReport"]);
  await screen.findByText("Session ready");
  expect(screen.getByRole("link", { name: "Approved manufacturer list" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Suppliers and manufacturers" })).toBeTruthy();
  // A neighbour in the same subject needs its own key.
  expect(screen.queryByRole("link", { name: "Supplier and manufacturer mapping" })).toBeNull();
  expect(screen.queryByRole("link", { name: "Employee master list" })).toBeNull();
  expect(screen.queryByRole("button", { name: /People/ })).toBeNull();
});

it("lists the three printable vendor reports under suppliers and manufacturers", async () => {
  renderAt("/reports", ["CanViewSupplierDirectoryReport", "CanViewManufacturerDirectoryReport", "CanPrintApprovedVendorList"]);
  const group = await screen.findByRole("region", { name: "Suppliers and manufacturers" });
  expect(within(group).getByRole("link", { name: "Suppliers report" }).getAttribute("href")).toBe("/reports/supplier-directory");
  expect(within(group).getByRole("link", { name: "Manufacturers report" }).getAttribute("href")).toBe("/reports/manufacturer-directory");
  expect(within(group).getByRole("link", { name: "Approved vendor list" }).getAttribute("href")).toBe("/reports/approved-vendor-list");
});

it("prints the supplier directory with all requested columns", async () => {
  renderAt("/reports/supplier-directory", ["CanViewSupplierDirectoryReport"], {
    path: "/api/v1/report/supplier-directory", response: [{ id: "supplier-1", name: "West Supplies", type: 1,
      country: "Ghana", tradingCurrency: "Ghana Cedi", address: "Accra", contactPerson: "Ama", email: "ama@example.test", phone: "0201234567" }],
  });
  fireEvent.click(await screen.findByRole("button", { name: "Generate report" }));
  fireEvent.click(await screen.findByRole("button", { name: "Print" }));
  const print = within(await screen.findByRole("dialog", { name: /Suppliers report/ }));
  expect(print.getAllByRole("columnheader").filter((header) => header.getAttribute("scope") === "col").map((header) => header.textContent))
    .toEqual(["Name", "Type", "Country", "Trading currency", "Address", "Contact person", "Email", "Phone"]);
  expect(print.getByText("0201234567")).toBeTruthy();
});

it("prints the manufacturer directory with the manufacturer's own approval", async () => {
  renderAt("/reports/manufacturer-directory", ["CanViewManufacturerDirectoryReport"], {
    path: "/api/v1/report/manufacturer-directory", response: [{ id: "manufacturer-1", name: "Factory", country: "Ghana",
      email: "factory@example.test", address: "Accra", approvedOn: "2022-01-02", validUntil: "2023-02-03" }],
  });
  fireEvent.click(await screen.findByRole("button", { name: "Generate report" }));
  fireEvent.click(await screen.findByRole("button", { name: "Print" }));
  const print = within(await screen.findByRole("dialog", { name: /Manufacturers report/ }));
  expect(print.getAllByRole("columnheader").filter((header) => header.getAttribute("scope") === "col").map((header) => header.textContent))
    .toEqual(["Name", "Country", "Email", "Address", "Approval status", "Approved on", "Valid until"]);
  expect(print.getByText("Approval lapsed")).toBeTruthy();
  expect(print.getByText("2 Jan 2022")).toBeTruthy();
});

it("opens the same annexure print layout for the current approved vendor revision", async () => {
  renderAt("/reports/approved-vendor-list", ["CanPrintApprovedVendorList"], {
    path: "/api/v1/approved-vendor-list/current/print",
    response: { id: "list-1", revisionNumber: 17, status: 1, annexureNumber: "QA-07", lineCount: 0, lines: [] },
  });
  fireEvent.click(await screen.findByRole("button", { name: "Print preview" }));
  const print = within(await screen.findByRole("dialog", { name: /Approved vendor list, revision 17/ }));
  expect(print.getByRole("heading", { name: "Approved Manufacturer List for Raw Materials" })).toBeTruthy();
  expect(print.getByText("Approved by")).toBeTruthy();
});

it("refuses the vendor annexure report with only the vendor-list view permission", async () => {
  renderAt("/reports/approved-vendor-list", ["CanViewApprovedVendorList"]);
  await screen.findByText("Session ready");
  expect(await screen.findByText("You don't have access to this page")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Print preview" })).toBeNull();
});

it("no longer opens a report with the old group key", async () => {
  renderAt("/reports/approved-manufacturer-list", ["CanViewProcurementReport"]);
  await screen.findByText("Session ready");
  expect(await screen.findByText("You don't have access to this page")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Choose filters/ })).toBeNull();
});

it("refuses a report the user's role does not include", async () => {
  renderAt("/reports/employee-master-list", ["CanViewApprovedManufacturerListReport"]);
  await screen.findByText("Session ready");
  expect(await screen.findByText("You don't have access to this page")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Choose filters/ })).toBeNull();
});

it("opens an allowed report with its summary and detail tabs", async () => {
  renderAt("/reports/material-stock", ["CanViewMaterialStockSummaryReport", "CanViewMaterialStockDetailReport"]);
  await screen.findByText("Session ready");
  expect(await screen.findByRole("tab", { name: "Summary" })).toBeTruthy();
  expect(screen.getByRole("tab", { name: "Detail" })).toBeTruthy();
  expect(screen.getByRole("button", { name: /Choose filters/ })).toBeTruthy();
});

it("shows only the view the user holds when a report has two", async () => {
  renderAt("/reports/material-stock", ["CanViewMaterialStockDetailReport"]);
  await screen.findByText("Session ready");
  expect(await screen.findByRole("button", { name: /Choose filters/ })).toBeTruthy();
  expect(screen.queryByRole("tab", { name: "Summary" })).toBeNull();
});

it("shows the BMR issued by product tab only to holders of its own key", async () => {
  renderAt("/reports/bmr-issued?view=by-product", ["CanViewBmrIssuedByProductReport"]);
  await screen.findByText("Session ready");
  expect(await screen.findByRole("button", { name: /Choose filters/ })).toBeTruthy();
  expect(screen.queryByRole("tab", { name: "By date" })).toBeNull();
  cleanup(); forgetSession();
  renderAt("/reports/bmr-issued", ["CanViewBmrIssuedReport", "CanViewBmrIssuedByProductReport"]);
  await screen.findByText("Session ready");
  expect(await screen.findByRole("tab", { name: "By product" })).toBeTruthy();
});

it("opens a production report with its own key and not with a neighbouring production key", async () => {
  renderAt("/reports/production-monthly-report", ["CanViewProductionMonthlyReport"]);
  await screen.findByText("Session ready");
  expect(await screen.findByRole("button", { name: /Choose filters/ })).toBeTruthy();
  cleanup(); forgetSession();
  renderAt("/reports/batch-value", ["CanViewProductionMonthlyReport"]);
  await screen.findByText("Session ready");
  expect(await screen.findByText("You don't have access to this page")).toBeTruthy();
});

it("shows each specification kind only to holders of that kind's print key", async () => {
  renderAt("/reports/specifications", ["CanExportRawMaterialSpecification"]);
  await screen.findByText("Session ready");
  expect(await screen.findByRole("searchbox", { name: "Search raw material specifications" })).toBeTruthy();
  expect(screen.queryByRole("tab", { name: "Product" })).toBeNull();
  cleanup(); forgetSession();
  renderAt("/reports/specifications", ["CanViewProductionMonthlyReport"]);
  await screen.findByText("Session ready");
  expect(await screen.findByText("You don't have access to this page")).toBeTruthy();
});

it("opens each attendance analysis only with its own key", async () => {
  renderAt("/reports", ["CanViewAttendanceHoursReport", "CanViewDailyAttendanceReport"]);
  expect((await screen.findByRole("link", { name: "Attendance hours" })).getAttribute("href")).toBe("/reports/attendance-hours");
  expect(screen.queryByRole("link", { name: "Attendance exceptions" })).toBeNull();
  expect(screen.queryByRole("link", { name: "Attendance trend" })).toBeNull();
});

it("opens a customer's invoices, yearly and monthly, only with their own key", async () => {
  renderAt("/reports/customer-invoices", ["CanViewInvoicedProductsReport"]);
  await screen.findByText("Session ready");
  expect(await screen.findByText("You don't have access to this page")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Choose filters" })).toBeNull();
  cleanup(); forgetSession();
  renderAt("/reports/customer-invoices", ["CanViewCustomerInvoicesReport"]);
  expect(await screen.findByRole("button", { name: "Choose filters" })).toBeTruthy();
  expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["Yearly", "Monthly"]);
});
