// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { SessionReady } from "@/test/session-ready";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { ApprovalBadge } from "./approval-badge";

const request = { modelType: "JobRequest", modelId: "b9b5d0c0-5d9c-4043-a2c0-4a2958953498" };

function mount(permissions: string[]) {
  const backend = stubBackend({ permissions });
  const auth = backend.fetcher.getMockImplementation();
  const server = { pending: true, assignees: ["QA Manager (role)"], reads: 0 };
  backend.fetcher.mockImplementation(async (input, init) => {
    if (input instanceof Request && new URL(input.url).pathname === `/api/v1/approval/requests/${request.modelType}/${request.modelId}/routing`) {
      server.reads++;
      return Response.json({ pending: server.pending, assignees: server.assignees });
    }
    return auth ? auth(input, init) : new Response(null, { status: 404 });
  });
  rememberSession();
  render(<SessionProvider><SessionReady><ApiProvider>
    <ApprovalBadge approved={false} rejected={false} waitingLabel="Pending approval" request={request} />
  </ApiProvider></SessionReady></SessionProvider>);
  return server;
}

afterEach(() => { cleanup(); forgetSession(); });

it("shows the current assignee beside pending approval and refreshes when the page regains focus", async () => {
  const server = mount(["CanViewOwnApprovalRouting"]);
  expect(await screen.findByText("QA Manager (role)")).toBeTruthy();
  expect(screen.getByText("Pending approval").parentElement?.textContent).toContain("Waiting on QA Manager (role)");
  server.assignees = ["Ama Mensah"];
  act(() => { window.dispatchEvent(new Event("focus")); });
  expect(await screen.findByText("Ama Mensah")).toBeTruthy();
  expect(screen.queryByText("QA Manager (role)")).toBeNull();
  server.pending = false;
  act(() => { window.dispatchEvent(new Event("focus")); });
  await waitFor(() => expect(screen.queryByText("Ama Mensah")).toBeNull());
});

it("keeps the status without fetching the assignment for a caller without the key", async () => {
  const server = mount([]);
  expect(await screen.findByText("Pending approval")).toBeTruthy();
  expect(server.reads).toBe(0);
});
