// @vitest-environment jsdom
import userEvent from "@testing-library/user-event";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "../../../../shared/api/api-provider";
import { SessionProvider } from "../../../../shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "../../../../test/backend";
import { chooseAction, openMenu } from "../../../../test/menu";
import { ProcedureSection } from "./procedure-section";

afterEach(() => { cleanup(); forgetSession(); });

const id = "658da105-a506-44a9-8ff5-8d005a54f294";
const routes = [
  { id: "r1", order: 1, operation: { id: "op-test", name: "Testing" }, estimatedTime: "2 hours", isCritical: true, workCenters: [{ workCenter: { id: "w1", name: "Lab" } }],
    responsibleUsers: [{ user: { id: "u1", name: "Ama" }, action: 7 }], responsibleRoles: [{ role: { id: "role-1", name: "Operator" }, action: 2 }] },
  { id: "r2", order: 2, operation: { id: "op-pack", name: "Packing" }, isCritical: false, workCenters: [{ workCenter: { id: "w2", name: "Line 2" } }],
    responsibleUsers: [], responsibleRoles: [{ role: { id: "role-1", name: "Operator" }, action: 2 }] },
];

function open(saved: object[] = routes, analyticalRawData: object[] = []) {
  const backend = stubBackend({ permissions: ["CanEditProductionProductInfo", "CanAddProductionProductBom", "CanEditProductionProductBom", "CanDeleteProductionProductBom", "CanArchiveProductionProductBom", "CanAddProductionProductPackingMaterials", "CanEditProductionProductPackingMaterials", "CanDeleteProductionProductPackingMaterials", "CanAddProductionProductPackingStyles", "CanEditProductionProductPackingStyles", "CanDeleteProductionProductPackingStyles", "CanEditProductionProductPackingOrder", "CanAddProductionProductProcedure", "CanEditProductionProductProcedure", "CanDeleteProductionProductProcedure"] });
  rememberSession();
  const calls: { method: string; path: string; body: string }[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method !== "GET" && path !== "/api/v1/collection") calls.push({ method: input.method, path, body: await input.clone().text() });
    if (path === `/api/v1/product/${id}/routes`) return input.method === "GET" ? Response.json(saved) : new Response(null, { status: 204 });
    if (path === "/api/v1/collection/operations") return Response.json([{ id: "op-test", name: "Testing" }, { id: "op-pack", name: "Packing" }, { id: "op-mix", name: "Mixing" }]);
    if (path === "/api/v1/collection") return Response.json({ WorkCenter: [{ id: "w1", name: "Lab" }], Role: [{ id: "role-1", name: "Operator" }, { id: "role-2", name: "Warehouse supervisor" }, { id: "role-3", name: "QA Manager" }], User: [{ id: "u1", name: "Ama" }] });
    if (path === `/api/v1/product-ard/product/${id}`) return Response.json(analyticalRawData);
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/", element: <ProcedureSection productId={id} departmentId="dept-1" /> }]);
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}

