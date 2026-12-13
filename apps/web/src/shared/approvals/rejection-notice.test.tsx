// @vitest-environment jsdom
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { forgetSession, rememberSession, stubBackend } from "../../test/backend";
import { ApiProvider } from "../api/api-provider";
import { SessionProvider } from "../auth/session-provider";
import { ApprovalBadge } from "./approval-badge";
import { RejectionNotice } from "./rejection-notice";

afterEach(() => { cleanup(); forgetSession(); });

const key = "CanEditBillingSheet";
const rejection = { rejectedAt: "2026-12-01T09:00:00Z", rejectedBy: "Kofi Mensah", reason: "<p>The freight charge is missing</p>", canResubmit: true };
interface Call { method: string; path: string; body: object | null }

function show(permissions: string[], answer: object | null, refuse?: string) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const calls: Call[] = [];
  const onChanged = vi.fn();
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const text = input.method === "GET" ? "" : await input.clone().text();
    const path = new URL(input.url).pathname;
    calls.push({ method: input.method, path, body: text ? JSON.parse(text) as object : null });
    if (input.method !== "GET") return refuse ? Response.json({ title: "Refused", detail: refuse, status: 400, errors: [{ code: "x", description: refuse }] }, { status: 400 }) : new Response(null, { status: 204 });
    return path === "/api/v1/approval/rejection/BillingSheet/b1" && answer ? Response.json(answer) : new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/", element: <RejectionNotice modelType="BillingSheet" modelId="b1" label="billing sheet" require={key} onChanged={onChanged}
    correction={{ label: "Correct it", require: key, dialog: () => <p>Correction form</p> }} /> }]);
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { onChanged, sent: () => calls.filter((call) => call.method !== "GET") };
}

it("shows who rejected it and why, and submits it again with a note", async () => {
  const user = userEvent.setup();
  const page = show([key], rejection);
  expect(await screen.findByText("The freight charge is missing")).toBeTruthy();
  expect(screen.getByText(/By Kofi Mensah/)).toBeTruthy();
  await user.click(await screen.findByRole("button", { name: "Submit again" }));
  const dialog = await screen.findByRole("dialog");
  await user.type(within(dialog).getByLabelText("Comment (optional)"), "Freight added");
  await user.click(within(dialog).getByRole("button", { name: "Submit again" }));
  await waitFor(() => expect(page.sent()).toEqual([{ method: "POST", path: "/api/v1/approval/resubmit/BillingSheet/b1", body: { comments: "Freight added" } }]));
  await waitFor(() => expect(page.onChanged).toHaveBeenCalledTimes(1));
}, 20_000);

it("shows the reason but no action to someone without the key", async () => {
  const page = show(["CanViewBillingSheet"], rejection);
  expect(await screen.findByText("The freight charge is missing")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Submit again" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Correct it" })).toBeNull();
  expect(page.sent()).toEqual([]);
}, 20_000);

it("does not offer to submit what the server will not take", async () => {
  show([key], { ...rejection, canResubmit: false });
  expect(await screen.findByText("The freight charge is missing")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Submit again" })).toBeNull();
}, 20_000);

it("keeps the dialog open with the server's reason when it refuses", async () => {
  const user = userEvent.setup();
  const page = show([key], rejection, "This document is no longer rejected.");
  await user.click(await screen.findByRole("button", { name: "Submit again" }));
  const dialog = await screen.findByRole("dialog");
  await user.click(within(dialog).getByRole("button", { name: "Submit again" }));
  expect(await within(dialog).findByText(/no longer rejected/)).toBeTruthy();
  expect(page.onChanged).not.toHaveBeenCalled();
}, 20_000);

it("names where an approval stands", () => {
  render(<><ApprovalBadge approved rejected /><ApprovalBadge approved={false} rejected /><ApprovalBadge approved={false} rejected={false} /></>);
  expect(screen.getByText("Approved")).toBeTruthy();
  expect(screen.getByText("Rejected")).toBeTruthy();
  expect(screen.getByText("Awaiting approval")).toBeTruthy();
});
