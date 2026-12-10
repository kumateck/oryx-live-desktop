// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { RouteAccess } from "@/components/shell/route-access";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { chooseAction } from "@/test/menu";
import { DisposalRegisterPage } from "./components/disposal-register-page";
import { disposalPath, disposalPermissions } from "./lib/disposals";

afterEach(() => { cleanup(); forgetSession(); });
const requestNote = "Expired on shelf\nSegregated by the warehouse team.";

function open(permissions: string[]) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const reads: string[] = [];
  const writes: { path: string; body: string }[] = [];
  let status = 0;
  const fallback = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return fallback ? fallback(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    const root = "/api/v1/material-disposals/packaging";
    if (input.method === "GET" && url.pathname === root) {
      reads.push(url.pathname);
      const visible = Number(url.searchParams.get("status")) === status;
      return Response.json({ data: visible ? [{ id: "disp-1", status, materialName: "Carton", batchNumber: "PACK-1", arNumber: "AR-71",
        warehouseName: "Packaging", shelfName: "P1", quantity: 20, unit: "pcs", requestedBy: "Warehouse", ownRequest: false,
        requestReason: requestNote, ...(status === 3 ? { disposalReference: "Certificate 7", disposedBy: "Stores",
          disposedAt: "2026-12-01T08:00:00Z" } : {}) }] : [], totalRecordCount: visible ? 1 : 0 });
    }
    if (input.method === "POST" && url.pathname.startsWith(root + "/disp-1/")) {
      writes.push({ path: url.pathname, body: await input.text() });
      status = url.pathname.endsWith("/approve") ? 1 : 3;
      return new Response(null, { status: 204 });
    }
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: disposalPath, element: <RouteAccess><DisposalRegisterPage /></RouteAccess> }], { initialEntries: [disposalPath] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { reads, writes };
}

it("blocks the register before loading stock without either variant view key", async () => {
  const { reads } = open([disposalPermissions[1].request]);
  expect(await screen.findByRole("heading", { name: "You don't have access to this page" })).toBeTruthy();
  expect(reads).toEqual([]);
});

it("routes packaging approval and permanent disposal separately and shows the disposed evidence", async () => {
  const permissions = disposalPermissions[1];
  const { reads, writes } = open([permissions.view, permissions.approve, permissions.complete]);
  const user = userEvent.setup();
  await screen.findByText("AR AR-71");
  await chooseAction("Actions for PACK-1", "Approve disposal");
  let dialog = await screen.findByRole("dialog");
  expect(await within(dialog).findByText("Disposal request note")).toBeTruthy();
  expect(within(dialog).getByText(/Expired on shelf/).textContent).toBe(requestNote);
  const reason = await within(dialog).findByRole<HTMLTextAreaElement>("textbox", { name: "Review reason" });
  expect(reason.value).toBe("");
  await user.type(reason, "QA approved");
  await user.click(within(dialog).getByRole("button", { name: "Approve disposal" }));
  await waitFor(() => expect(writes).toHaveLength(1));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await user.click(screen.getByRole("button", { name: "Approved for disposal" }));
  await chooseAction("Actions for PACK-1", "Record permanent disposal");
  dialog = await screen.findByRole("dialog");
  await user.type(await within(dialog).findByRole("textbox", { name: "Disposal evidence or certificate reference" }), "Certificate 7");
  await user.click(within(dialog).getByRole("button", { name: "Record permanent disposal" }));
  await waitFor(() => expect(writes).toHaveLength(2));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await user.click(screen.getByRole("button", { name: "Disposed" }));
  expect(await screen.findByText("Certificate 7")).toBeTruthy();
  expect(writes.map(entry => [entry.path, JSON.parse(entry.body)])).toEqual([
    ["/api/v1/material-disposals/packaging/disp-1/approve", { reason: "QA approved" }],
    ["/api/v1/material-disposals/packaging/disp-1/complete", { reason: "Certificate 7" }],
  ]);
  expect(new Set(reads)).toEqual(new Set(["/api/v1/material-disposals/packaging"]));
});

it("shows the same request note in the rejection dialog", async () => {
  const permissions = disposalPermissions[1];
  open([permissions.view, permissions.reject]);
  await screen.findByText("AR AR-71");
  await chooseAction("Actions for PACK-1", "Reject disposal");
  const dialog = await screen.findByRole("dialog", { name: /Reject disposal/ });
  expect(within(dialog).getByText(/Expired on shelf/).textContent).toBe(requestNote);
});
