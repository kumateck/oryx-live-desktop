// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { forgetSession } from "@/test/backend";
import { settingsBackend } from "@/modules/settings-support/testing";
import Incidents from "@/pages/(workspace)/ehs/incidents/page";
import Incident from "@/pages/(workspace)/ehs/incidents/[id]/page";
import IncidentSteps from "@/pages/(workspace)/ehs/incidents/[id]/steps/page";
import RecordIncident from "@/pages/(workspace)/ehs/incidents/record/page";
import Observations from "@/pages/(workspace)/ehs/observations/page";
import ObservationSteps from "@/pages/(workspace)/ehs/observations/[id]/steps/page";
import RecordObservation from "@/pages/(workspace)/ehs/observations/record/page";
import { costTotal } from "./lib/costs";
import { stepStates, stepsOf } from "./lib/recording-steps";
import { incident, observation, reportKinds } from "./lib/reports";
import { reportSchema } from "./schemas/report-schema";
import { mount } from "./testing";

HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const site = { id: "site", name: "Main plant" }, yard = { id: "yard", name: "North yard" }, on = (id: string, name: string) => ({ id, name, active: true }), cedi = { id: "ghs", name: "Cedi", symbol: "GHS" }, dollar = { id: "usd", name: "US dollar", symbol: "USD" };
const options = { sites: [site, yard], departments: [], incidentTypes: [on("fall", "Fall")], observationTypes: [on("wet", "Wet floor")], severities: [on("minor", "Minor")], injuryTypes: [], findingTypes: [on("unsafe", "Unsafe condition")], causeTypes: [on("equip", "Equipment")], effectTypes: [on("harm", "Injury")], costTypes: [on("repair", "Repair")], currencies: [cedi, dollar] };
const saved = { id: "one", kind: 0, number: "INC-2026-0001", title: "Slipped", details: "Wet stairs.", happenedAt: "2026-12-01T10:00:00Z", site, otherSites: [yard], exactPlace: null, department: null, reportedAt: "2026-12-01T11:00:00Z", reportedBy: "Ada Mensah", reportedFor: null, types: [{ id: "fall", name: "Fall" }], severity: { id: "minor", name: "Minor" },
  workRelated: 1, somebodyHurt: false, stillDangerous: false, rootCause: null, notes: null, status: 1, version: 3, files: [], involvedCount: 0, injuryDetailsHidden: false, people: [], missingToClose: [] };
const noticed = { ...saved, kind: 1, number: "OBS-2026-0001", types: [{ id: "wet", name: "Wet floor" }], severity: null, workRelated: 0 };
const cost = { id: "c", title: "New rack", type: { id: "repair", name: "Repair" }, currency: cedi, date: "2026-12-02", rate: 10.125, quantity: 3, total: 30.38, notes: null, actionId: null, action: null };
const costs = { costs: [cost, { ...cost, id: "d", title: "Imported part", currency: dollar, rate: 5, quantity: 1, total: 5 }], totals: [{ currency: cedi, total: 30.38 }, { currency: dollar, total: 5 }] };
const wrong = (code: string, description: string, status = 409) => Response.json({ errors: [{ code, description }] }, { status });
type Answer = object | string | (() => Response);
const answer = (extra: Record<string, Answer> = {}) => (request: Request) => {
  const path = new URL(request.url).pathname.replace("/api/v1/ehs", ""), given = extra[`${request.method} ${path}`];
  if (typeof given === "function") return given();
  if (given !== undefined) return Response.json(given);
  if (path === "/options") return Response.json(options);
  if (path === "/people" || path.startsWith("/findings/") || path.startsWith("/actions/")) return Response.json([]);
  if (path === "/incidents" || path === "/observations") return Response.json({ data: [], pageIndex: 1, pageCount: 1, totalRecordCount: 0 });
  return request.method === "GET" ? new Response(null, { status: 404 }) : new Response(null, { status: 204 });
};
const fill = async (label: RegExp, value: string) => { fireEvent.change(await screen.findByLabelText(label), { target: { value } }); };
const choose = async (label: RegExp, option: string) => { await userEvent.click(await screen.findByRole("combobox", { name: label })); await userEvent.click(await screen.findByRole("option", { name: option })); };
const pick = async (label: RegExp, option: string) => { await userEvent.click(await screen.findByLabelText(label)); await userEvent.click(await screen.findByRole("checkbox", { name: option })); await userEvent.keyboard("{Escape}"); };
const say = async (question: string, reply: string) => { await userEvent.click(within(await screen.findByRole("radiogroup", { name: new RegExp(question) })).getByRole("radio", { name: reply })); };
const press = async (name: string) => { await userEvent.click(await screen.findByRole("button", { name })); };
const step = (name: string) => within(screen.getByRole("navigation", { name: "Steps" })).getByRole<HTMLButtonElement>("button", { name: new RegExp(`^${name}`) });
const body = (call: { body: string } | undefined): unknown => JSON.parse(call?.body ?? "null");
const errors = () => [...document.querySelectorAll('[data-slot="field-error"]')].map((item) => item.textContent);

