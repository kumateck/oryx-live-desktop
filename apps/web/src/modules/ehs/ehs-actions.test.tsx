// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { forgetSession } from "@/test/backend";
import { settingsBackend, type SettingsCall } from "@/modules/settings-support/testing";
import MyWork from "@/pages/(workspace)/ehs/page";
import Actions from "@/pages/(workspace)/ehs/actions/page";
import OneAction from "@/pages/(workspace)/ehs/actions/[id]/page";
import Incident from "@/pages/(workspace)/ehs/incidents/[id]/page";
import { commentSchema, doneSchema } from "./schemas/action-schema";
import { mount } from "./testing";

afterEach(() => { cleanup(); forgetSession(); });
const site = { id: "site", name: "Main plant" }, on = (id: string, name: string) => ({ id, name, active: true });
const options = { sites: [site], departments: [], incidentTypes: [], observationTypes: [], severities: [], injuryTypes: [], findingTypes: [on("unsafe", "Unsafe condition")], causeTypes: [on("tool", "Equipment")], effectTypes: [on("harm", "Injury")] };
const line = { id: "act", number: "ACT-2026-0001", title: "Fit a handrail", status: 0, dueDate: "2026-12-20", overdue: true, responsibleId: "kofi", responsible: "Kofi Worker", findingId: null, reportId: "one", reportKind: 0, reportNumber: "INC-2026-0001", reportTitle: "Slipped on the stairs", reportStatus: 1, site: "Main plant" };
const action = { ...line, description: "On both sides", finding: null, givenBy: "Ada Mensah", givenAt: "2026-12-10T10:00:00Z", doneAt: null, closedAt: null, closedBy: null, version: 4, isMine: false, seesRecord: true, mayCheck: true, comments: [], files: [],
  history: [{ id: "h", change: "Action given", part: null, oldValue: null, newValue: null, reason: null, by: "Ada Mensah", at: "2026-12-10T10:00:00Z" }] };
const mine = { ...action, isMine: true, seesRecord: false, mayCheck: false };
const finding = { id: "find", title: "No handrail", description: "The stairs have no handrail.", type: { id: "unsafe", name: "Unsafe condition" }, sites: [site], cause: null, causeTypes: [], effect: null, effectTypes: [], criteria: null, recommendation: null, actionCount: 0, files: [] };
const report = { id: "one", kind: 0, number: "INC-2026-0001", title: "Slipped on the stairs", details: "The stairs were wet.", happenedAt: "2026-12-01T10:00:00Z", site, exactPlace: null, reportedAt: "2026-12-01T11:00:00Z", reportedFor: null, somebodyHurt: false, stillDangerous: false, status: 1, version: 7, files: [],
  department: null, reportedBy: "Ada Mensah", types: [], severity: null, workRelated: 0, rootCause: null, notes: null, involvedCount: 0, people: [], injuryDetailsHidden: false };
const pageOf = (rows: unknown[]) => ({ data: rows, pageIndex: 1, pageCount: 1, totalRecordCount: rows.length });
const teamKeys = ["CanEditEhsAction", "CanCloseEhsAction", "CanCancelEhsAction"];

const answer = (extra: Record<string, unknown> = {}) => (request: Request) => {
  const path = new URL(request.url).pathname.replace("/api/v1/ehs", ""), given = extra[`${request.method} ${path}`];
  if (given instanceof Response) return given.clone();
  if (given !== undefined) return Response.json(given);
  if (path === "/options") return Response.json(options);
  if (path === "/actions/people") return Response.json([{ id: "kofi", name: "Kofi Worker", department: "Stores" }, { id: "esi", name: "Esi Example", department: null }]);
  if (path === "/incidents/one") return Response.json(report);
  if (path === "/findings/of-report/one") return Response.json([finding]);
  if (path === "/actions/of-report/one") return Response.json([line]);
  if (path === "/actions" || path === "/my-work/actions") return Response.json(pageOf([line]));
  return request.method === "GET" ? new Response(null, { status: 404 }) : new Response(null, { status: 204 });
};
const open = (permissions: string[], shown: object, extra: Record<string, unknown> = {}) => { const calls = settingsBackend(permissions, answer({ "GET /actions/act": shown, ...extra })); mount("/ehs/actions/act", "/ehs/actions/:id", <OneAction />); return calls; };
const press = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const pressInDialog = async (name: string) => { await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name })); };
const fill = async (label: RegExp, value: string) => { fireEvent.change(await screen.findByLabelText(label), { target: { value } }); };
const choose = async (label: RegExp, option: string) => { await userEvent.click(await screen.findByRole("combobox", { name: label })); await userEvent.click(await screen.findByRole("option", { name: option })); };
const writes = (calls: SettingsCall[]) => calls.filter((call) => call.method !== "GET");
const written = async (calls: SettingsCall[]) => { await waitFor(() => expect(writes(calls).length).toBeGreaterThan(0)); const call = writes(calls)[0]; return { to: `${call?.method} ${call?.path.replace("/api/v1/ehs", "")}`, body: call?.body ? JSON.parse(call.body) as unknown : null }; };
const noButtons = (names: string[]) => { for (const name of names) expect(screen.queryByRole("button", { name })).toBeNull(); };

