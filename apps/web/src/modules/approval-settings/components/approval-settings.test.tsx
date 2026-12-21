// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { forgetSession } from "@/test/backend";
import { mountSettings, settingsBackend } from "@/modules/settings-support/testing";
import { ApprovalEditor } from "./approval-editor";
import { ApprovalConfigurationsWorkspace } from "./approval-configurations-workspace";
import { approvalDefaults, approvalRecordSchema } from "../schemas/approval-settings-schema";
import { withoutWorkflow } from "../lib/documents";

afterEach(() => { cleanup(); forgetSession(); });
const record = approvalRecordSchema.parse({ id: "approval-one", itemType: "PurchaseOrder", escalationDuration: "2.03:04:05.1234567", approvalStages: [
  { role: { id: "role-one", name: "QA" }, user: null, required: true, order: 1 },
  { role: null, user: { id: "user-one", name: "Ada" }, required: false, order: 2 },
] });

it("filters approver roles by name and saves the chosen role on creation", async () => {
  const user = userEvent.setup();
  const close = vi.fn();
  const calls = settingsBackend(["CanCreateNewApproval"], (request) => {
    if (request.method === "POST") return Response.json("created-workflow");
    return Response.json(new URL(request.url).pathname.endsWith("Role")
      ? [{ id: "warehouse", name: "Warehouse Supervisor" }, { id: "procurement", name: "Procurement Manager" }]
      : []);
  });
  mountSettings(<ApprovalEditor onClose={close} />);
  await user.click(await screen.findByRole("combobox", { name: "Approval document" }));
  await user.type(await screen.findByPlaceholderText("Search documents"), "purchase");
  expect((await screen.findAllByRole("option")).map((item) => item.textContent)).toEqual(["Purchase Requisition", "Purchase Order"]);
  await user.click(screen.getByRole("option", { name: "Purchase Order" }));

  const role = await screen.findByRole("combobox", { name: "Approver role" });
  await waitFor(() => expect(role.hasAttribute("disabled")).toBe(false));
  await user.click(role);
  const search = await screen.findByPlaceholderText("Search roles");
  await user.type(search, "superV");
  expect(screen.queryByRole("option", { name: "Procurement Manager" })).toBeNull();
  expect(screen.getByRole("option", { name: "Warehouse Supervisor" })).toBeTruthy();
  await user.keyboard("{Enter}");
  expect(role.textContent).toContain("Warehouse Supervisor");
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(close).toHaveBeenCalledOnce());
  const save = calls.find((call) => call.method === "POST" && call.path === "/api/v1/approval");
  expect(JSON.parse(save?.body ?? "null")?.approvalStages).toEqual([{ roleId: "warehouse", required: true, order: 1 }]);
}, 10000);