/** Fills the first two steps and the site, up to the button that saves. */
async function firstThree(kind: typeof incident | typeof observation) {
  await fill(/^What happened/, "Oil on the floor"); await fill(/^Details/, "By the pump.");
  await pick(/^Types/, kind === incident ? "Fall" : "Wet floor");
  if (kind === incident) { await choose(/^Severity/, "Minor"); await say("Is it work related", "Not yet known"); }
  await say("Was anybody hurt", "No"); await say("Is it still dangerous", "Yes");
  await press("Continue");
  await userEvent.click(await screen.findByLabelText(/^Day/));
  await userEvent.click(within(await screen.findByRole("grid")).getAllByRole("button").find((button) => button.textContent === "1") as HTMLElement);
  await fill(/^Time/, "00:01"); await press("Continue");
  await choose(/^Main site/, "Main plant"); await pick(/^Other sites/, "North yard");
}

describe("who may record", () => {
  const both = [{ kind: incident, list: <Incidents />, one: "incident" }, { kind: observation, list: <Observations />, one: "observation" }] as const;
  it.each(both)("offers recording an $one only with its key and sight of all of them", async ({ kind, list, one }) => {
    const { keys, root, an } = reportKinds[kind], other = reportKinds[kind === incident ? observation : incident].keys;
    for (const [permissions, offered] of [[[keys.viewAll, keys.report], false], [[keys.viewAll, other.record, other.viewAll], false], [[keys.viewTeam, keys.record], false], [[keys.viewAll, keys.record], true]] as const) {
      settingsBackend([...permissions], answer());
      mount(root, root, list);
      await screen.findByText(`No ${one}s yet`);
      expect(screen.queryByRole("link", { name: `Record ${an}` }) !== null).toBe(offered);
      cleanup(); forgetSession();
    }
  });
});

