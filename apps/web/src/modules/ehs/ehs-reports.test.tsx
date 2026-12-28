// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider, useSession } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession } from "@/test/backend";
import { settingsBackend } from "@/modules/settings-support/testing";
import MyWork from "@/pages/(workspace)/ehs/page";
import OwnReport from "@/pages/(workspace)/ehs/my-reports/[id]/page";
import Incidents from "@/pages/(workspace)/ehs/incidents/page";
import NewIncident from "@/pages/(workspace)/ehs/incidents/new/page";
import Incident from "@/pages/(workspace)/ehs/incidents/[id]/page";
import NewObservation from "@/pages/(workspace)/ehs/observations/new/page";
import Observation from "@/pages/(workspace)/ehs/observations/[id]/page";

// The test browser has no pointer capture, which the choice lists use.
HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });
const site = { id: "site", name: "Main plant" }, on = (id: string, name: string, active = true) => ({ id, name, active });
const options = { sites: [site], departments: [{ id: "dep", name: "Stores" }], incidentTypes: [on("fall", "Fall"), on("old", "Old type", false)], observationTypes: [on("wet", "Wet floor")], severities: [on("minor", "Minor")], injuryTypes: [on("cut", "Cut")], findingTypes: [], causeTypes: [], effectTypes: [] };
const line = { id: "one", kind: 0, number: "INC-2026-0001", title: "Slipped on the stairs", happenedAt: "2026-12-01T10:00:00Z", reportedAt: "2026-12-01T11:00:00Z", reportedBy: "Ada Mensah", site: "Main plant", types: ["Fall"], severity: "Minor", somebodyHurt: true, stillDangerous: false, status: 1 };
const own = { id: "one", kind: 0, number: "INC-2026-0001", title: "Slipped on the stairs", details: "The stairs were wet.", happenedAt: "2026-12-01T10:00:00Z", site, exactPlace: null, reportedAt: "2026-12-01T11:00:00Z", reportedForId: null, reportedFor: null, somebodyHurt: false, stillDangerous: false, status: 0, version: 3, files: [] };
const report = { ...own, status: 1, department: null, reportedBy: "Ada Mensah", types: [{ id: "fall", name: "Fall" }], severity: null, workRelated: 0, rootCause: null, notes: null, involvedCount: 2, injuryDetailsHidden: true,
  people: [{ id: "w", role: 1, employeeId: null, name: "Kofi Seen", company: "Example Ltd", fatal: false, injuries: [] }], files: [{ id: "f", name: "stairs.jpg", size: 9, showsInjury: false, addedBy: "Ada Mensah", addedAt: "2026-12-01T11:00:00Z" }] };
const hurt = { id: "h", role: 0, employeeId: "emp", name: "Esi Example", company: null, fatal: false, injuries: [{ id: "cut", name: "Cut" }] };

