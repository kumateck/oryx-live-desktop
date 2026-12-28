// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { mountSettings, settingsBackend } from "@/modules/settings-support/testing";
import EhsHoursPageRoute from "@/pages/(workspace)/ehs/hours/page";
import { forgetSession } from "@/test/backend";
import { hoursPath, missingHours } from "./lib/hours";
import { manifest } from "./manifest";

afterEach(() => { cleanup(); forgetSession(); });
const address = "/ehs/hours?year=2025", sites = [{ id: "main", name: "Main plant" }, { id: "store", name: "Store" }];
const line = { year: 2025, month: 5, siteId: "main", site: "Main plant", workers: 0, hours: 16000.5, people: 100, note: "Payroll", version: 2 };
const answer = (request: Request) => {
  const path = new URL(request.url).pathname;
  if (request.method === "PUT") return Response.json(3);
  return Response.json(path.endsWith("/clocked") ? { hours: 15000, people: 98, daysWithMissingPunch: 4, daysNotUploaded: 0 } : { year: 2025, hours: [line], sites });
};

it("shows the hours of a year and the months without them, and offers no change without the key", async () => {
  const calls = settingsBackend(["CanViewEhsHours"], answer);
  mountSettings(<EhsHoursPageRoute />, address);
  expect(await screen.findByText("16,000.5")).toBeTruthy();
  expect(screen.getByText(/missing for 12 months/)).toBeTruthy();
  expect(screen.getByText("May 2025: Store")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Record hours" })).toBeNull();
  expect(screen.queryByRole("button", { name: /^Actions for/ })).toBeNull();
  expect(calls.map((call) => call.path)).toEqual(["/api/v1/ehs/hours/2025"]);
});

it("corrects hours with the version it read, beside what attendance says", async () => {
  const calls = settingsBackend(["CanViewEhsHours", "CanRecordEhsHours"], answer);
  mountSettings(<EhsHoursPageRoute />, address);
  await userEvent.click(await screen.findByRole("button", { name: "Actions for May 2025, Main plant, Employees" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Edit" }));
  const dialog = within(await screen.findByRole("dialog"));
  expect(await dialog.findByText("15,000 hours")).toBeTruthy();
  const hours = await dialog.findByLabelText(/^Hours worked/);
  fireEvent.change(hours, { target: { value: "99999" } });
  await userEvent.click(dialog.getByRole("button", { name: "Save" }));
  expect(await dialog.findByText("At most 744 hours for each person")).toBeTruthy();
  fireEvent.change(hours, { target: { value: "15500" } });
  await userEvent.click(dialog.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(calls.some((call) => call.method === "PUT")).toBe(true));
  expect(JSON.parse(calls.find((call) => call.method === "PUT")?.body ?? "null")).toEqual({ year: 2025, month: 5, siteId: "main", workers: 0, people: 100, hours: 15500, note: "Payroll", version: 2 });
});

it("asks for everything before it records hours", async () => {
  const calls = settingsBackend(["CanViewEhsHours", "CanRecordEhsHours"], answer);
  mountSettings(<EhsHoursPageRoute />, address);
  await userEvent.click(await screen.findByRole("button", { name: "Record hours" }));
  const dialog = within(await screen.findByRole("dialog"));
  await dialog.findByLabelText(/^Hours worked/);
  await userEvent.click(dialog.getByRole("button", { name: "Save" }));
  for (const text of ["Choose the month", "Choose the site", "Enter how many people worked, 0 or more", "Enter the hours of all these people together"]) expect((await dialog.findAllByText(text)).length).toBeGreaterThan(0);
  expect(calls.some((call) => call.method === "PUT")).toBe(false);
});

it("counts only full months as missing, and opens with its own key", () => {
  const recorded = [{ month: 1, siteId: "main", workers: 0 }, { month: 1, siteId: "store", workers: 1 }];
  expect(missingHours(2026, recorded, sites, new Date(2026, 2, 15))).toEqual([{ month: 1, sites: ["Store"] }, { month: 2, sites: ["Main plant", "Store"] }]);
  expect(missingHours(2027, [], sites, new Date(2026, 2, 15))).toEqual([]);
  expect(manifest.routes.find((route) => route.pattern === hoursPath)?.access).toEqual({ kind: "all", permissions: ["CanViewEhsHours"] });
});
