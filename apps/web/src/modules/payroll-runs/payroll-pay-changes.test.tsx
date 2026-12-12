// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { PayrollDetailPage } from "./components/payroll-detail-page";
import { employeeId, payrollRun, runId } from "./payroll-fixture";
const change = {
  employeeId, employeeName: "Ama Test", staffNumber: "S1", kind: 0, description: null, amount: 1200, previousAmount: 1000, removed: false,
  effectiveFrom: "2026-10-01T00:00:00Z", changedBy: "Kofi Clerk", changedAt: "2026-10-05T09:00:00Z",
};
function open(permissions: string[]) {
  const backend = stubBackend({ permissions });
  const auth = backend.fetcher.getMockImplementation();
  const reads: string[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return auth ? auth(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    reads.push(path);
    if (path === `/api/v1/payroll/runs/${runId}`) return Response.json(payrollRun);
    if (path.endsWith("/pay-changes")) return Response.json([change]);
    return new Response(null, { status: 404 });
  });
  rememberSession();
  const router = createMemoryRouter([{ path: "/hr/payroll-runs/:id", element: <PayrollDetailPage /> }], { initialEntries: [`/hr/payroll-runs/${runId}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return reads;
}
afterEach(() => { cleanup(); forgetSession(); });
it("shows who entered each pay change, with the salary it replaced", async () => {
  open(["CanViewPayrollRuns", "CanViewCompensation"]);
  expect(await screen.findByText("Ama Test")).toBeTruthy();
  expect(screen.getByText("Kofi Clerk")).toBeTruthy();
  expect(screen.getByText("1,000.00")).toBeTruthy();
});
it("neither shows nor requests pay changes without access to compensation", async () => {
  const reads = open(["CanViewPayrollRuns", "CanExportBankAdvice"]);
  expect(await screen.findByText("Bank advice and the tax and pension returns are available once this payroll is approved.")).toBeTruthy();
  expect(screen.queryByText("Pay changes in this run")).toBeNull();
  expect(reads.some((path) => path.endsWith("/pay-changes"))).toBe(false);
});
