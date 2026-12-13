// @vitest-environment jsdom
import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { mountSettings, settingsBackend } from "@/modules/settings-support/testing";
import { atrApprovalDocument } from "@/modules/analytical-test-requests/lib/atr";
import { forgetSession } from "@/test/backend";
import { MissingApprovalNotice } from "./missing-approval-notice";

afterEach(() => { cleanup(); forgetSession(); });
const show = (permissions: string[], answer: () => Response) => {
  const calls = settingsBackend(permissions, answer);
  mountSettings(<><p>Page</p><MissingApprovalNotice type="PayrollRun" /></>);
  return calls;
};
const row = (configured: boolean, approvalId: string | null = null) => () => Response.json([{ itemType: "PayrollRun", configured, approvalId }]);

it("says payroll cannot be approved yet and links whoever may set it up", async () => {
  show(["CanCreateNewApproval"], row(false));
  expect(await screen.findByText("No approval document is set up for payroll")).toBeTruthy();
  expect(screen.getByText(/The system does not approve payroll by itself/)).toBeTruthy();
  expect(screen.getByRole("link", { name: "Set up approval document" }).getAttribute("href")).toBe("/settings/approvals/create?document=PayrollRun");
});

it("tells everyone else whom to ask, including when the document is there but they may not edit it", async () => {
  show(["CanCreateNewApproval"], row(false, "existing"));
  expect(await screen.findByText(/Ask someone who manages Settings → Approvals/)).toBeTruthy();
  expect(screen.queryByRole("link")).toBeNull();
});

it.each([["set up", row(true)], ["unavailable", () => new Response(null, { status: 500 })]])("shows nothing when it is %s", async (_name, answer) => {
  const calls = show(["CanCreateNewApproval"], answer);
  await screen.findByText("Page");
  await waitFor(() => expect(calls.some((call) => call.path === "/api/v1/approval/required-documents")).toBe(true));
  expect(screen.queryByRole("note")).toBeNull();
});

it("names the approval document a product's results go through", () => {
  expect(atrApprovalDocument({ stage: 2, division: 0 })).toBe("ResponseProductFinished");
  expect(atrApprovalDocument({ stage: 1, division: 0 })).toBe("ResponseProductIntermediateBeta");
  expect(atrApprovalDocument({ stage: 0, division: 1 })).toBe("ResponseProductIntermediateGeneral");
  expect(atrApprovalDocument({ stage: 0, division: null })).toBe("ResponseProductIntermediateGeneral");
});