describe("recording", () => {
  it("asks for each of the first steps before the next, and sends nothing meanwhile", async () => {
    const calls = settingsBackend(["CanRecordIncident", "CanViewAllIncidents"], answer());
    mount("/ehs/incidents/record", "/ehs/incidents/record", <RecordIncident />);
    await press("Continue");
    await waitFor(() => expect(errors()).toEqual(expect.arrayContaining(["Say in a few words what happened", "Choose at least one type", "Choose the severity", "Say whether it is work related, or that it is not yet known", "Say whether anybody was hurt"])));
    for (const name of ["Who", "Why", "Findings", "Costs"]) expect(step(name).disabled).toBe(true);
    expect(calls.some((call) => call.method !== "GET")).toBe(false);
  });

  it.each([
    { kind: incident, page: <RecordIncident />, expected: { typeIds: ["fall"], severityId: "minor", workRelated: 0 } },
    { kind: observation, page: <RecordObservation />, expected: { typeIds: ["wet"], severityId: null, workRelated: 0 } },
  ] as const)("sends the first three steps in one go (kind $kind)", async ({ kind, page, expected }) => {
    const { root, keys } = reportKinds[kind], path = `${root}/record`, api = root.replace("/ehs", "");
    const calls = settingsBackend([keys.record, keys.viewAll], answer({ [`POST ${api}/record`]: "one" }));
    mount(path, path, page);
    await firstThree(kind); await press("Save and continue");
    expect(await screen.findByText("Somewhere else")).toBeTruthy();
    const sent = calls.filter((call) => call.method === "POST");
    expect(sent.map((call) => call.path)).toEqual([`/api/v1${root}/record`]);
    expect(body(sent[0])).toMatchObject({ ...expected, title: "Oil on the floor", siteId: "site", otherSiteIds: ["yard"], stillDangerous: true, somebodyHurt: false, version: 0 });
  }, 20000);

  it("leaves severity, work and costs out of an observation", async () => {
    settingsBackend(["CanRecordObservation", "CanViewAllObservations"], answer());
    mount("/ehs/observations/record", "/ehs/observations/record", <RecordObservation />);
    await screen.findByLabelText(/^What happened/);
    expect(screen.queryByRole("combobox", { name: /^Severity/ })).toBeNull(); expect(screen.queryByRole("radiogroup", { name: /work related/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /^Costs/ })).toBeNull(); expect(step("Findings")).toBeTruthy();
  });

  it("turns an observation in which somebody was hurt into an incident, only for people who may record those", async () => {
    const mine = ["CanRecordObservation", "CanViewAllObservations"];
    settingsBackend(mine, answer());
    mount("/ehs/observations/record", "/ehs/observations/record", <RecordObservation />);
    await say("Was anybody hurt", "Yes");
    expect(await screen.findByText("Ask somebody who may record incidents.")).toBeTruthy();
    cleanup(); forgetSession();
    settingsBackend([...mine, "CanRecordIncident", "CanViewAllIncidents"], answer());
    mount("/ehs/observations/record", "/ehs/observations/record", <RecordObservation />);
    await fill(/^What happened/, "Loose cable"); await say("Was anybody hurt", "Yes");
    await press("Record it as an incident");
    expect(await screen.findByRole("heading", { name: "Record an incident" })).toBeTruthy();
    expect((await screen.findByLabelText<HTMLInputElement>(/^What happened/)).value).toBe("Loose cable"); expect(screen.getByRole("combobox", { name: /^Severity/ })).toBeTruthy();
  });

  it("does not make a second record when a file is refused", async () => {
    let refuse = true;
    const calls = settingsBackend(["CanRecordObservation", "CanViewAllObservations", "CanAddEhsFile"], answer({ "POST /observations/record": "one", "POST /files/Report/one": () => refuse ? wrong("Ehs.File", "This file could not be read.", 400) : Response.json("file") }));
    mount("/ehs/observations/record", "/ehs/observations/record", <RecordObservation />);
    await screen.findByLabelText(/^What happened/);
    const picker = await waitFor(() => { const input = document.querySelector<HTMLInputElement>('input[type="file"]'); if (!input) throw new Error("There is no place for files yet"); return input; });
    await userEvent.upload(picker, new File(["x"], "floor.png", { type: "image/png" }));
    await firstThree(observation); await press("Save and continue");
    expect(await screen.findByText("The observation is recorded, but not every file was taken")).toBeTruthy(); expect(screen.getByText(/floor.png: This file could not be read/)).toBeTruthy();
    refuse = false; await press("Send these files again");
    expect(await screen.findByText("Somewhere else")).toBeTruthy();
    const count = (path: string) => calls.filter((call) => call.method === "POST" && call.path === `/api/v1/ehs${path}`).length;
    expect([count("/observations/record"), count("/files/Report/one")]).toEqual([1, 2]);
  }, 20000);
});