it("saves reordered stages without changing required flags or delay", async () => {
  const close = vi.fn();
  const calls = settingsBackend(["CanViewApprovals", "CanEditApprovalWorkflow"], (request) => {
    if (request.method === "GET") return Response.json([{ id: new URL(request.url).pathname.endsWith("Role") ? "role-one" : "user-one", name: "Approver" }]);
    return new Response(null, { status: 204 });
  });
  mountSettings(<ApprovalEditor record={record} onClose={close} />);
  await screen.findAllByRole("checkbox", { name: "Required approval" });
  await waitFor(() => expect(calls.filter((call) => call.method === "GET")).toHaveLength(2));
  fireEvent.click(screen.getByRole("button", { name: "Move stage 2 up" }));
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(close).toHaveBeenCalledOnce());
  const save = calls.find((call) => call.method === "PUT");
  expect(save?.path).toBe("/api/v1/approval/approval-one"); expect(save?.subModule).toBe("Approvals");
  expect(JSON.parse(save?.body ?? "null")).toEqual({ itemType: "PurchaseOrder", escalationDuration: "2.03:04:05.1234567", approvalStages: [
    { userId: "user-one", required: false, order: 1 }, { roleId: "role-one", required: true, order: 2 },
  ] });
}, 10000);
it("searches workflows by the shown document name or an approver, which the server's internal names would miss", async () => {
  const user = userEvent.setup();
  const calls = settingsBackend(["CanViewApprovals"], (request) => Response.json(new URL(request.url).pathname.endsWith("/required-documents") ? []
    : { data: [record, { ...record, id: "tests", itemType: "Response", approvalStages: [{ role: { id: "gm", name: "General Manager" }, user: null, required: true, order: 1 }] }], totalRecordCount: 2 }));
  mountSettings(<ApprovalConfigurationsWorkspace />, "/settings/approvals");
  await screen.findByText("Purchase Order");
  const search = screen.getByRole("textbox", { name: "Search approval workflows" });
  await user.type(search, "test results");
  expect(screen.getByText("Test results (Response)")).toBeTruthy();
  expect(screen.queryByText("Purchase Order")).toBeNull();
  await user.clear(search); await user.type(search, "ada");
  expect(screen.getByText("Purchase Order")).toBeTruthy();
  await user.clear(search); await user.type(search, "zzz");
  expect(screen.getByText("No workflows match this search")).toBeTruthy();
  expect(calls.filter((call) => call.path === "/api/v1/approval")).toHaveLength(1);
});
it("hides unauthorized workflow actions and never calls the non-persisting delegation endpoint", async () => {
  const calls = settingsBackend(["CanViewApprovals"], () => Response.json({ data: [record], totalRecordCount: 1 }));
  mountSettings(<ApprovalConfigurationsWorkspace />, "/settings/approvals");
  await screen.findByText("Purchase Order");
  expect(screen.queryByRole("button", { name: "Create workflow" })).toBeNull();
  expect(screen.queryByRole("button", { name: /^Actions for/ })).toBeNull();
  expect(screen.getByText(/Timed delegation is unavailable/)).toBeTruthy();
  expect(calls.every((call) => ["/api/v1/approval", "/api/v1/approval/required-documents"].includes(call.path) && call.method === "GET")).toBe(true);
});

const missing = (configured: string[] = []) => ["PayrollRun", "CostingPriceList", "ShipmentDiscrepancy", "StockDiscrepancy", "ResponseMaterial", "ResponseProductFinished", "ResponseProductIntermediateGeneral", "ResponseProductIntermediateBeta"]
  .map((itemType) => ({ itemType, configured: configured.includes(itemType), approvalId: itemType === "CostingPriceList" ? "price-workflow" : null }));
const settingsPage = (permissions: string[], required: object) => settingsBackend(permissions, (request) =>
  Response.json(new URL(request.url).pathname.endsWith("/required-documents") ? required : { data: [record], totalRecordCount: 1 }));

it("lists the documents nobody can approve yet, each linked to where it is set up", async () => {
  settingsPage(["CanViewApprovals", "CanCreateNewApproval", "CanEditApprovalWorkflow"], missing(["StockDiscrepancy"]));
  mountSettings(<ApprovalConfigurationsWorkspace />, "/settings/approvals");
  const href = async (name: string) => (await screen.findByRole("link", { name })).getAttribute("href");
  expect(await href("Set up payroll")).toBe("/settings/approvals/create?document=PayrollRun");
  // This one exists but names no required approver, so it is corrected rather than created twice.
  expect(await href("Set up price lists")).toBe("/settings/approvals/edit/price-workflow");
  // One shared document covers every kind of test.
  expect(await href("Set up test results")).toBe("/settings/approvals/create?document=Response");
  expect(screen.queryByText(/Set up material test results/)).toBeNull();
  expect(screen.queryByText(/stock discrepancies/)).toBeNull();
});

it("only names them for someone who cannot add a workflow, and says nothing when all are set up", async () => {
  settingsPage(["CanViewApprovals"], missing(["ResponseMaterial"]));
  mountSettings(<ApprovalConfigurationsWorkspace />, "/settings/approvals");
  expect(await screen.findByText("payroll")).toBeTruthy();
  expect(screen.getByText("finished product test results")).toBeTruthy();
  expect(screen.queryByText("material test results")).toBeNull();
  expect(screen.queryByRole("link", { name: /^Set up/ })).toBeNull();
  cleanup(); forgetSession();
  settingsPage(["CanViewApprovals"], missing().map((row) => ({ ...row, configured: true })));
  mountSettings(<ApprovalConfigurationsWorkspace />, "/settings/approvals");
  await screen.findByText("Purchase Order");
  expect(screen.queryByRole("note", { name: "Approval documents needed" })).toBeNull();
});

