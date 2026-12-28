// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { forgetSession } from "@/test/backend";
import { settingsBackend, type SettingsCall } from "@/modules/settings-support/testing";
import { directDocument, stagedDirectDocuments } from "@/modules/pending-approvals/lib/direct-documents";
import { decidedElsewhere, documentLabel } from "@/modules/pending-approvals/lib/approval-documents";
import { withoutWorkflow } from "@/modules/approval-settings/lib/documents";
import Incident from "@/pages/(workspace)/ehs/incidents/[id]/page";
import Observation from "@/pages/(workspace)/ehs/observations/[id]/page";
import Overview from "@/pages/(workspace)/ehs/overview/page";
import { mount } from "./testing";

afterEach(() => { cleanup(); forgetSession(); });
const record = { id: "one", kind: 0, number: "INC-2026-0001", title: "Slipped on the stairs", details: "The stairs were wet.", happenedAt: "2026-12-01T10:00:00Z", site: { id: "site", name: "Main plant" }, exactPlace: null, reportedAt: "2026-12-01T11:00:00Z", reportedFor: null, somebodyHurt: false, stillDangerous: false, status: 1, version: 7, files: [],
  department: null, reportedBy: "Ada Mensah", types: [], severity: null, workRelated: 0, rootCause: null, notes: null, involvedCount: 0, people: [], injuryDetailsHidden: false,
  missingToClose: [], closureRequestedAt: null, closureRequestedBy: null, mayDecideClosure: false, closedAt: null, closedBy: null, statusReason: null };
const waiting = { ...record, status: 2, closureRequestedAt: "2026-12-10T10:00:00Z", closureRequestedBy: "Ada Mensah", mayDecideClosure: true };
const incidentKeys = ["CanRequestIncidentClosure", "CanCloseIncident", "CanReopenIncident", "CanCancelIncident"], observationKeys = incidentKeys.map((key) => key.replace("Incident", "Observation"));
const stepNames = ["Ask to close", "Return", "Open again", "Close incident", "Cancel incident", "Close observation", "Cancel observation"];

const answer = (shown: object, refused?: string) => (request: Request) => {
  if (request.method !== "GET") return refused ? Response.json({ errors: [{ code: "Ehs.NotReady", description: refused }] }, { status: 400 }) : new Response(null, { status: 204 });
  return /\/(incidents|observations)\/one$/.test(new URL(request.url).pathname) ? Response.json(shown) : new Response(null, { status: 404 });
};
const open = (permissions: string[], shown: object, refused?: string) => { const calls = settingsBackend(permissions, answer(shown, refused)); mount("/ehs/incidents/one", "/ehs/incidents/:id", <Incident />); return calls; };
const press = async (name: string) => { await userEvent.click(await screen.findByRole("button", { name })); };
const dialog = async () => within(await screen.findByRole("dialog"));
const confirm = async (name: string) => { await userEvent.click((await dialog()).getByRole("button", { name })); };
const reason = async (value: string) => { fireEvent.change((await dialog()).getByRole("textbox"), { target: { value } }); };
const writes = (calls: SettingsCall[]) => calls.filter((call) => call.method !== "GET");
const written = async (calls: SettingsCall[]) => { await waitFor(() => expect(writes(calls).length).toBe(1)); const call = writes(calls)[0]; return { to: `${call?.method} ${call?.path.replace("/api/v1/ehs", "")}`, body: call?.body ? JSON.parse(call.body) as unknown : null }; };
const steps = () => stepNames.filter((name) => screen.queryByRole("button", { name }));

it("asks to close a record that is ready", async () => {
  const calls = open(["CanRequestIncidentClosure"], record);
  expect(await screen.findByText("Nothing is missing.")).toBeTruthy();
  await press("Ask to close"); await confirm("Ask to close");
  expect(await written(calls)).toEqual({ to: "PUT /incidents/one/request-closure", body: { version: 7 } });
});

it("lists what is missing instead of asking", async () => {
  const calls = open(["CanRequestIncidentClosure"], { ...record, missingToClose: ["Choose the severity.", "Close or cancel action ACT-2026-0001."] });
  expect(await screen.findByText("Before this can be closed")).toBeTruthy();
  await press("Ask to close");
  const shown = await dialog();
  expect(shown.getByText("Close or cancel action ACT-2026-0001.")).toBeTruthy();
  expect(shown.queryByRole("button", { name: "Ask to close" })).toBeNull();
  await confirm("OK");
  expect(writes(calls)).toEqual([]);
});

it("shows what the server found missing after the page was opened", async () => {
  open(["CanRequestIncidentClosure"], record, "This record cannot be closed yet. Enter the root cause.");
  await press("Ask to close"); await confirm("Ask to close");
  expect(await (await dialog()).findByText(/Enter the root cause/)).toBeTruthy();
});

it("closes and returns only for the person whose turn it is", async () => {
  const calls = open(incidentKeys, waiting);
  expect(await screen.findByText(/Ada Mensah asked to close this/)).toBeTruthy();
  expect(steps()).toEqual(["Return", "Close incident"]);
  await press("Close incident"); await confirm("Close incident");
  expect(await written(calls)).toEqual({ to: "PUT /incidents/one/close", body: { version: 7 } });
  cleanup();
  open(incidentKeys, { ...waiting, mayDecideClosure: false });
  expect(await screen.findByText(/It cannot be changed until somebody has decided/)).toBeTruthy();
  expect(steps()).toEqual([]);
});

