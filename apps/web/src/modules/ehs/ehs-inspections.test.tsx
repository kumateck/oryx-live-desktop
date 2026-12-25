// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { forgetSession } from "@/test/backend";
import { settingsBackend, type SettingsCall } from "@/modules/settings-support/testing";
import MyWork from "@/pages/(workspace)/ehs/page";
import Inspections from "@/pages/(workspace)/ehs/inspections/page";
import OneInspection from "@/pages/(workspace)/ehs/inspections/[id]/page";
import Answer from "@/pages/(workspace)/ehs/inspections/[id]/answer/page";
import OneAction from "@/pages/(workspace)/ehs/actions/[id]/page";
import { inspectionFormSchema, problemOf } from "./schemas/inspection-schema";
import { mount } from "./testing";

afterEach(() => { cleanup(); forgetSession(); });
const site = { id: "site", name: "Main plant" };
const options = { sites: [site], departments: [], incidentTypes: [], observationTypes: [], severities: [], injuryTypes: [], findingTypes: [{ id: "unsafe", name: "Unsafe condition", active: true }], causeTypes: [], effectTypes: [] };
const line = { id: "one", number: "INS-2026-0001", title: "Monthly round", checklistName: "Yard", inspectorId: "kofi", inspector: "Kofi Worker", sites: [site], dueDate: "2026-12-20", overdue: true, status: 0 };
const question = { section: "Exits", options: [], required: false, answer: null, choices: [], comment: null, answeredBy: null, answeredAt: null, version: 0, files: [] };
const questions = [{ ...question, id: "exit", text: "Is the exit free?", type: 100, required: true }, { ...question, id: "note", text: "What did you see?", type: 0 }, { ...question, id: "sign", section: "End", text: "Signed", type: 8 }];
const inspection = { ...line, notes: "Take a torch", createdBy: "Ada Mensah", createdAt: "2026-12-10T10:00:00Z", submittedAt: null, returnReason: null, version: 4, isMine: true, hasFollowUp: false, questions, files: [] };
const handedIn = { ...inspection, status: 2, overdue: false, isMine: false, submittedAt: "2026-12-12T10:00:00Z", questions: [{ ...questions[0], answer: "NotCompliant", comment: "Boxes" }, questions[1], questions[2]] };
const pageOf = (rows: unknown[]) => ({ data: rows, pageIndex: 1, pageCount: 1, totalRecordCount: rows.length });
const teamKeys = ["CanViewAllEhsInspections", "CanCreateEhsInspection", "CanEditEhsInspection", "CanReturnEhsInspection", "CanCancelEhsInspection", "CanCreateEhsFinding", "CanCreateEhsAction"];

const answer = (extra: Record<string, unknown> = {}) => (request: Request) => {
  const path = new URL(request.url).pathname.replace("/api/v1/ehs", ""), given = extra[`${request.method} ${path}`];
  if (given instanceof Response) return given.clone();
  if (given !== undefined) return Response.json(given);
  if (path === "/options") return Response.json(options);
  if (path === "/inspections/people" || path === "/actions/people") return Response.json([{ id: "kofi", name: "Kofi Worker", department: "Stores" }, { id: "esi", name: "Esi Example", department: null }]);
  if (path === "/inspections/checklists") return Response.json([{ id: "yard", name: "Yard" }]);
  if (path === "/findings/of-inspection/one" || path === "/actions/of-inspection/one") return Response.json([]);
  if (path === "/inspections" || path === "/my-work/inspections") return Response.json(pageOf([line]));
  return request.method === "GET" ? new Response(null, { status: 404 }) : new Response(null, { status: 204 });
};
const answering = (shown: object = inspection, extra: Record<string, unknown> = {}, keys = ["CanViewOwnEhsWork", "CanAddEhsFile", "CanViewEhsFile"]) => { const calls = settingsBackend(keys, answer({ "GET /my-work/inspections/one": shown, ...extra })); mount("/ehs/inspections/one/answer", "/ehs/inspections/:id/answer", <Answer />); return calls; };
const open = (permissions: string[], shown: object, extra: Record<string, unknown> = {}) => { const calls = settingsBackend(permissions, answer({ "GET /inspections/one": shown, ...extra })); mount("/ehs/inspections/one", "/ehs/inspections/:id", <OneInspection />); return calls; };
const press = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const pressInDialog = async (name: string) => { await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name })); };
const fill = async (label: RegExp, value: string) => { fireEvent.change(await screen.findByLabelText(label), { target: { value } }); };
const choose = async (label: RegExp, option: string) => { await userEvent.click(await screen.findByRole("combobox", { name: label })); await userEvent.click(await screen.findByRole("option", { name: option })); };
const writes = (calls: SettingsCall[]) => calls.filter((call) => call.method !== "GET");
const written = async (calls: SettingsCall[], place = 0) => { await waitFor(() => expect(writes(calls).length).toBeGreaterThan(place)); const call = writes(calls)[place]; return { to: `${call?.method} ${call?.path.replace("/api/v1/ehs", "")}`, body: call?.body ? JSON.parse(call.body) as unknown : null }; };
const noButtons = (names: string[]) => { for (const name of names) expect(screen.queryByRole("button", { name })).toBeNull(); };