const answer = (extra: Record<string, unknown> = {}) => (request: Request) => {
  const path = new URL(request.url).pathname.replace("/api/v1/ehs", "");
  const given = extra[`${request.method} ${path}`];
  if (given instanceof Response) return given.clone();
  if (given !== undefined) return Response.json(given);
  if (path === "/options") return Response.json(options);
  if (path === "/people") return Response.json([{ id: "emp", name: "Esi Example", department: "Stores" }]);
  if (path === "/incidents" || path === "/observations" || path === "/my-work/reports") return Response.json({ data: [line], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
  return request.method === "GET" ? new Response(null, { status: 404 }) : new Response(null, { status: 204 });
};
const toMinutes = (clock: string) => { const [hours, minutes] = clock.split(":").map(Number); return (hours ?? 0) * 60 + (minutes ?? 0); };
/** The report form asks before it is left with unsaved changes, which needs the router the application uses. */
function mount(path: string, pattern: string, element: React.ReactElement) {
  rememberSession();
  const router = createMemoryRouter([{ path: pattern, element }, { path: "*", element: <p>Somewhere else</p> }], { initialEntries: [path] });
  return render(<SessionProvider><ApiProvider><Ready><RouterProvider router={router} /></Ready></ApiProvider></SessionProvider>);
}
function Ready({ children }: { children: React.ReactNode }) { return useSession().state.status === "authenticated" ? children : null; }
const wrong = (code: string, description: string, status = 409) => Response.json({ errors: [{ code, description }] }, { status });
const fill = async (label: RegExp, value: string) => { fireEvent.change(await screen.findByLabelText(label), { target: { value } }); };
const choose = async (label: RegExp, option: string) => { await userEvent.click(await screen.findByRole("combobox", { name: label })); await userEvent.click(await screen.findByRole("option", { name: option })); };
const say = async (question: string, reply: string) => { await userEvent.click(within(await screen.findByRole("radiogroup", { name: new RegExp(question) })).getByRole("radio", { name: reply })); };

it("shows a person's own reports and offers only what they may report", async () => {
  const calls = settingsBackend(["CanViewOwnEhsWork", "CanReportObservation"], answer());
  mount("/ehs?tab=reports", "/ehs", <MyWork />);
  expect(await screen.findByText("Slipped on the stairs")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Report an observation" }).getAttribute("href")).toBe("/ehs/observations/new");
  expect(screen.queryByRole("link", { name: "Report an incident" })).toBeNull();
  expect(calls.every((call) => call.path === "/api/v1/ehs/my-work/reports" && call.module === "EHS")).toBe(true);
});

it("asks for everything a report needs before it is sent", async () => {
  const calls = settingsBackend(["CanReportIncident", "CanViewOwnEhsWork"], answer());
  mount("/ehs/incidents/new", "/ehs/incidents/new", <NewIncident />);
  await userEvent.click(await screen.findByRole("button", { name: "Send report" }));
  for (const text of ["Say in a few words what happened", "Describe what happened", "Choose the day", "Enter the time", "Choose the site", "Say whether anybody was hurt", "Say whether it is still dangerous"]) expect(await screen.findByText(text, { selector: '[data-slot="field-error"]' })).toBeTruthy();
  expect(calls.some((call) => call.method !== "GET")).toBe(false);
  // Without the key to add files there is no place for them.
  expect(screen.queryByText("Photos and documents")).toBeNull();
});

it("sends a whole report with the day and the time of this computer", async () => {
  const calls = settingsBackend(["CanReportIncident", "CanViewOwnEhsWork"], answer({ "POST /incidents": "new" }));
  mount("/ehs/incidents/new", "/ehs/incidents/new", <NewIncident />);
  await fill(/^What happened/, "Slipped"); await fill(/^Details/, "Wet stairs"); await fill(/^Time/, "14:15");
  await userEvent.click(await screen.findByLabelText(/^Day/));
  const today = new Date(); const first = new Date(today.getFullYear(), today.getMonth(), 1, 14, 15);
  await userEvent.click(within(await screen.findByRole("grid")).getAllByRole("button").find((button) => button.textContent === "1") as HTMLElement);
  await choose(/^Site/, "Main plant"); await say("Was anybody hurt", "Yes"); await say("Is it still dangerous", "No");
  await userEvent.click(screen.getByRole("button", { name: "Send report" }));
  expect(await screen.findByText("Somewhere else")).toBeTruthy();
  const sent = calls.find((call) => call.method === "POST");
  expect(sent?.path).toBe("/api/v1/ehs/incidents");
  expect(JSON.parse(sent?.body ?? "null")).toMatchObject({ title: "Slipped", details: "Wet stairs", happenedAt: first.toISOString(), siteId: "site", somebodyHurt: true, stillDangerous: false, version: 0 });
});

it("turns an observation in which somebody was hurt into an incident and keeps what was typed", async () => {
  settingsBackend(["CanReportIncident", "CanReportObservation", "CanViewOwnEhsWork"], answer());
  mount("/ehs/observations/new", "/ehs/observations/new", <NewObservation />);
  await fill(/^What happened/, "Loose cable");
  await say("Was anybody hurt", "Yes");
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Send report" }).disabled).toBe(true);
  await userEvent.click(await screen.findByRole("button", { name: "Report it as an incident" }));
  expect(await screen.findByRole("heading", { name: "Report an incident" })).toBeTruthy();
  expect((await screen.findByLabelText<HTMLInputElement>(/^What happened/)).value).toBe("Loose cable");
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Send report" }).disabled).toBe(false);
});

it("corrects an own report with the version it was read at", async () => {
  const calls = settingsBackend(["CanViewOwnEhsWork", "CanReportIncident"], answer({ "GET /my-work/reports/one": own }));
  mount("/ehs/my-reports/one", "/ehs/my-reports/:id", <OwnReport />);
  await userEvent.click(await screen.findByRole("button", { name: "Correct" }));
  await fill(/^Details/, "The stairs were wet and dark.");
  await userEvent.click(screen.getByRole("button", { name: "Save correction" }));
  await waitFor(() => expect(calls.some((call) => call.method === "PUT")).toBe(true));
  const write = calls.find((call) => call.method === "PUT");
  expect(write?.path).toBe("/api/v1/ehs/incidents/one/own-report");
  expect(JSON.parse(write?.body ?? "null")).toEqual({ title: own.title, details: "The stairs were wet and dark.", happenedAt: "2026-12-01T10:00:00.000Z", siteId: "site", exactPlace: null, somebodyHurt: false, stillDangerous: false, reportedForId: null, reportedForName: null, version: 3 });
});

it("no longer offers the reporter a correction once the team started", async () => {
  settingsBackend(["CanViewOwnEhsWork", "CanReportIncident", "CanAddEhsFile"], answer({ "GET /my-work/reports/one": { ...own, status: 1 } }));
  mount("/ehs/my-reports/one", "/ehs/my-reports/:id", <OwnReport />);
  expect(await screen.findByText("The EHS team is working on it.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Correct" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Add files" })).toBeNull();
});

it("lists incidents and asks the server for the chosen status", async () => {
  const calls = settingsBackend(["CanViewTeamIncidents"], answer());
  mount("/ehs/incidents", "/ehs/incidents", <Incidents />);
  expect(await screen.findByText("INC-2026-0001")).toBeTruthy();
  expect(screen.getByText("Somebody hurt")).toBeTruthy();
  await choose(/^Status/, "Closed");
  await waitFor(() => expect(calls.some((call) => call.path.endsWith("/incidents") && new URLSearchParams(call.query).get("status") === "3")).toBe(true));
});

it("does not name who was hurt without the injury permission, and offers no change without a key", async () => {
  settingsBackend(["CanViewAllIncidents"], answer({ "GET /incidents/one": report }));
  mount("/ehs/incidents/one?tab=people", "/ehs/incidents/:id", <Incident />);
  expect(await screen.findByText("People involved (2)")).toBeTruthy();
  expect(screen.getByText(/shown only to people who may see injury details/)).toBeTruthy();
  expect(screen.getByText("Kofi Seen")).toBeTruthy();
  for (const name of ["Add witness", "Add person involved", "Edit details", "Edit Kofi Seen"]) expect(screen.queryByRole("button", { name })).toBeNull();
});

it("changes injuries only with both injury keys", async () => {
  const calls = settingsBackend(["CanViewAllIncidents", "CanViewInjuryDetails", "CanEditInjuryDetails"], answer({ "GET /incidents/one": { ...report, injuryDetailsHidden: false, people: [hurt, ...report.people] } }));
  mount("/ehs/incidents/one?tab=people", "/ehs/incidents/:id", <Incident />);
  await userEvent.click(await screen.findByRole("button", { name: "Edit Esi Example" }));
  await userEvent.click(await screen.findByRole("switch", { name: /This person died/ }));
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(calls.some((call) => call.method === "PUT")).toBe(true));
  const write = calls.find((call) => call.method === "PUT");
  expect(write?.path).toBe("/api/v1/ehs/incidents/one/involved/h");
  expect(JSON.parse(write?.body ?? "null")).toEqual({ employeeId: "emp", name: null, company: null, injuryTypeIds: ["cut"], fatal: true, contractor: false, outcome: 0, daysAway: 0, daysRestricted: 0, version: 3 });
  // Witnesses need the key to edit incidents, which this person does not have.
  expect(screen.queryByRole("button", { name: "Add witness" })).toBeNull();
});

it("records how bad an injury was, with the days only where they belong", async () => {
  const visitor = { ...hurt, id: "v", employeeId: null, name: "Yaw Builder", company: "Roofers", outcome: 3, daysRestricted: 2, contractor: true };
  const calls = settingsBackend(["CanViewAllIncidents", "CanViewInjuryDetails", "CanEditInjuryDetails"], answer({ "GET /incidents/one": { ...report, injuryDetailsHidden: false, people: [visitor] } }));
  mount("/ehs/incidents/one?tab=people", "/ehs/incidents/:id", <Incident />);
  expect(await screen.findByText("Restricted work, 2 days restricted")).toBeTruthy();
  expect(screen.getByText("Contractor")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Edit Yaw Builder" }));
  expect(await screen.findByLabelText(/^Days of restricted work/)).toBeTruthy();
  expect(screen.queryByLabelText(/^Days away from work/)).toBeNull();
  await userEvent.click(await screen.findByRole("radio", { name: "Lost time" }));
  await fill(/^Days away from work/, "6");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(calls.some((call) => call.method === "PUT")).toBe(true));
  expect(JSON.parse(calls.find((call) => call.method === "PUT")?.body ?? "null")).toMatchObject({ contractor: true, outcome: 4, daysAway: 6, daysRestricted: 2 });
});

it("keeps the form open and its version when somebody else saved first", async () => {
  const calls = settingsBackend(["CanViewAllIncidents", "CanEditIncident"], answer({ "GET /incidents/one": report, "PUT /incidents/one": wrong("Ehs.Changed", "Somebody else changed this in the meantime. Reload it and try again.") }));
  mount("/ehs/incidents/one", "/ehs/incidents/:id", <Incident />);
  await userEvent.click(await screen.findByRole("button", { name: "Edit details" }));
  expect(toMinutes((await screen.findByLabelText<HTMLInputElement>(/^Time/)).value)).toBe(new Date(report.happenedAt).getHours() * 60 + new Date(report.happenedAt).getMinutes());
  await fill(/^Root cause/, "No handrail");
  await userEvent.click(screen.getByRole("button", { name: "Save details" }));
  expect(await screen.findByText(/Somebody else changed this/)).toBeTruthy();
  expect(screen.getByLabelText<HTMLTextAreaElement>(/^Root cause/).value).toBe("No handrail");
  expect(JSON.parse(calls.find((call) => call.method === "PUT")?.body ?? "null")).toMatchObject({ version: 3, typeIds: ["fall"], rootCause: "No handrail", workRelated: 0 });
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(await screen.findByText("Discard your unsaved changes?")).toBeTruthy();
});

it("starts on a report, and makes an observation an incident only with both keys", async () => {
  const observation = { ...report, kind: 1, number: "OBS-2026-0001", injuryDetailsHidden: false, involvedCount: 0 };
  let calls = settingsBackend(["CanViewAllObservations", "CanEditObservation"], answer({ "GET /observations/one": { ...observation, status: 0 } }));
  mount("/ehs/observations/one", "/ehs/observations/:id", <Observation />);
  await userEvent.click(await screen.findByRole("button", { name: "Start" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Start" }));
  await waitFor(() => expect(calls.find((call) => call.method === "PUT")?.path).toBe("/api/v1/ehs/observations/one/start"));
  cleanup(); forgetSession();

  calls = settingsBackend(["CanViewAllObservations", "CanEditObservation"], answer({ "GET /observations/one": observation }));
  mount("/ehs/observations/one", "/ehs/observations/:id", <Observation />);
  await screen.findByRole("button", { name: "Edit details" });
  expect(screen.queryByRole("button", { name: "Make it an incident" })).toBeNull();
  cleanup(); forgetSession();

  calls = settingsBackend(["CanViewAllObservations", "CanEditObservation", "CanEditIncident"], answer({ "GET /observations/one": observation }));
  mount("/ehs/observations/one", "/ehs/observations/:id", <Observation />);
  await userEvent.click(await screen.findByRole("button", { name: "Make it an incident" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Make it an incident" }));
  await waitFor(() => expect(calls.find((call) => call.method === "PUT")?.path).toBe("/api/v1/ehs/observations/one/make-incident"));
});

it("shows the history and removes a file with the key", async () => {
  const history = [{ id: "a", change: "Severity", oldValue: null, newValue: "Minor", reason: null, by: "Ada Mensah", at: "2026-12-02T10:00:00Z" }];
  const calls = settingsBackend(["CanViewAllIncidents", "CanEditIncident", "CanRemoveEhsFile"], answer({ "GET /incidents/one": report, "GET /incidents/one/history": history }));
  mount("/ehs/incidents/one?tab=files", "/ehs/incidents/:id", <Incident />);
  await userEvent.click(await screen.findByRole("button", { name: "Remove stairs.jpg" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Remove" }));
  await waitFor(() => expect(calls.some((call) => call.method === "DELETE" && call.path === "/api/v1/ehs/files/f")).toBe(true));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await userEvent.click(screen.getByRole("tab", { name: "History" }));
  expect(await screen.findByText("Severity")).toBeTruthy();
});