it("returns only with a reason", async () => {
  const calls = open(["CanCloseIncident"], waiting);
  await press("Return");
  expect((await dialog()).getByRole<HTMLButtonElement>("button", { name: "Return" }).disabled).toBe(true);
  await reason("Add the photos"); await confirm("Return");
  expect(await written(calls)).toEqual({ to: "PUT /incidents/one/return", body: { reason: "Add the photos", version: 7 } });
});

it("opens a closed record again, and cancels an open one, with a reason", async () => {
  let calls = open(incidentKeys, { ...record, status: 3, closedAt: "2026-12-11T10:00:00Z", closedBy: "Kofi Worker" });
  expect(await screen.findByText(/Kofi Worker/)).toBeTruthy();
  expect(steps()).toEqual(["Open again"]);
  await press("Open again"); await reason("New facts"); await confirm("Open again");
  expect(await written(calls)).toEqual({ to: "PUT /incidents/one/reopen", body: { reason: "New facts", version: 7 } });
  cleanup();
  calls = open(["CanCancelIncident"], { ...record, status: 0 });
  await press("Cancel incident"); await reason("A duplicate"); await confirm("Cancel incident");
  expect(await written(calls)).toEqual({ to: "PUT /incidents/one/cancel", body: { reason: "A duplicate", version: 7 } });
});

it("offers no step without its own key, and none on a cancelled record", async () => {
  for (const [shown, allowed] of [[record, "CanRequestIncidentClosure"], [waiting, "CanCloseIncident"], [{ ...record, status: 3 }, "CanReopenIncident"], [record, "CanCancelIncident"]] as const) {
    open(["CanViewAllIncidents", "CanEditIncident", ...observationKeys, ...incidentKeys.filter((key) => key !== allowed)], shown);
    expect(await screen.findByRole("heading", { name: "Slipped on the stairs" })).toBeTruthy();
    expect(steps()).toEqual(shown !== record ? [] : allowed === "CanCancelIncident" ? ["Ask to close"] : ["Cancel incident"]);
    cleanup();
  }
  open(incidentKeys, { ...record, status: 4, statusReason: "Reported twice" });
  expect(await screen.findByText("Reported twice")).toBeTruthy();
  expect(steps()).toEqual([]);
});

it("uses the addresses and keys of an observation", async () => {
  const calls = settingsBackend(observationKeys, answer({ ...waiting, kind: 1, number: "OBS-2026-0001" }));
  mount("/ehs/observations/one", "/ehs/observations/:id", <Observation />);
  await press("Close observation"); await confirm("Close observation");
  expect(await written(calls)).toEqual({ to: "PUT /observations/one/close", body: { version: 7 } });
});

it("counts the open work and filters its records", async () => {
  const line = { id: "one", kind: 0, number: "INC-2026-0001", title: "Slipped on the stairs", site: "Main plant", happenedAt: "2026-12-01T10:00:00Z", status: 1, stillDangerous: false, openActions: 3, closedActions: 4, overdueActions: 2 };
  const calls = settingsBackend(["CanViewTeamIncidents"], (request) => new URL(request.url).pathname.endsWith("/records") ? Response.json({ data: [line], pageIndex: 1, pageCount: 1, totalRecordCount: 1 })
    : Response.json({ kinds: [{ kind: 0, reported: 5, inProgress: 6, awaitingClosure: 7 }], openActions: 21, overdueActions: 9, actionsToCheck: 8 }));
  mount("/ehs/overview", "/ehs/overview", <Overview />);
  expect(await screen.findByText("5 not started · 6 in progress")).toBeTruthy();
  expect(screen.getByText("18")).toBeTruthy();
  // Only the kinds the server sends get a number.
  expect(screen.queryByText("Open observations")).toBeNull();
  expect(await screen.findByText("2 overdue")).toBeTruthy();
  expect(screen.getByText(/3 open · 4 closed/)).toBeTruthy();
  await userEvent.click(await screen.findByRole("switch", { name: "Only with overdue actions" }));
  await waitFor(() => expect(calls.some((call) => call.path.endsWith("/overview/records") && new URLSearchParams(call.query).get("overdue") === "true")).toBe(true));
});

it("lists closures in the approvals and opens the record to decide", () => {
  expect(directDocument("EhsIncidentClosure")?.page("one", null)).toBe("/ehs/incidents/one");
  expect(directDocument("EhsObservationClosure")?.page("one", null)).toBe("/ehs/observations/one");
  expect(documentLabel("EhsIncidentClosure")).toBe("Incident closure");
  expect(decidedElsewhere("EhsObservationClosure")).toContain("EHS");
  expect(stagedDirectDocuments.map((item) => item.value)).toEqual(expect.arrayContaining(["EhsIncidentClosure", "EhsObservationClosure"]));
  expect(withoutWorkflow("EhsIncidentClosure")).toContain("never closes");
});
