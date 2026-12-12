// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "../../../shared/api/api-provider";
import { SessionProvider } from "../../../shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "../../../test/backend";
import { buildWorkbook } from "../lib/workbook";
import { UploadCenterPage } from "./upload-center-page";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const attendanceAnswer = { saved: 0, alreadySaved: 1, days: [{ date: "2026-10-15T00:00:00Z", saved: 0, alreadySaved: 1 }], skipped: [{ row: 2, staffNumber: "E1", reason: "No employee has the staff number 'E1'." }] };

function open(permissions: string[], answers: Record<string, object> = {}) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const calls: { method: string; path: string; search: string }[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    if (input.method !== "GET") { calls.push({ method: input.method, path: url.pathname, search: url.search }); const answer = answers[url.pathname] ?? (url.pathname === "/api/v1/attendance-records/upload" ? attendanceAnswer : undefined); return answer ? Response.json(answer) : new Response(null, { status: 204 }); }
    const found = answers[url.pathname];
    if (found) return Response.json(found);
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/", element: <UploadCenterPage /> }]);
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}

it("shows only the uploads the user may make, and sends a sheet only once its rows are clean", async () => {
  const user = userEvent.setup();
  const calls = open(["CanSubmitShiftScheduleReportUpload", "CanSubmitAttendanceReportUpload"]);
  expect(await screen.findByRole("tab", { name: "Attendance" })).toBeTruthy();
  expect(screen.queryByRole("tab", { name: "Material stock" })).toBeNull();
  const file = await buildWorkbook([{ EmpId: "E1", Name: "Ama", Time: "2026-10-15 08:00", WorkState: "In" }, { EmpId: "", Name: "Kofi", Time: "2026-10-15 08:05", WorkState: "In" }],
    ["EmpId", "Name", "Time", "WorkState"], "attendance.xlsx");
  fireEvent.change(screen.getByLabelText(/Sheet/), { target: { files: [file] } });
  expect(await screen.findByText("Employee ID is empty")).toBeTruthy();
  expect((screen.getByRole("button", { name: /Submit upload/ }) as HTMLButtonElement).disabled).toBe(true);
  await user.click(screen.getByRole("button", { name: "Remove row 2" }));
  await user.click(await screen.findByRole("button", { name: "Remove row" }));
  await waitFor(() => expect((screen.getByRole("button", { name: /Submit upload/ }) as HTMLButtonElement).disabled).toBe(false));
  await user.click(screen.getByRole("button", { name: /Submit upload/ }));
  await user.click(await screen.findByRole("button", { name: "Submit upload", hidden: false }));
  await waitFor(() => expect(calls).toHaveLength(1));
  expect(calls[0]).toMatchObject({ path: "/api/v1/attendance-records/upload", search: "" });
  const result = await screen.findByRole("region", { name: "Attendance upload result" });
  expect(result.textContent).toContain("1 already in Oryx");
  expect(result.textContent).toContain("Row 2, E1: No employee has the staff number 'E1'.");
}, 30_000);

it("offers draft upload only with upload permission and never exposes the legacy direct stock action", async () => {
  open(["CanViewOpeningBalances"]);
  const upload = await screen.findByRole("button", { name: "Upload and save draft" });
  expect(upload).toHaveProperty("disabled", true);
  expect(screen.queryByRole("button", { name: "Submit upload" })).toBeNull();
  expect(screen.getByText(/Drafts do not change available stock/)).toBeTruthy();
}, 30_000);

it("shows which rows of a shift upload the server left out, and why", async () => {
  const user = userEvent.setup();
  const department = "01a152ee-6948-7e40-a0f0-8c01e2a43ea9", schedule = "79e15fc7-4f91-45e3-abbb-330d35956510";
  const calls = open(["CanSubmitShiftScheduleReportUpload"], {
    "/api/v1/department": { data: [{ id: department, name: "Tablet" }], pageIndex: 1, pageCount: 1 },
    [`/api/v1/shift-schedules/department/${department}`]: [{ id: schedule, scheduleName: "March" }],
    "/api/v1/shift-schedules/assign/import": { assigned: [{ employeeId: schedule, name: "Ama", days: 20, daysAway: 0 }],
      skipped: [{ row: 3, staffNumber: "E2", name: "Kofi", reason: "56 hours in the week of 2 Mar 2099 is over the weekly limit of 40." }], holidaysOff: ["2099-03-06T00:00:00Z"], removedShifts: 0 },
  });
  await user.click(await screen.findByRole("combobox", { name: "Department" }));
  await user.click(await screen.findByRole("option", { name: "Tablet" }));
  await waitFor(() => expect(screen.getByRole("combobox", { name: "Shift schedule" }).textContent).toContain("Choose a schedule"));
  await user.click(screen.getByRole("combobox", { name: "Shift schedule" }));
  await user.click(await screen.findByRole("option", { name: "March" }));
  const row = (id: string) => ({ "STAFF ID": id, CATEGORY: "Packing", "SHIFT TYPE": "Morning" });
  fireEvent.change(screen.getByLabelText(/Sheet/), { target: { files: [await buildWorkbook([row("E1"), row("E2")], ["STAFF ID", "CATEGORY", "SHIFT TYPE"], "shifts.xlsx")] } });
  await waitFor(() => expect((screen.getByRole("button", { name: /Submit upload/ }) as HTMLButtonElement).disabled).toBe(false));
  await user.click(screen.getByRole("button", { name: /Submit upload/ }));
  await user.click(await screen.findByRole("button", { name: "Submit upload", hidden: false }));
  const result = await screen.findByRole("region", { name: "Upload result" });
  expect(result.textContent).toContain("Row 3, Kofi: 56 hours in the week of 2 Mar 2099 is over the weekly limit of 40.");
  expect(calls[0]?.search).toBe(`?departmentId=${department}&shiftId=${schedule}`);
}, 30_000);