describe("completing", () => {
  const pattern = "/ehs/incidents/:id/steps", open = (name: string) => mount(`/ehs/incidents/one/steps?step=${name}`, pattern, <IncidentSteps />);

  it("saves with the version it was read at, and keeps what was typed when somebody else saved first", async () => {
    const calls = settingsBackend(["CanViewAllIncidents", "CanEditIncident"], answer({ "GET /incidents/one": saved, "PUT /incidents/one": () => wrong("Ehs.Changed", "Somebody else changed this in the meantime.") }));
    open("why");
    await fill(/^Root cause/, "No handrail"); await press("Save and continue");
    expect(await screen.findByText(/Somebody else changed this/)).toBeTruthy(); expect(screen.getByLabelText<HTMLTextAreaElement>(/^Root cause/).value).toBe("No handrail");
    expect(body(calls.find((call) => call.method === "PUT"))).toMatchObject({ version: 3, rootCause: "No handrail", typeIds: ["fall"], severityId: "minor", otherSiteIds: ["yard"], workRelated: 1 });
  });

  it("goes back to the step where something is missing", async () => {
    const calls = settingsBackend(["CanViewAllIncidents", "CanEditIncident"], answer({ "GET /incidents/one": { ...saved, severity: null } }));
    open("why");
    await fill(/^Root cause/, "No handrail"); await press("Save and continue");
    expect(await screen.findByRole("heading", { name: "The event" })).toBeTruthy(); await waitFor(() => expect(errors()).toContain("Choose the severity"));
    expect(calls.some((call) => call.method === "PUT")).toBe(false);
  });

  it("asks what to do with unsaved details before entries are added", async () => {
    settingsBackend(["CanViewAllIncidents", "CanEditIncident"], answer({ "GET /incidents/one": saved }));
    open("why"); await fill(/^Root cause/, "No handrail");
    await userEvent.click(step("Findings"));
    expect(await screen.findByText("You have changes that are not saved yet.")).toBeTruthy();
    await press("Discard changes");
    expect(await screen.findByRole("heading", { name: "What was found" })).toBeTruthy();
    await userEvent.click(step("Why")); expect((await screen.findByLabelText<HTMLTextAreaElement>(/^Root cause/)).value).toBe("");
  });

  it("can be read but not changed without the key to edit", async () => {
    settingsBackend(["CanViewAllIncidents"], answer({ "GET /incidents/one": saved }));
    open("why");
    expect(await screen.findByText(/you may not change them/)).toBeTruthy(); expect((await screen.findByLabelText<HTMLTextAreaElement>(/^Root cause/)).closest("fieldset")?.disabled).toBe(true);
  });

  it("says that costs are hidden, and does not ask the server for them", async () => {
    const calls = settingsBackend(["CanViewAllIncidents", "CanEditIncident"], answer({ "GET /incidents/one": saved }));
    open("costs");
    expect(await screen.findByText(/shown only to people who may see incident costs/)).toBeTruthy(); expect(step("Costs").textContent).toContain("Not shown to you");
    expect(calls.some((call) => call.path.endsWith("/costs"))).toBe(false);
  });

  it.each([[0, "Start on this report first"], [3, "it is closed or cancelled"]])("does not open for status %i", async (status, text) => {
    settingsBackend(["CanViewAllIncidents", "CanEditIncident"], answer({ "GET /incidents/one": { ...saved, status } }));
    open("what"); expect(await screen.findByText(new RegExp(text))).toBeTruthy();
  });

  it("completes an observation in six steps, without what belongs to an incident", async () => {
    const calls = settingsBackend(["CanViewAllObservations", "CanEditObservation", "CanViewIncidentCosts"], answer({ "GET /observations/one": noticed }));
    mount("/ehs/observations/one/steps?step=costs", "/ehs/observations/:id/steps", <ObservationSteps />);
    // There is no such step, so the first one opens.
    expect(await screen.findByRole("heading", { name: "The event" })).toBeTruthy();
    await fill(/^What happened/, "Oil by the pump"); await press("Save and continue");
    await waitFor(() => expect(body(calls.find((call) => call.method === "PUT"))).toMatchObject({ title: "Oil by the pump", severityId: null, workRelated: 0, otherSiteIds: ["yard"], version: 3 }));
    expect(await screen.findByRole("heading", { name: "When it happened" })).toBeTruthy(); expect(calls.some((call) => call.path.endsWith("/costs"))).toBe(false);
  });
});