it("opens a new workflow with the document already chosen, and ignores one it does not know", async () => {
  settingsBackend(["CanCreateNewApproval"], () => Response.json([]));
  mountSettings(<ApprovalEditor document="PayrollRun" onClose={vi.fn()} />);
  expect((await screen.findByRole("combobox", { name: "Approval document" })).textContent).toContain("Payroll Run");
  expect(approvalDefaults(undefined, "Nonsense").document).toBeNull();
});

it("says what removing a workflow means for that document", () => {
  expect(withoutWorkflow("PayrollRun")).toContain("cannot be submitted or approved");
  expect(withoutWorkflow("QcSpecification")).toContain("cannot be submitted or approved");
  expect(withoutWorkflow("ResponseMaterial")).toContain("shared Test results workflow");
  expect(withoutWorkflow("PurchaseOrder")).toContain("the system approves new ones");
});

it("explains the malformed legacy Stock configuration without recreating or changing routing", async () => {
  const stock = { id: "legacy-stock", itemType: "Stock", escalationDuration: "00:00:00", approvalStages: [false, true, false].map((required) => ({ required, order: 0, role: null, user: null })) };
  const current = { ...record, id: "current-stock-requisition", itemType: "StockRequisition" };
  const calls = settingsBackend(["CanViewApprovals", "CanEditApprovalWorkflow"], () => Response.json({ data: [stock, current], totalRecordCount: 2 }));
  mountSettings(<ApprovalConfigurationsWorkspace />, "/settings/approvals");
  expect(await screen.findByText("Stock Requisition")).toBeTruthy();
  expect(screen.getByText(/legacy Stock configuration is separate from Stock Requisition routing/)).toBeTruthy();
  expect(screen.getByText(/unique stage numbers starting at 1/)).toBeTruthy();
  expect(screen.queryByText(/Recreate/)).toBeNull();
  expect(screen.queryByRole("button", { name: /Actions for Stock$/ })).toBeNull();
  expect(screen.getByRole("link", { name: "Repair Stock workflow" }).getAttribute("href")).toBe("/settings/approvals/edit/legacy-stock");
  expect(calls.every((call) => call.method === "GET")).toBe(true);
});

it("lets the administrator add a packaging specialist to the supervisor's approval level", async () => {
  const shared = { id: "warehouse", name: "Warehouse Supervisor" };
  const specialist = { id: "packaging", name: "Package Warehouse Supervisor" };
  const workflow = approvalRecordSchema.parse({ ...record, itemType: "PackageStockAdjustment",
    approvalStages: [{ role: shared, required: true, order: 1 }],
  });
  const close = vi.fn();
  const calls = settingsBackend(["CanViewApprovals", "CanEditApprovalWorkflow"], (request) => {
    if (request.method === "GET") return Response.json(new URL(request.url).pathname.endsWith("Role") ? [shared, specialist] : []);
    return new Response(null, { status: 204 });
  });
  mountSettings(<ApprovalEditor record={workflow} onClose={close} />);
  const alternatives = await screen.findByRole("button", { name: "Alternative approver roles" });
  await waitFor(() => expect(alternatives.hasAttribute("disabled")).toBe(false));
  fireEvent.click(alternatives);
  fireEvent.click(await screen.findByRole("checkbox", { name: "Package Warehouse Supervisor" }));
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(close).toHaveBeenCalledOnce());
  const save = calls.find((call) => call.method === "PUT");
  expect(JSON.parse(save?.body ?? "null").approvalStages).toEqual([
    { roleId: shared.id, required: true, order: 1 },
    { roleId: specialist.id, required: true, order: 1 },
  ]);
}, 10000);