it("opens my work on what is still to do, and keeps finished actions apart", async () => {
  const calls = settingsBackend(["CanViewOwnEhsWork"], answer());
  mount("/ehs", "/ehs", <MyWork />);
  expect(await screen.findByText("Fit a handrail")).toBeTruthy();
  expect(screen.getByText("Overdue")).toBeTruthy();
  await userEvent.click(screen.getByRole("tab", { name: "Finished actions" }));
  await waitFor(() => expect(calls.some((call) => new URLSearchParams(call.query).get("finished") === "true")).toBe(true));
  expect(calls.every((call) => call.path === "/api/v1/ehs/my-work/actions" && call.module === "EHS")).toBe(true);
});

it("asks the server for only the overdue actions", async () => {
  const calls = settingsBackend(["CanViewTeamEhsActions"], answer());
  mount("/ehs/actions", "/ehs/actions", <Actions />);
  expect(await screen.findByText("ACT-2026-0001")).toBeTruthy();
  await userEvent.click(await screen.findByRole("switch", { name: "Only overdue" }));
  await waitFor(() => expect(calls.some((call) => call.path.endsWith("/ehs/actions") && new URLSearchParams(call.query).get("overdue") === "true")).toBe(true));
});

it("offers the responsible person their own steps and nothing of the team's", async () => {
  const calls = open(["CanViewOwnEhsWork"], mine);
  await press("Start");
  noButtons(["Edit", "Cancel action", "Close action", "Return"]);
  // The record behind it stays closed to them, so its number is no link.
  expect(screen.queryByRole("link", { name: "INC-2026-0001" })).toBeNull();
  await pressInDialog("Start");
  expect(await written(calls)).toEqual({ to: "PUT /my-work/actions/act/start", body: { version: 4 } });
});

it("finishes an action only with what was done", async () => {
  const calls = open(["CanViewOwnEhsWork"], { ...mine, status: 1 });
  await press("Done");
  await press("Mark as done");
  expect(await screen.findByText("Say what you did")).toBeTruthy();
  expect(writes(calls)).toEqual([]);
  await fill(/^What did you do/, "Fitted a handrail");
  await press("Mark as done");
  expect(await written(calls)).toEqual({ to: "PUT /my-work/actions/act/done", body: { comment: "Fitted a handrail", version: 4 } });
});

it("sends the files before it finishes, and does not finish or comment twice when one is refused", async () => {
  let refuse = true;
  const calls = settingsBackend(["CanViewOwnEhsWork", "CanAddEhsFile"], (request) => {
    const path = new URL(request.url).pathname;
    if (path.includes("/ehs/files/") && refuse) { refuse = false; return Response.json({ errors: [{ code: "Ehs.File", description: "The file could not be stored." }] }, { status: 500 }); }
    return answer({ "GET /actions/act": { ...mine, status: 1 }, "POST /my-work/actions/act/comments": "comment" })(request);
  });
  mount("/ehs/actions/act", "/ehs/actions/:id", <OneAction />);
  await press("Done");
  await fill(/^What did you do/, "Fitted a handrail");
  const input = await waitFor(() => { const found = document.querySelector<HTMLInputElement>("input[type=file]"); if (!found) throw new Error("There is no place for files yet"); return found; });
  await userEvent.upload(input, new File(["x"], "rail.pdf", { type: "application/pdf" }));
  await press("Mark as done");
  expect(await screen.findByText(/not every file/)).toBeTruthy();
  expect(calls.some((call) => call.path.endsWith("/done"))).toBe(false);
  await press("Mark as done");
  await waitFor(() => expect(calls.some((call) => call.path.endsWith("/done"))).toBe(true));
  expect(writes(calls).map((call) => call.path.replace("/api/v1/ehs", ""))).toEqual(["/my-work/actions/act/comments", "/files/Action/act", "/files/Action/act", "/my-work/actions/act/done"]);
  expect(writes(calls).filter((call) => call.path.includes("/files/")).every((call) => new URLSearchParams(call.query).get("commentId") === "comment")).toBe(true);
  expect(JSON.parse(writes(calls).at(-1)?.body ?? "null")).toEqual({ comment: null, version: 4 });
});