it("shows the inspections to do and those that are finished in my work", async () => {
  const calls = settingsBackend(["CanViewOwnEhsWork"], answer());
  mount("/ehs?tab=inspections", "/ehs", <MyWork />);
  expect(await screen.findByText("Monthly round")).toBeTruthy();
  await userEvent.click(screen.getByRole("tab", { name: "Finished inspections" }));
  await waitFor(() => expect(calls.some((call) => new URLSearchParams(call.query).get("finished") === "true")).toBe(true));
  expect(calls.every((call) => call.path === "/api/v1/ehs/my-work/inspections" && call.module === "EHS")).toBe(true);
});

it("saves only the answers that changed, with the version that was read", async () => {
  const calls = answering();
  await userEvent.click(await screen.findByRole("radio", { name: "Compliant" }));
  await press("Save answers");
  expect(await written(calls)).toEqual({ to: "PUT /my-work/inspections/one/answers", body: { answers: [{ questionId: "exit", answer: "Compliant", choices: [], comment: null }], version: 4 } });
});

it("does not submit while a required answer or the reason for not compliant is missing", async () => {
  const calls = answering();
  await press("Submit");
  expect(await screen.findByText("This must be answered")).toBeTruthy();
  await userEvent.click(screen.getByRole("radio", { name: "Not compliant" }));
  expect(await screen.findByText("Say in the comment what is not compliant")).toBeTruthy();
  await press("Submit");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByText("One question still needs your attention.")).toBeTruthy();
  await fill(/^What is not compliant/, "Boxes in front of it");
  await waitFor(() => expect(screen.queryByText(/your attention/)).toBeNull());
  await press("Submit");
  await pressInDialog("Submit");
  expect(await written(calls)).toEqual({ to: "PUT /my-work/inspections/one/submit", body: { answers: [{ questionId: "exit", answer: "NotCompliant", choices: [], comment: "Boxes in front of it" }], version: 4 } });
  expect(await screen.findByText("Somewhere else")).toBeTruthy();
});

it("keeps what was typed when somebody else changed the inspection, and saves it over the new version on request", async () => {
  let version = 4;
  const calls = settingsBackend(["CanViewOwnEhsWork"], (request) => {
    const path = new URL(request.url).pathname;
    if (request.method === "PUT" && version === 4) { version = 5; return Response.json({ title: "Ehs.Changed", detail: "Somebody else changed this.", errors: [{ code: "Ehs.Changed", description: "Somebody else changed this." }] }, { status: 409 }); }
    return answer({ "GET /my-work/inspections/one": { ...inspection, version } })(new Request(new URL(path, request.url), { method: request.method }));
  });
  mount("/ehs/inspections/one/answer", "/ehs/inspections/:id/answer", <Answer />);
  await fill(/What did you see/, "A wet floor");
  await press("Save answers");
  await waitFor(() => expect(calls.filter((call) => call.method === "GET").length).toBeGreaterThan(1));
  await press("Save mine over them");
  expect(await written(calls, 1)).toEqual({ to: "PUT /my-work/inspections/one/answers", body: { answers: [{ questionId: "note", answer: "A wet floor", choices: [], comment: null }], version: 5 } });
});