it("lists the steps with who is responsible and saves the remaining steps renumbered", async () => {
  const calls = open();
  const row = (await screen.findByText("Testing")).closest("tr");
  if (!row) throw new Error("row not found");
  expect(within(row).getByText("Critical")).toBeTruthy();
  expect(within(row).getByText("2 hours")).toBeTruthy();
  expect(within(row).getByRole("button", { name: "Responsible for Testing: 1 user, 1 role" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Copy procedure" })).toBeTruthy();
  await openMenu("Copy procedure");
  expect(screen.getByRole("menuitem", { name: /^Copy to products/ })).toBeTruthy();
  fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
  await chooseAction("Actions for Testing", "Remove");
  fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Remove" }));
  await waitFor(() => expect(screen.queryByText("Testing")).toBeNull());
  // Only a saved procedure can be copied.
  expect(screen.queryByRole("button", { name: "Copy procedure" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Save procedure" }));
  await waitFor(() => expect(calls.length).toBe(1));
  expect(JSON.parse(calls[0]?.body ?? "[]")).toEqual([{ operationId: "op-pack", order: 1, isCritical: false, estimatedTime: null, workCenters: [{ workCenterId: "w2" }],
    responsibleUsers: [], responsibleRoles: [{ roleId: "role-1", action: 2, productAnalyticalRawDataId: null }] }]);
});

it("explains what a new step is missing before adding it", async () => {
  const calls = open();
  await screen.findByText("Testing");
  fireEvent.click(screen.getByRole("button", { name: "Add step" }));
  const dialog = await screen.findByRole("dialog");
  await chooseAction("Add responsible", "Role");
  expect(await within(dialog).findByText("Role 1")).toBeTruthy();
  fireEvent.click(within(dialog).getByRole("button", { name: "Add step" }));
  expect(await within(dialog).findByText("Choose an operation")).toBeTruthy();
  expect(await within(dialog).findByText("Choose who is responsible")).toBeTruthy();
  expect(await within(dialog).findByText("Choose an instruction")).toBeTruthy();
  fireEvent.click(within(dialog).getByRole("button", { name: "Remove responsible role 1" }));
  fireEvent.click(within(dialog).getByRole("switch", { name: "Critical step" }));
  fireEvent.click(within(dialog).getByRole("button", { name: "Add step" }));
  expect((await within(dialog).findByText("Add at least one responsible user or role"))).toBeTruthy();
  expect(calls).toEqual([]);
});

it("saves an automated step after its last responsible party is removed", async () => {
  const calls = open(routes.filter((route) => !route.isCritical));
  await chooseAction("Actions for Packing", "Edit");
  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getByText(/Optional for automated steps/)).toBeTruthy();
  fireEvent.click(within(dialog).getByRole("button", { name: "Remove responsible role 1" }));
  fireEvent.click(within(dialog).getByRole("button", { name: "Update step" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(screen.getByText("Nobody assigned")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Save procedure" }));
  await waitFor(() => expect(calls).toHaveLength(1));
  expect(JSON.parse(calls[0]?.body ?? "[]")).toEqual([{ operationId: "op-pack", order: 1, isCritical: false,
    estimatedTime: null, workCenters: [{ workCenterId: "w2" }], responsibleUsers: [], responsibleRoles: [] }]);
});

it("refuses to save an empty procedure", async () => {
  const calls = open([routes[1]!]);
  await chooseAction("Actions for Packing", "Remove");
  fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Remove" }));
  fireEvent.click(await screen.findByRole("button", { name: "Save procedure" }));
  expect((await screen.findByRole("alert")).textContent).toBe("Add at least one step.");
  expect(calls).toEqual([]);
});

it("opens a copied ATR with its destination document and stage already selected", async () => {
  const ard = { id: "target-bulk-ard", stage: 1, productStandardTestProcedure: { stpNumber: "STP-TARGET" } };
  open([{ ...routes[0], responsibleUsers: [{ user: { id: "u1", name: "Ama" }, action: 7, productAnalyticalRawData: ard }], responsibleRoles: [] }], [ard]);
  await chooseAction("Actions for Testing", "Edit");
  const dialog = within(await screen.findByRole("dialog"));
  expect(await dialog.findByRole("combobox", { name: /Analytical raw data \/ ATR stage/ })).toBeTruthy();
  expect(dialog.getByRole("combobox", { name: /Analytical raw data \/ ATR stage/ }).textContent).toContain("STP-TARGET (Bulk)");
  fireEvent.click(dialog.getByRole("button", { name: "Update step" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

it("finds a responsible role by typing part of its name", async () => {
  const user = userEvent.setup();
  open();
  await screen.findByText("Testing");
  fireEvent.click(screen.getByRole("button", { name: "Add step" }));
  const dialog = await screen.findByRole("dialog");
  await chooseAction("Add responsible", "Role");
  await user.click(await within(dialog).findByRole("combobox", { name: "Role" }));
  await user.type(await screen.findByRole("combobox", { name: "Search Role" }), "super");
  expect(screen.queryByRole("option", { name: "QA Manager" })).toBeNull();
  await user.click(await screen.findByRole("option", { name: "Warehouse supervisor" }));
  expect(within(dialog).getByRole("combobox", { name: "Role" }).textContent).toContain("Warehouse supervisor");
});