it("leaves the check of one's own finished action to somebody else", async () => {
  open(["CanViewOwnEhsWork", "CanViewAllIncidents", ...teamKeys], { ...mine, status: 2, seesRecord: true });
  expect(await screen.findByText("Somebody else checks your work now.")).toBeTruthy();
  noButtons(["Close action", "Return", "Done", "Edit"]);
});

it.each([
  ["Close action", "CanCloseEhsAction", 2], ["Return", "CanCloseEhsAction", 2], ["Cancel action", "CanCancelEhsAction", 0], ["Edit", "CanEditEhsAction", 0], ["Comment", "CanEditEhsAction", 0],
])("offers %s only with %s", async (name, key, status) => {
  const all = ["CanViewAllIncidents", "CanViewAllEhsActions", ...teamKeys];
  open(all, { ...action, status });
  expect(await screen.findByRole("button", { name })).toBeTruthy();
  cleanup(); forgetSession();
  open(all.filter((item) => item !== key), { ...action, status });
  await screen.findByRole("heading", { name: "Fit a handrail" });
  noButtons([name]);
});

it("offers no step without sight of the record, or once the record waits to be closed", async () => {
  open(["CanViewAllEhsActions", ...teamKeys], { ...action, seesRecord: false });
  await screen.findByRole("heading", { name: "Fit a handrail" });
  noButtons(["Edit", "Comment", "Cancel action"]);
  cleanup(); forgetSession();
  open(["CanViewAllEhsActions", "CanViewOwnEhsWork", ...teamKeys], { ...action, isMine: true, reportStatus: 2 });
  await screen.findByRole("heading", { name: "Fit a handrail" });
  noButtons(["Edit", "Comment", "Cancel action", "Start", "Done"]);
});

it("returns an action with a reason and closes it with the version that was read", async () => {
  let calls = open(["CanViewAllIncidents", ...teamKeys], { ...action, status: 2 });
  await press("Return");
  await fill(/^What is still missing/, "It is loose");
  await pressInDialog("Return");
  expect(await written(calls)).toEqual({ to: "PUT /actions/act/return", body: { reason: "It is loose", version: 4 } });
  cleanup(); forgetSession();
  calls = open(["CanViewAllIncidents", ...teamKeys], { ...action, status: 2 });
  await press("Close action");
  await pressInDialog("Close action");
  expect(await written(calls)).toEqual({ to: "PUT /actions/act/close", body: { version: 4 } });
});

it("asks why the responsible person changes", async () => {
  const calls = open(["CanViewAllIncidents", ...teamKeys], action);
  await press("Edit");
  expect(screen.queryByLabelText(/^Reason/)).toBeNull();
  await choose(/^Responsible person/, "Esi Example");
  await press("Save action");
  expect(await screen.findByText("Say why the person or the due date changes")).toBeTruthy();
  expect(writes(calls)).toEqual([]);
  await fill(/^Reason/, "On leave");
  await press("Save action");
  expect(await written(calls)).toEqual({ to: "PUT /actions/act", body: { title: "Fit a handrail", description: "On both sides", findingId: null, responsibleId: "esi", dueDate: "2026-12-20", reason: "On leave", version: 4 } });
});

it("keeps what was typed when somebody else changed the action first", async () => {
  open(["CanViewAllIncidents", ...teamKeys], action, { "PUT /actions/act": Response.json({ errors: [{ code: "Ehs.Changed", description: "Somebody else changed this in the meantime. Reload it and try again." }] }, { status: 409 }) });
  await press("Edit");
  await fill(/^Description/, "On the left side");
  await press("Save action");
  expect(await screen.findByText(/Somebody else changed this/)).toBeTruthy();
  expect(screen.getByLabelText<HTMLTextAreaElement>(/^Description/).value).toBe("On the left side");
});