describe("costs", () => {
  const all = ["CanViewIncidentCosts", "CanCreateIncidentCost", "CanEditIncidentCost", "CanDeleteIncidentCost"];
  const open = (permissions: string[], shown: object = saved) => { const calls = settingsBackend(["CanViewAllIncidents", ...permissions], answer({ "GET /incidents/one": shown, "GET /incidents/one/costs": costs })); mount("/ehs/incidents/one?tab=costs", "/ehs/incidents/:id", <Incident />); return calls; };

  it("shows a total for each currency and offers each step only with its key", async () => {
    open([all[0] as string]);
    const totals = within(await screen.findByLabelText("Totals")); expect(totals.getByText("GHS 30.38")).toBeTruthy(); expect(totals.getByText("USD 5.00")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Add cost" })).toBeNull(); expect(screen.queryByRole("button", { name: "Actions for New rack" })).toBeNull();
    cleanup(); forgetSession();
    open(all, { ...saved, status: 3 }); await screen.findByLabelText("Totals"); expect(screen.queryByRole("button", { name: "Add cost" })).toBeNull();
    cleanup(); forgetSession();
    open([]); await screen.findByRole("tab", { name: "Findings" }); expect(screen.queryByRole("tab", { name: "Costs" })).toBeNull();
  });

  it("adds a cost with the version of the incident and shows what it comes to", async () => {
    const calls = open(all.slice(0, 2)); await press("Add cost"); const dialog = within(await screen.findByRole("dialog"));
    await userEvent.click(dialog.getByRole("button", { name: "Add cost" }));
    await waitFor(() => expect(errors()).toEqual(expect.arrayContaining(["Say what the cost is for", "Choose the type", "Choose the currency", "Enter the rate", "Enter the quantity"])));
    await fill(/^What the cost is for/, "New rack"); await choose(/^Cost type/, "Repair"); await choose(/^Currency/, "Cedi"); await fill(/^Rate/, "10.125"); await fill(/^Quantity/, "3");
    await userEvent.click(await screen.findByLabelText(/^Date/)); await userEvent.click(within(await screen.findByRole("grid")).getAllByRole("button").find((button) => button.textContent === "1") as HTMLElement);
    expect(await screen.findByText("GHS 30.38", { selector: "strong" })).toBeTruthy();
    await userEvent.click(dialog.getByRole("button", { name: "Add cost" }));
    await waitFor(() => expect(calls.some((call) => call.method === "POST")).toBe(true));
    const write = calls.find((call) => call.method === "POST"), now = new Date(); expect(write?.path).toBe("/api/v1/ehs/incidents/one/costs");
    expect(body(write)).toEqual({ title: "New rack", typeId: "repair", currencyId: "ghs", date: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`, rate: 10.125, quantity: 3, notes: null, actionId: null, version: 3 });
  }, 20000);

  it("changes a cost with the version of the incident", async () => {
    const calls = open([all[0] as string, all[2] as string]);
    await userEvent.click(await screen.findByRole("button", { name: "Actions for New rack" })); expect(screen.queryByRole("menuitem", { name: "Remove" })).toBeNull();
    await userEvent.click(await screen.findByRole("menuitem", { name: "Edit" })); await fill(/^Quantity/, "4");
    await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: /^Save/ }));
    await waitFor(() => expect(calls.some((call) => call.method === "PUT")).toBe(true));
    const write = calls.find((call) => call.method === "PUT"); expect(write?.path).toBe("/api/v1/ehs/incidents/one/costs/c");
    expect(body(write)).toMatchObject({ title: "New rack", typeId: "repair", currencyId: "ghs", date: "2026-12-02", rate: 10.125, quantity: 4, version: 3 });
  });

  it("removes a cost with the version of the incident", async () => {
    const calls = open([all[0] as string, all[3] as string]);
    await userEvent.click(await screen.findByRole("button", { name: "Actions for New rack" })); expect(screen.queryByRole("menuitem", { name: "Edit" })).toBeNull();
    await userEvent.click(await screen.findByRole("menuitem", { name: "Remove" })); await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Remove" }));
    await waitFor(() => expect(calls.find((call) => call.method === "DELETE")).toMatchObject({ path: "/api/v1/ehs/incidents/one/costs/c", query: "?version=3" }));
  });

  it("works a total out as the server does", () => {
    expect([costTotal(10.125, 3), costTotal(1.005, 1), costTotal(0.3333, 3), costTotal(1_000_000_000, 1_000_000_000)]).toEqual([30.38, 1.01, 1, 1e18]);
  });
});

it("says how far each step is", () => {
  const read = (values: object) => reportSchema.parse(values);
  expect(stepsOf(observation).map((item) => item.id)).toEqual(["what", "when", "where", "who", "why", "findings"]);
  expect(stepStates(read({ ...saved, workRelated: 0, missingToClose: ["Enter the root cause."] }), 2, undefined)).toMatchObject({ what: "needed", when: "done", where: "done", who: "empty", why: "needed", findings: "done", costs: "hidden" });
  expect(stepStates(read(noticed), 0, undefined)).toMatchObject({ what: "done", findings: "empty" }); expect(stepStates(read({ ...noticed, types: [] }), null, undefined).what).toBe("needed");
  expect(stepStates(read({ ...saved, involvedCount: 1, rootCause: "Wear" }), null, 0)).toMatchObject({ what: "done", who: "done", why: "done", costs: "empty" });
});
