// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider, useCurrentUser } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import type { DecisionEvidence } from "../api/decision-evidence";
import { approvalSchema } from "../schemas/approval-schema";
import { useApprovalDecision } from "./use-approval-decision";

const entity = { id: "req", modelType: "StockRequisition", contentRevision: 0, approvalLogs: [] };
const lot = (remaining: number) => ({ batch: { id: "lot", remainingQuantity: remaining, reservedQuantity: 0 }, quantityToTake: 5 });
const line = (id: string, quantity: number, remaining: number) => ({ id, material: { id: `m-${id}`, kind: 0 }, uoM: { id: "kg" }, quantity, status: 0, batches: [lot(remaining)] });
const reviewed = { id: "req", code: "RM/N/26/199", requisitionType: 0, status: 0, approved: false, contentRevision: 0, items: [line("a", 10, 100), line("b", 20, 200)] };
const evidence: DecisionEvidence = { entries: [{ url: "/api/v1/requisition/req", data: reviewed }] };
// Other issues moved stock and the server listed the lines in another order: the request itself is unchanged.
const moved = { ...reviewed, items: [line("b", 20, 150), line("a", 10, 40)] };
const edited = { ...reviewed, items: [line("a", 12, 100), line("b", 20, 200)] };

function Approval() {
  const user = useCurrentUser();
  const approval = approvalSchema.parse(entity);
  if (!approval) throw new Error("Fixture approval missing");
  const decision = useApprovalDecision(approval, "approve", evidence);
  const [message, setMessage] = useState("");
  return <><span>{user ? "Signed in" : "Loading session"}</span><button disabled={!decision.allowed || decision.busy} onClick={async () => setMessage(await decision.submit("", null) ?? "Approved")}>Approve</button>
    <output aria-label="Decision result">{message}</output></>;
}
afterEach(() => { cleanup(); forgetSession(); });
it.each(["moved", "edited"] as const)("compares only the requested lines of a stock requisition: %s", async mode => {
  const backend = stubBackend({ permissions: ["CanViewPendingApprovals", "CanApprovePendingApproval"] });
  rememberSession(); const session = backend.fetcher.getMockImplementation();
  const writes: { contentRevision: number | null }[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (path === "/api/v1/approval/my-pending/StockRequisition/req") return Response.json(entity);
    if (path === "/api/v1/requisition/req") return Response.json(mode === "moved" ? moved : edited);
    if (path === "/api/v1/approval/approve/StockRequisition/req") {
      const body: { contentRevision?: number } = await input.json();
      writes.push({ contentRevision: body.contentRevision ?? null }); return new Response(null, { status: 204 });
    }
    return session ? session(input, init) : new Response(null, { status: 404 });
  });
  render(<SessionProvider><ApiProvider><Approval /></ApiProvider></SessionProvider>);
  await screen.findByText("Signed in");
  const button = screen.getByRole("button", { name: "Approve" });
  await waitFor(() => expect(button.hasAttribute("disabled")).toBe(false));
  await userEvent.click(button);
  const result = screen.getByRole("status", { name: "Decision result" });
  await waitFor(() => expect(result.textContent).not.toBe(""));
  if (mode === "moved") { expect(result.textContent).toBe("Approved"); expect(writes).toEqual([{ contentRevision: 0 }]); }
  else { expect(result.textContent).toContain("record changed"); expect(writes).toEqual([]); }
});