it("adds a finding with the version of the report", async () => {
  const calls = settingsBackend(["CanViewAllIncidents", "CanCreateEhsFinding"], answer());
  mount("/ehs/incidents/one?tab=findings", "/ehs/incidents/:id", <Incident />);
  await press("Add finding");
  await fill(/^Title/, "Wet floor");
  await fill(/^Description/, "Nobody dries the stairs.");
  await choose(/^Type/, "Unsafe condition");
  await pressInDialog("Add finding");
  // An incident asks for everything but the recommendation.
  for (const text of ["Choose at least one cause type", "Choose at least one effect type", "Describe the cause", "Describe the effect", "Say what it was measured against"]) expect(await screen.findByText(text)).toBeTruthy();
  expect(writes(calls)).toEqual([]);
  await fill(/^Criteria/, "Floors are dry"); await fill(/^Cause(?! types)/, "No mop"); await fill(/^Effect(?! types)/, "A fall");
  for (const [label, option] of [[/^Cause types/, "Equipment"], [/^Effect types/, "Injury"]] as const) { await userEvent.click(await screen.findByLabelText(label)); await userEvent.click(await screen.findByRole("checkbox", { name: option })); await userEvent.keyboard("{Escape}"); }
  await pressInDialog("Add finding");
  expect(await written(calls)).toEqual({ to: "POST /findings", body: { reportId: "one", title: "Wet floor", description: "Nobody dries the stairs.", typeId: "unsafe", siteIds: ["site"], cause: "No mop", causeTypeIds: ["tool"], effect: "A fall", effectTypeIds: ["harm"], criteria: "Floors are dry", recommendation: null, version: 7 } });
}, 20000);

it("offers the steps on a finding only with their keys, and never removes one that has actions", async () => {
  const show = (keys: string[], shown: object = finding, status = 1) => { const calls = settingsBackend(["CanViewAllIncidents", ...keys], answer({ "GET /incidents/one": { ...report, status }, "GET /findings/of-report/one": [shown] })); mount("/ehs/incidents/one?tab=findings", "/ehs/incidents/:id", <Incident />); return calls; };
  const all = ["CanCreateEhsFinding", "CanEditEhsFinding", "CanDeleteEhsFinding", "CanCreateEhsAction"], names = ["Add finding", "Edit No handrail", "Remove No handrail", "Give an action"];
  show([]);
  await screen.findByRole("heading", { name: "No handrail" });
  noButtons(names);
  cleanup(); forgetSession();
  show(all, { ...finding, actionCount: 1 });
  await screen.findByRole("button", { name: "Edit No handrail" });
  noButtons(["Remove No handrail"]);
  cleanup(); forgetSession();
  show(all, finding, 2);
  await screen.findByRole("heading", { name: "No handrail" });
  noButtons(names);
  cleanup(); forgetSession();
  const calls = show(all);
  await press("Remove No handrail");
  await pressInDialog("Remove");
  await waitFor(() => expect(writes(calls)[0]?.path).toBe("/api/v1/ehs/findings/find"));
  expect(new URLSearchParams(writes(calls)[0]?.query).get("version")).toBe("7");
});

it("gives an action from the record", async () => {
  const calls = settingsBackend(["CanViewAllIncidents", "CanCreateEhsAction"], answer());
  mount("/ehs/incidents/one?tab=actions", "/ehs/incidents/:id", <Incident />);
  expect((await screen.findByRole("link", { name: "Fit a handrail" })).getAttribute("href")).toBe("/ehs/actions/act");
  await press("Give an action");
  await fill(/^What must be done/, "Dry the stairs");
  await press("Give action");
  for (const text of ["Choose who must do it", "Choose the due date"]) expect((await screen.findAllByText(text)).length).toBeGreaterThan(0);
  expect(writes(calls)).toEqual([]);
});

it("needs words for a comment, and for done unless something already shows it", () => {
  const empty = { text: " ", files: [], showsInjury: false };
  expect(commentSchema.safeParse(empty).success).toBe(false);
  expect(doneSchema(false).safeParse(empty).success).toBe(false);
  expect(doneSchema(true).safeParse(empty).success).toBe(true);
});
