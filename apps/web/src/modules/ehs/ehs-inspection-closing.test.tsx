// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { forgetSession } from "@/test/backend";
import { settingsBackend, type SettingsCall } from "@/modules/settings-support/testing";
import { directDocument, stagedDirectDocuments } from "@/modules/pending-approvals/lib/direct-documents";
import { withoutWorkflow } from "@/modules/approval-settings/lib/documents";
import OneInspection from "@/pages/(workspace)/ehs/inspections/[id]/page";
import Overview from "@/pages/(workspace)/ehs/overview/page";
import { mount } from "./testing";

afterEach(() => { cleanup(); forgetSession(); });
const submitted = { id: "one", number: "INS-2026-0001", title: "Monthly round", checklistName: "Yard", inspectorId: "kofi", inspector: "Kofi Worker", sites: [{ id: "site", name: "Main plant" }], dueDate: "2026-12-20", overdue: false, status: 2, notes: null,
  createdBy: "Ada Mensah", createdAt: "2026-12-10T10:00:00Z", submittedAt: "2026-12-12T10:00:00Z", returnReason: null, version: 7, isMine: false, hasFollowUp: false, questions: [], files: [],
  missingToClose: [], closureRequestedAt: null, closureRequestedBy: null, mayDecideClosure: false, closedAt: null, closedBy: null, statusReason: null };
const waiting = { ...submitted, status: 3, closureRequestedAt: "2026-12-13T10:00:00Z", closureRequestedBy: "Ada Mensah", mayDecideClosure: true };
const keys = ["CanRequestEhsInspectionClosure", "CanCloseEhsInspection", "CanReopenEhsInspection", "CanCancelEhsInspection"];
const names = ["Ask to close", "Return", "Close inspection", "Open again", "Cancel inspection", "Return to the inspector"];

const open = (permissions: string[], shown: object) => {
  const calls = settingsBackend(["CanViewAllEhsInspections", ...permissions], (request) => request.method !== "GET" ? new Response(null, { status: 204 }) : new URL(request.url).pathname.endsWith("/inspections/one") ? Response.json(shown) : new Response(null, { status: 404 }));
  mount("/ehs/inspections/one", "/ehs/inspections/:id", <OneInspection />); return calls;
};
const press = async (name: string) => { await userEvent.click(await screen.findByRole("button", { name })); };
const dialog = async () => within(await screen.findByRole("dialog"));
const confirm = async (name: string) => { await userEvent.click((await dialog()).getByRole("button", { name })); };
const reason = async (value: string) => { fireEvent.change((await dialog()).getByRole("textbox"), { target: { value } }); };
const written = async (calls: SettingsCall[]) => { const writes = () => calls.filter((call) => call.method !== "GET"); await waitFor(() => expect(writes().length).toBe(1)); const call = writes()[0]; return { to: `${call?.method} ${call?.path.replace("/api/v1/ehs", "")}`, body: call?.body ? JSON.parse(call.body) as unknown : null }; };
const steps = () => names.filter((name) => screen.queryByRole("button", { name }));

it("asks to close a submitted inspection", async () => {
  const calls = open(["CanRequestEhsInspectionClosure"], submitted);
  await userEvent.click(await screen.findByRole("tab", { name: "Details" }));
  expect(await screen.findByText("Nothing is missing.")).toBeTruthy();
  await press("Ask to close"); await confirm("Ask to close");
  expect(await written(calls)).toEqual({ to: "PUT /inspections/one/request-closure", body: { version: 7 } });
});

it("lists the actions that are still open instead of asking", async () => {
  const others = open(["CanRequestEhsInspectionClosure"], { ...submitted, missingToClose: ["Close or cancel action ACT-2026-0001."] });
  await press("Ask to close");
  expect((await dialog()).getByText("Close or cancel action ACT-2026-0001.")).toBeTruthy();
  await confirm("OK");
  expect(others.every((call) => call.method === "GET")).toBe(true);
});

it("closes at its own address with the version that was read", async () => {
  const calls = open(keys, waiting);
  expect(await screen.findByText(/Ada Mensah asked to close this/)).toBeTruthy();
  expect(steps()).toEqual(["Return", "Close inspection"]);
  await press("Close inspection"); await confirm("Close inspection");
  expect(await written(calls)).toEqual({ to: "PUT /inspections/one/close", body: { version: 7 } });
});

it("returns the closing at its own address, not to the inspector", async () => {
  const calls = open(keys, waiting);
  await press("Return"); await reason("Add a photo"); await confirm("Return");
  expect(await written(calls)).toEqual({ to: "PUT /inspections/one/return-closure", body: { reason: "Add a photo", version: 7 } });
});

it("opens a closed inspection again with a reason", async () => {
  const calls = open(keys, { ...submitted, status: 4, closedAt: "2026-12-14T10:00:00Z", closedBy: "Esi Example" });
  await userEvent.click(await screen.findByRole("tab", { name: "Details" }));
  expect(await screen.findByText(/Esi Example/)).toBeTruthy();
  await press("Open again"); await reason("New facts"); await confirm("Open again");
  expect(await written(calls)).toEqual({ to: "PUT /inspections/one/reopen", body: { reason: "New facts", version: 7 } });
});

it("offers no step without its own key or out of turn", async () => {
  const states = [[submitted, "CanRequestEhsInspectionClosure", ["Cancel inspection"]], [waiting, "CanCloseEhsInspection", []], [{ ...submitted, status: 4 }, "CanReopenEhsInspection", []], [submitted, "CanCancelEhsInspection", ["Ask to close"]]] as const;
  for (const [shown, without, left] of states) {
    open(["CanCloseIncident", "CanReopenIncident", ...keys.filter((key) => key !== without)], shown);
    expect(await screen.findByRole("heading", { name: "Monthly round" })).toBeTruthy();
    expect(steps()).toEqual(left);
    cleanup();
  }
  for (const [shown, text] of [[{ ...waiting, mayDecideClosure: false }, /It cannot be changed until somebody has decided/], [{ ...submitted, status: 5, statusReason: "Made twice" }, "Made twice"]] as const) {
    open([...keys, "CanReturnEhsInspection", "CanEditEhsInspection"], shown);
    expect(await screen.findByText(text)).toBeTruthy();
    expect(steps()).toEqual([]);
    cleanup();
  }
  open([], { ...submitted, statusReason: "Add a photo" });
  expect(await screen.findByText("Add a photo")).toBeTruthy(); expect(screen.getByText("Back with the EHS team:")).toBeTruthy();
});

it("counts inspections in the overview, without the table for somebody who sees only those", async () => {
  const calls = settingsBackend(["CanViewTeamEhsInspections"], () => Response.json({ inspections: { toDo: 5, overdue: 2, submitted: 6, awaitingClosure: 7 }, kinds: [], openActions: 21, overdueActions: 9, actionsToCheck: 8 }));
  mount("/ehs/overview", "/ehs/overview", <Overview />);
  expect(await screen.findByText("5 to do · 2 overdue · 6 submitted")).toBeTruthy();
  expect(screen.getByText("18")).toBeTruthy(); expect(screen.getByText("7")).toBeTruthy();
  expect(screen.queryByRole("switch")).toBeNull();
  expect(calls.every((call) => !call.path.endsWith("/overview/records"))).toBe(true);
});

it("lists the closing of an inspection in the approvals", () => {
  expect(directDocument("EhsInspectionClosure")?.page("one", null)).toBe("/ehs/inspections/one");
  expect(stagedDirectDocuments.some((item) => item.value === "EhsInspectionClosure")).toBe(true);
  expect(withoutWorkflow("EhsInspectionClosure")).toContain("never closes");
});