it("shows why it was returned, and only reads what was submitted", async () => {
  answering({ ...inspection, status: 1, returnReason: "Look at the exit again" });
  expect(await screen.findByText("Look at the exit again")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Sign" })).toBeTruthy();
  cleanup();
  answering({ ...handedIn, isMine: true });
  expect(await screen.findByText("Comment: Boxes")).toBeTruthy();
  noButtons(["Save answers", "Submit", "Sign", "Add files"]);
});

it("gives an inspection to somebody with a checklist", async () => {
  const calls = settingsBackend(teamKeys, answer({ "POST /inspections": "one" }));
  mount("/ehs/inspections", "/ehs/inspections", <Inspections />);
  await press("New inspection");
  const dialog = within(await screen.findByRole("dialog"));
  expect(dialog.queryByRole("switch")).toBeNull();
  await userEvent.click(dialog.getByRole("button", { name: "Give inspection" }));
  expect(await dialog.findByText("Give the inspection a title")).toBeTruthy();
  for (const text of ["Choose a checklist", "Choose at least one site", "Choose the due date"]) expect(await dialog.findByText(text)).toBeTruthy();
  // The placeholder says the same.
  await waitFor(() => expect(dialog.getAllByText("Choose who carries it out").length).toBe(2));
  expect(writes(calls)).toEqual([]);
});

it("starts an inspection for the person who is signed in and opens its questions", async () => {
  const calls = settingsBackend([...teamKeys, "CanViewOwnEhsWork"], answer({ "POST /inspections": "made" }));
  mount("/ehs/inspections", "/ehs/inspections", <Inspections />);
  await press("New inspection");
  await fill(/^Title/, "Round of the yard");
  await choose(/^Checklist/, "Yard");
  await userEvent.click(await screen.findByLabelText(/^Sites/));
  await userEvent.click(await screen.findByRole("checkbox", { name: "Main plant" }));
  await userEvent.keyboard("{Escape}");
  await userEvent.click(await screen.findByRole("switch", { name: "I carry it out myself now" }));
  await press("Start inspection");
  const now = new Date(), day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const { to, body } = await written(calls);
  expect(to).toBe("POST /inspections");
  expect(body).toMatchObject({ title: "Round of the yard", checklistId: "yard", siteIds: ["site"], dueDate: day, notes: null });
  expect((body as { inspectorId: string }).inspectorId).toBeTruthy();
  expect(await screen.findByText("Somewhere else")).toBeTruthy();
});

it("offers each step only with its key and only while it can be taken", async () => {
  open(teamKeys, handedIn);
  expect(await screen.findByRole("button", { name: "Return to the inspector" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Cancel inspection" })).toBeTruthy();
  noButtons(["Edit"]);
  cleanup();
  open(teamKeys, { ...handedIn, hasFollowUp: true });
  await screen.findByText("Not compliant");
  noButtons(["Return to the inspector", "Edit"]);
  cleanup();
  open(["CanViewAllEhsInspections"], handedIn);
  await screen.findByText("Not compliant");
  noButtons(["Return to the inspector", "Cancel inspection", "Edit", "Add a finding from question 1"]);
  cleanup();
  open(teamKeys, { ...inspection, isMine: false });
  expect(await screen.findByRole("button", { name: "Edit" })).toBeTruthy();
  noButtons(["Return to the inspector", "Add a finding from question 1"]);
  expect(screen.queryByRole("link", { name: "Answer the questions" })).toBeNull();
});

it("returns an inspection with a reason", async () => {
  const calls = open(teamKeys, handedIn);
  await press("Return to the inspector");
  await fill(/What must be corrected/, "Photo is missing");
  await pressInDialog("Return");
  expect(await written(calls)).toEqual({ to: "PUT /inspections/one/return", body: { reason: "Photo is missing", version: 4 } });
});

it("records a finding from the answer that led to it", async () => {
  const calls = open(teamKeys, handedIn);
  await press("Add a finding from question 1");
  await fill(/^Title/, "Exit blocked");
  await fill(/^Description/, "Boxes stand in front of it");
  await choose(/^Type/, "Unsafe condition");
  await pressInDialog("Add finding");
  expect((await written(calls))).toMatchObject({ to: "POST /findings", body: { inspectionId: "one", questionId: "exit", title: "Exit blocked", typeId: "unsafe", siteIds: ["site"], version: 4 } });
});

it("shows the inspection behind an action, and keeps the action open only while that is submitted", async () => {
  const action = { id: "act", number: "ACT-2026-0002", title: "Move the boxes", status: 0, dueDate: "2026-12-20", overdue: false, responsibleId: "kofi", responsible: "Kofi Worker", findingId: null, reportId: null, reportKind: null, reportNumber: null, reportTitle: null, reportStatus: null, site: "Main plant",
    inspectionId: "one", inspectionNumber: "INS-2026-0001", inspectionTitle: "Monthly round", inspectionStatus: 2, description: null, finding: null, givenBy: null, givenAt: "2026-12-10T10:00:00Z", doneAt: null, closedAt: null, closedBy: null, version: 0, isMine: true, seesRecord: true, mayCheck: true, comments: [], files: [], history: [] };
  const show = (shown: object) => { settingsBackend(["CanViewOwnEhsWork"], answer({ "GET /actions/act": shown })); mount("/ehs/actions/act", "/ehs/actions/:id", <OneAction />); };
  show(action);
  expect((await screen.findByRole("link", { name: "INS-2026-0001" })).getAttribute("href")).toBe("/ehs/inspections/one");
  expect(screen.getByRole("button", { name: "Start" })).toBeTruthy();
  cleanup();
  show({ ...action, inspectionStatus: 5 });
  await screen.findByText("INS-2026-0001");
  noButtons(["Start", "Done"]);
});

it("asks for a reason when the inspector or the day changes, and for neither when somebody does it themself now", () => {
  const day = (date: Date) => date.toISOString().slice(0, 10), kofi = { value: "kofi", label: "Kofi" };
  const values = { title: "Round", checklist: null, sites: [{ value: "site", label: "Main plant" }], doItNow: false, inspector: kofi, dueDate: new Date("2026-12-20T00:00:00Z"), notes: "", reason: "" };
  const edited = inspectionFormSchema({ inspectorId: "kofi", dueDate: "2026-12-20" }, day);
  expect(edited.safeParse(values).success).toBe(true);
  expect(edited.safeParse({ ...values, inspector: { value: "esi", label: "Esi" } }).success).toBe(false);
  expect(edited.safeParse({ ...values, dueDate: new Date("2026-12-21T00:00:00Z") }).success).toBe(false);
  expect(edited.safeParse({ ...values, dueDate: new Date("2026-12-21T00:00:00Z"), reason: "On leave" }).success).toBe(true);
  expect(inspectionFormSchema(null, day).safeParse({ ...values, checklist: kofi, doItNow: true, inspector: null, dueDate: null }).success).toBe(true);
});

it("knows what a question still needs", () => {
  const none = { answer: null, choices: [], comment: null }, one = { ...question, id: "a", text: "A", required: true };
  expect(problemOf({ ...one, type: 8 }, none)).toBe("Sign here");
  expect(problemOf({ ...one, type: 7 }, none)).toBe("Add a file");
  expect(problemOf({ ...one, type: 6 }, { ...none, choices: ["Red"] })).toBeNull();
  expect(problemOf({ ...one, type: 0, required: false }, none)).toBeNull();
});
