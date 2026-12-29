// @vitest-environment jsdom
import { cleanup, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { forgetSession } from "@/test/backend";
import { settingsBackend, type SettingsCall } from "@/modules/settings-support/testing";
import Incident from "@/pages/(workspace)/ehs/incidents/[id]/page";
import Observation from "@/pages/(workspace)/ehs/observations/[id]/page";
import OneInspection from "@/pages/(workspace)/ehs/inspections/[id]/page";
import OneAudit from "@/pages/(workspace)/ehs/audits/[id]/page";
import { mount } from "./testing";

// jsdom cannot draw. That pictures come out upright and small enough is looked at in the real browser.
vi.mock("./lib/pictures", () => ({ printablePicture: async (blob: Blob) => { if (await blob.text() === "broken") throw new Error("broken"); return blob; } }));
let print = vi.fn();
beforeEach(() => { print = vi.fn(); vi.stubGlobal("print", print); });
afterEach(() => { cleanup(); forgetSession(); });

const site = { id: "site", name: "Main plant" };
const fileOf = (id: string, name: string, contentType = "image/jpeg", showsInjury = false) => ({ id, name, contentType, size: 10, showsInjury, addedBy: "Esi Example", addedAt: "2026-12-02T10:00:00Z" });
const closing = { missingToClose: [], closureRequestedAt: "2026-12-10T10:00:00Z", closureRequestedBy: "Efua Asker", mayDecideClosure: false, closedAt: "2026-12-11T10:00:00Z", closedBy: "Yaw Closer", statusReason: null };
const report = { id: "one", kind: 0, number: "INC-2026-0001", title: "Slipped on the stairs", details: "The stairs were wet.", happenedAt: "2026-12-01T10:00:00Z", site, exactPlace: "Second floor", reportedAt: "2026-12-01T11:00:00Z", reportedFor: "Kojo Example", somebodyHurt: true, stillDangerous: false, status: 3, version: 7,
  files: [fileOf("photo", "stairs.jpg"), fileOf("plan", "plan.pdf", "application/pdf")], department: { id: "d", name: "Stores" }, reportedBy: "Ada Mensah", types: [{ id: "fall", name: "Fall" }], severity: { id: "s", name: "Minor" }, workRelated: 1, rootCause: "No mat", notes: "Look again", involvedCount: 1, people: [], injuryDetailsHidden: true, ...closing };
const line = { inspectorId: "kofi", inspector: "Kofi Worker", sites: [site], dueDate: "2026-12-22", overdue: false, status: 4, checklistName: "Waste" };
const question = { section: "Bins", options: [], required: false, choices: [], comment: null, answeredBy: "Kofi Worker", answeredAt: "2026-12-05T10:00:00Z", version: 1, files: [] };
const inspection = { ...line, id: "one", number: "EHI-2026-0001", title: "Yard round", notes: null, createdBy: "Ada Mensah", createdAt: "2026-12-01T10:00:00Z", submittedAt: "2026-12-06T10:00:00Z", returnReason: null, version: 4, isMine: false, hasFollowUp: true, files: [], ...closing,
  questions: [{ ...question, id: "q1", text: "Is waste sorted?", type: 100, answer: "NotCompliant", comment: "Glass in the paper bin", files: [fileOf("bin", "bin.jpg")] }, { ...question, id: "q2", text: "Anything else?", type: 0, answer: null, answeredBy: null, answeredAt: null }] };
const audit = { ...inspection, number: "EHA-2026-0001", title: "Waste audit", type: 0, plannedFrom: "2026-12-20", isLead: false, scope: "Waste streams", standard: "ISO 14001", closingNotes: "Mostly good", team: [{ id: "esi", name: "Esi Example" }], outsiders: [{ name: "Ama Example", organisation: "Example Labs" }], notResponsible: [] };
const findings = [{ id: "f1", title: "No mat", description: "The mat is gone", type: { id: "t", name: "Major" }, sites: [], cause: "Worn out", causeTypes: [], effect: null, effectTypes: [], criteria: null, recommendation: "Buy one", actionCount: 1, questionId: null, question: null, files: [] }];
const action = { description: null, responsible: "Kofi Worker", dueDate: "2026-12-20", overdue: false, doneAt: null, closedAt: null, closedBy: null, files: [], status: 0 };
const actions = [{ ...action, id: "a1", number: "ACT-2026-0001", title: "Buy a mat", findingId: "f1", overdue: true }, { ...action, id: "a2", number: "ACT-2026-0002", title: "Tell everybody", findingId: null, status: 3, closedAt: "2026-12-09T10:00:00Z", closedBy: "Yaw Closer" }];
const sheet = { withInjuryDetails: false, filesLeftOut: false, findings, actions };
const hurt = { ...report, injuryDetailsHidden: false, files: [...report.files, fileOf("wound", "wound.jpg", "image/jpeg", true)], people: [{ id: "p", role: 0, employeeId: null, name: "Kojo Hurt", company: null, fatal: false, injuries: [{ id: "cut", name: "Cut" }] }] };

const kinds = {
  incident: { path: "incidents", view: "CanViewAllIncidents", key: "CanPrintIncident", shown: report, answer: { ...sheet, report }, page: <Incident /> },
  observation: { path: "observations", view: "CanViewAllObservations", key: "CanPrintObservation", shown: { ...report, kind: 1, number: "OBS-2026-0001" }, answer: { ...sheet, report: { ...report, kind: 1, number: "OBS-2026-0001" } }, page: <Observation /> },
  inspection: { path: "inspections", view: "CanViewAllEhsInspections", key: "CanPrintEhsInspection", shown: inspection, answer: { ...sheet, inspection }, page: <OneInspection /> },
  audit: { path: "audits", view: "CanViewAllEhsAudits", key: "CanPrintEhsAudit", shown: audit, answer: { ...sheet, audit }, page: <OneAudit /> },
};
type Kind = keyof typeof kinds;
const printKeys = Object.values(kinds).map((kind) => kind.key);
const open = (on: Kind, keys: string[], given?: object | Response, pictures: Record<string, string> = {}) => {
  const { path, view, shown, answer, page } = kinds[on];
  const calls = settingsBackend([view, ...keys], (request) => {
    const at = request.url.startsWith("blob:") ? request.url : new URL(request.url).pathname.replace("/api/v1/ehs", "");
    if (request.method === "POST" && at === `/${path}/one/print`) return given instanceof Response ? given.clone() : Response.json(given ?? answer);
    if (at === `/${path}/one`) return Response.json(shown);
    const file = /^\/files\/([^/]+)$/.exec(at)?.[1];
    if (file) return file in pictures ? new Response(pictures[file], { headers: { "Content-Type": "image/jpeg" } }) : new Response(null, { status: 404 });
    return at.startsWith("/findings/") || at.startsWith("/actions/") ? Response.json([]) : new Response(null, { status: 404 });
  });
  mount(`/ehs/${path}/one`, `/ehs/${path}/:id`, page);
  return calls;
};
const dialog = async () => within(await screen.findByRole("dialog"));
const ask = async (...choices: string[]) => {
  await userEvent.click(await screen.findByRole("button", { name: "Print" }));
  for (const choice of choices) await userEvent.click((await dialog()).getByRole("switch", { name: choice }));
  await userEvent.click((await dialog()).getByRole("button", { name: "Show the sheet" }));
};
const preview = async () => { await screen.findByText(/^Print preview/); return dialog(); };
const prints = (calls: SettingsCall[]) => calls.filter((call) => call.method !== "GET").map((call) => ({ to: `${call.method} ${call.path.replace("/api/v1/ehs", "")}`, body: JSON.parse(call.body) as unknown }));
const paper = () => document.body.querySelector(":scope > .print-portal") as HTMLElement;

it.each(Object.keys(kinds) as Kind[])("prints one %s with its own key only, and records it once", async (on) => {
  const { key, path, shown } = kinds[on];
  open(on, printKeys.filter((other) => other !== key));
  await screen.findByRole("heading", { name: shown.title });
  expect(screen.queryByRole("button", { name: "Print" })).toBeNull();
  cleanup();
  const calls = open(on, [key]);
  await ask();
  const shownSheet = await preview();
  expect(prints(calls)).toEqual([{ to: `POST /${path}/one/print`, body: { withInjuryDetails: false } }]);
  await userEvent.click(shownSheet.getByRole("button", { name: "Print" }));
  expect(print).toHaveBeenCalledTimes(1);
  // Printing the sheet that is open is not a second one.
  expect(prints(calls)).toHaveLength(1);
});

it("puts the whole report on the sheet, and says that injuries are left out", async () => {
  open("incident", ["CanPrintIncident", "CanViewEhsFile"]);
  await ask(); await preview();
  const text = paper().textContent ?? "";
  for (const part of ["INC-2026-0001", "Slipped on the stairs", "The stairs were wet.", "Closed", "Main plant", "Second floor", "Stores", "Fall", "Minor", "Ada Mensah", "Kojo Example", "Efua Asker", "Yaw Closer", "No mat", "Look again", "Finding 1", "Worn out", "Buy one", "ACT-2026-0001", "Buy a mat", "overdue", "Other actions", "ACT-2026-0002", "stairs.jpg", "plan.pdf",
    "Injury details and pictures of injuries are left out of this sheet.", "1 person was involved."]) expect(text).toContain(part);
  expect(text).not.toContain("Confidential"); expect(text).not.toContain("Injuries");
  expect(paper().querySelectorAll("figure")).toHaveLength(0);
});

it("puts the answers of an audit on the sheet, by section, with who audited", async () => {
  open("audit", ["CanPrintEhsAudit"]);
  await ask(); await preview();
  const text = paper().textContent ?? "";
  for (const part of ["Waste streams", "ISO 14001", "Kofi Worker", "Esi Example", "Ama Example (Example Labs)", "Mostly good", "Bins", "Is waste sorted?", "Not compliant", "Glass in the paper bin", "bin.jpg", "Anything else?", "Not answered", "Question 1"]) expect(text).toContain(part);
});

it("offers injury details only to people who may see them, and marks the sheet confidential", async () => {
  open("incident", ["CanPrintIncident", "CanViewEhsFile"]);
  await userEvent.click(await screen.findByRole("button", { name: "Print" }));
  expect((await dialog()).queryByRole("switch", { name: "Include injury details" })).toBeNull();
  cleanup();
  const calls = open("incident", ["CanPrintIncident", "CanViewInjuryDetails"], { ...sheet, withInjuryDetails: true, report: hurt });
  await ask("Include injury details"); await preview();
  expect(prints(calls)).toEqual([{ to: "POST /incidents/one/print", body: { withInjuryDetails: true } }]);
  const text = paper().textContent ?? "";
  for (const part of ["Kojo Hurt", "Cut", "wound.jpg", "Shows an injury"]) expect(text).toContain(part);
  // The head of the outer table is what the printer repeats on every page.
  expect(paper().querySelector(".print-running > thead")?.textContent).toBe("Incident report INC-2026-0001Confidential");
  expect(text).not.toContain("left out");
});

it("prints costs only for an incident, when asked, and only for people who may see them", async () => {
  for (const [on, keys] of [["incident", ["CanPrintIncident"]], ["observation", ["CanPrintObservation", "CanViewIncidentCosts"]]] as const) {
    open(on, [...keys]); await userEvent.click(await screen.findByRole("button", { name: "Print" }));
    expect((await dialog()).queryByRole("switch", { name: "Include the costs" })).toBeNull(); cleanup();
  }
  const currency = { id: "ghs", name: "Cedi", symbol: "GHS" }, cost = { id: "c", title: "New rack", type: { id: "r", name: "Repair" }, currency, date: "2026-12-02", rate: 10.125, quantity: 3, total: 30.38, notes: null, actionId: null, action: null };
  const calls = open("incident", ["CanPrintIncident", "CanViewIncidentCosts"], { ...sheet, report: { ...report, otherSites: [{ id: "yard", name: "North yard" }] }, costs: { costs: [cost], totals: [{ currency, total: 30.38 }] } });
  await ask("Include the costs"); await preview();
  expect(prints(calls)).toEqual([{ to: "POST /incidents/one/print", body: { withInjuryDetails: false, withCosts: true } }]);
  for (const part of ["Other sites", "North yard", "New rack", "10.125 × 3", "Total in Cedi", "GHS 30.38"]) expect(paper().textContent).toContain(part);
});

it("prints photos only when asked, reads them with the sign-in, and names the one that cannot be shown", async () => {
  open("incident", ["CanPrintIncident"]);
  await userEvent.click(await screen.findByRole("button", { name: "Print" }));
  expect((await dialog()).queryByRole("switch", { name: "Print the photos" })).toBeNull();
  cleanup();
  const two = { ...sheet, report: { ...report, files: [...report.files, fileOf("bad", "bad.jpg")] } };
  const calls = open("incident", ["CanPrintIncident", "CanViewEhsFile"], two, { photo: "fine" });
  await ask("Print the photos"); const shown = await preview();
  expect(await shown.findByText("1 of 2 photos could not be loaded. They are named, but not shown.")).toBeTruthy();
  expect(paper().querySelectorAll("figure img")).toHaveLength(1);
  expect(within(paper()).getByText("This photo could not be loaded.")).toBeTruthy();
  expect(shown.getByRole("button", { name: "Print" }).hasAttribute("disabled")).toBe(false);
  // Only pictures are read; the plan is listed by name.
  expect(calls.some((call) => call.path.endsWith("/files/plan"))).toBe(false);
  expect(calls.some((call) => call.path.endsWith("/files/photo"))).toBe(true);
});

it("says so when the person may not open files", async () => {
  open("inspection", ["CanPrintEhsInspection"], { ...sheet, filesLeftOut: true, inspection });
  await ask(); await preview();
  expect(paper().textContent).toContain("Files are left out too");
});

it("keeps the choices open when the server refuses", async () => {
  open("incident", ["CanPrintIncident"], Response.json({ errors: [{ code: "Ehs.NotFound", description: "This record was not found." }] }, { status: 404 }));
  await ask();
  await waitFor(async () => expect((await dialog()).getByText("This record was not found.")).toBeTruthy());
  expect(paper()).toBeNull();
});
