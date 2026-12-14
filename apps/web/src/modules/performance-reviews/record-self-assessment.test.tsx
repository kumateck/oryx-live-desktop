// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { ReviewStatus, type Review } from "@/shared/performance/contracts";
import { goal, review } from "@/shared/performance/test-fixtures";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { ReviewDetailPage } from "./components/review-detail-page";

const waiting: Review = { ...review, status: ReviewStatus.SelfAssessment, goalRatings: [], selfAssessmentComments: null, selfAssessmentSubmittedAt: null, managerComments: null, managerSubmittedAt: null, overallRating: null };
function open(permissions: string[], row = waiting) {
  const backend = stubBackend({ permissions });
  const auth = backend.fetcher.getMockImplementation();
  const writes: { path: string; body: unknown }[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return auth ? auth(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method !== "GET") {
      writes.push({ path, body: await input.clone().json() });
      return new Response(null, { status: 204 });
    }
    if (path === "/api/v1/performance/goals") return Response.json({ data: [goal], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    if (path === `/api/v1/performance/reviews/${review.id}`) return Response.json(row);
    return new Response(null, { status: 404 });
  });
  rememberSession();
  const router = createMemoryRouter([{ path: "/hr/performance-reviews/:id", element: <ReviewDetailPage /> }], { initialEntries: [`/hr/performance-reviews/${review.id}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return writes;
}
const enter = "Enter self-assessment for the employee";
afterEach(() => { cleanup(); forgetSession(); });

it("lets HR enter an employee's self-assessment", async () => {
  const user = userEvent.setup();
  const writes = open(["CanViewPerformanceReviews", "CanRecordSelfAssessment", "CanViewTeamGoals", "CanViewOwnGoals"]);
  await user.click(await screen.findByRole("button", { name: enter }));
  const form = await screen.findByRole("region", { name: "Self-assessment for Employee" });
  await user.type(within(form).getByLabelText(`Achievement for ${goal.title} (%)`), "90");
  await user.type(within(form).getByLabelText("Comments"), "Told to HR.");
  await user.click(within(form).getByRole("button", { name: "Record self-assessment" }));
  await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Submit" }));
  await waitFor(() => expect(writes).toHaveLength(1));
  expect(writes[0]).toMatchObject({ path: `/api/v1/performance/reviews/${review.id}/self-assessment/on-behalf`, body: { comments: "Told to HR.", goalRatings: [{ goalId: goal.id, achievementPercentage: 90 }] } });
});

it("offers it to nobody without the key, and only while the review waits for it", async () => {
  const writes = open(["CanViewPerformanceReviews", "CanSubmitSelfAssessment", "CanViewTeamGoals", "CanViewOwnGoals"]);
  await screen.findByText(/Submitted: Not submitted/, { selector: "section:first-of-type p" });
  expect(screen.queryByRole("button", { name: enter })).toBeNull();
  cleanup(); forgetSession();
  open(["CanViewPerformanceReviews", "CanRecordSelfAssessment", "CanViewTeamGoals", "CanViewOwnGoals"], { ...review, selfAssessmentRecordedByName: "Efua Boateng" });
  expect(await screen.findByText(/Entered by Efua Boateng/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: enter })).toBeNull();
  expect(writes).toHaveLength(0);
});
