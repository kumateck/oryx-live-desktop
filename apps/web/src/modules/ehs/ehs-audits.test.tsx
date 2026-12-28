// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { forgetSession } from "@/test/backend";
import { settingsBackend, type SettingsCall } from "@/modules/settings-support/testing";
import { directDocument, stagedDirectDocuments } from "@/modules/pending-approvals/lib/direct-documents";
import { withoutWorkflow } from "@/modules/approval-settings/lib/documents";
import MyWork from "@/pages/(workspace)/ehs/page";
import Audits from "@/pages/(workspace)/ehs/audits/page";
import OneAudit from "@/pages/(workspace)/ehs/audits/[id]/page";
import Answer from "@/pages/(workspace)/ehs/audits/[id]/answer/page";
import OneAction from "@/pages/(workspace)/ehs/actions/[id]/page";
import { outsiderLines, outsidersOf } from "./lib/audits";
import { auditFormSchema } from "./schemas/audit-schema";
import { mount } from "./testing";

afterEach(() => { cleanup(); forgetSession(); });
const site = { id: "site", name: "Main plant" };
const options = { sites: [site], departments: [], incidentTypes: [], observationTypes: [], severities: [], injuryTypes: [], findingTypes: [{ id: "remark", name: "Remark", active: true }], causeTypes: [], effectTypes: [] };
const line = { id: "one", number: "EHA-2026-0001", title: "Waste audit", checklistName: "Waste", inspectorId: "kofi", inspector: "Kofi Worker", sites: [site], dueDate: "2026-12-22", overdue: true, status: 0, type: 0, plannedFrom: "2026-12-20", isLead: true };
const question = { section: null, options: [], required: false, answer: null, choices: [], comment: null, answeredBy: null, answeredAt: null, version: 0, files: [] };
const questions = [{ ...question, id: "sorted", text: "Is waste sorted?", type: 100, required: true }, { ...question, id: "seen", text: "What did you see?", type: 0 }];
const audit = { ...line, notes: null, createdBy: "Ada Mensah", createdAt: "2026-12-10T10:00:00Z", submittedAt: null, returnReason: null, version: 4, isMine: true, hasFollowUp: false, questions, files: [], missingToClose: [], closureRequestedAt: null, closureRequestedBy: null,
  mayDecideClosure: false, closedAt: null, closedBy: null, statusReason: null, scope: "Waste streams", standard: "ISO 14001", closingNotes: null, team: [{ id: "esi", name: "Esi Example" }], outsiders: [{ name: "Ama Example", organisation: "Example Labs" }], notResponsible: ["kofi", "esi"] };
const handedIn = { ...audit, status: 2, overdue: false, isMine: false, isLead: false, closingNotes: "One remark", questions: [{ ...questions[0], answer: "NotCompliant", comment: "Mixed", version: 1 }, questions[1]] };
const people = [{ id: "kofi", name: "Kofi Worker", department: "Stores" }, { id: "esi", name: "Esi Example", department: null }, { id: "yaw", name: "Yaw Example", department: null }];
const auditKeys = ["CanCreateEhsAudit", "CanEditEhsAudit", "CanCancelEhsAudit", "CanReturnEhsAudit", "CanRequestEhsAuditClosure", "CanCloseEhsAudit", "CanReopenEhsAudit"];
const inspectionKeys = ["CanViewAllEhsInspections", "CanViewTeamEhsInspections", ...auditKeys.map((key) => key.replace("Audit", "Inspection"))];
const shared = ["CanCreateEhsFinding", "CanCreateEhsAction"];
const pageOf = (rows: unknown[]) => ({ data: rows, pageIndex: 1, pageCount: 1, totalRecordCount: rows.length });

const answer = (extra: Record<string, unknown> = {}) => (request: Request) => {
  const path = new URL(request.url).pathname.replace("/api/v1/ehs", ""), given = extra[`${request.method} ${path}`];
  if (given instanceof Response) return given.clone();
  if (given !== undefined) return Response.json(given);
  if (path === "/options") return Response.json(options);
  if (path === "/audits/people" || path === "/actions/people") return Response.json(people);
  if (path === "/audits/checklists") return Response.json([{ id: "waste", name: "Waste" }]);
  if (path === "/findings/of-audit/one" || path === "/actions/of-audit/one") return Response.json([]);
  if (path === "/audits" || path === "/my-work/audits") return Response.json(pageOf([line]));
  return request.method === "GET" ? new Response(null, { status: 404 }) : new Response(null, { status: 204 });
};
const open = (keys: string[], shown: object = handedIn) => { const calls = settingsBackend(["CanViewAllEhsAudits", ...keys], answer({ "GET /audits/one": shown })); mount("/ehs/audits/one", "/ehs/audits/:id", <OneAudit />); return calls; };
const answering = (shown: object = audit) => { const calls = settingsBackend(["CanViewOwnEhsWork", "CanAddEhsFile"], answer({ "GET /my-work/audits/one": shown })); mount("/ehs/audits/one/answer", "/ehs/audits/:id/answer", <Answer />); return calls; };
const press = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const inDialog = async () => within(await screen.findByRole("dialog"));
const confirm = async (name: string) => { await userEvent.click((await inDialog()).getByRole("button", { name })); };
const fill = async (label: RegExp, value: string) => { fireEvent.change(await screen.findByLabelText(label), { target: { value } }); };
const writes = (calls: SettingsCall[]) => calls.filter((call) => call.method !== "GET");
const written = async (calls: SettingsCall[], place = 0) => { await waitFor(() => expect(writes(calls).length).toBeGreaterThan(place)); const call = writes(calls)[place]; return { to: `${call?.method} ${call?.path.replace("/api/v1/ehs", "")}`, body: call?.body ? JSON.parse(call.body) as unknown : null }; };
const steps = ["Cancel audit", "Ask to close", "Return", "Close audit", "Open again", "Return to the auditors", "Edit"];
const offered = () => steps.filter((name) => screen.queryByRole("button", { name }));

it("lists audits at their own address, in the list and in my work", async () => {
  const calls = settingsBackend(["CanViewAllEhsAudits"], answer());
  mount("/ehs/audits", "/ehs/audits", <Audits />);
  expect(await screen.findByText("Waste audit")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "New audit" })).toBeNull();
  expect(calls.every((call) => !call.path.includes("inspections"))).toBe(true);
  cleanup();
  const own = settingsBackend(["CanViewOwnEhsWork"], answer());
  mount("/ehs?tab=audits", "/ehs", <MyWork />);
  expect(await screen.findByText("Waste audit")).toBeTruthy();
  await userEvent.click(screen.getByRole("tab", { name: "Finished audits" }));
  await waitFor(() => expect(own.some((call) => new URLSearchParams(call.query).get("finished") === "true")).toBe(true));
  expect(own.every((call) => call.path === "/api/v1/ehs/my-work/audits")).toBe(true);
});

it("asks for a scope, days, a lead and a checklist before an audit is planned", async () => {
  const calls = settingsBackend(["CanViewAllEhsAudits", "CanCreateEhsAudit"], answer());
  mount("/ehs/audits", "/ehs/audits", <Audits />);
  await press("New audit");
  await confirm("Plan audit");
  const dialog = await inDialog();
  for (const text of ["Give the audit a title", "Say what is audited", "An internal audit needs a checklist", "Choose at least one site", "Choose the first day", "Choose the last day", "Choose the lead auditor"]) expect(await dialog.findByText(text)).toBeTruthy();
  expect(writes(calls)).toEqual([]);
});

it("changes an audit with everything it has, and the version that was read", async () => {
  const calls = open(auditKeys, { ...audit, isMine: false });
  await press("Edit");
  await fill(/^Scope/, "Waste and water");
  await fill(/^Auditors from outside/, "Ama Example, Example Labs\nKojo Example");
  await confirm("Save audit");
  expect(await written(calls)).toEqual({ to: "PUT /audits/one", body: { title: "Waste audit", type: 0, standard: "ISO 14001", scope: "Waste and water", siteIds: ["site"], inspectorId: "kofi", teamIds: ["esi"], plannedFrom: "2026-12-20", dueDate: "2026-12-22",
    outsiders: [{ name: "Ama Example", organisation: "Example Labs" }, { name: "Kojo Example", organisation: null }], notes: null, reason: null, version: 4 } });
});

it("offers each step only with its own key, and none with the keys of inspections", async () => {
  const waiting = { ...handedIn, status: 3, mayDecideClosure: true }, working = { ...audit, isMine: false }, closed = { ...handedIn, status: 4 };
  const cases = [[working, "CanEditEhsAudit", ["Edit"]], [working, "CanCancelEhsAudit", ["Cancel audit"]], [handedIn, "CanReturnEhsAudit", ["Return to the auditors"]], [handedIn, "CanRequestEhsAuditClosure", ["Ask to close"]],
    [waiting, "CanCloseEhsAudit", ["Return", "Close audit"]], [closed, "CanReopenEhsAudit", ["Open again"]]] as const;
  for (const [shown, key, buttons] of cases) {
    open([key], shown); await screen.findByRole("heading", { name: "Waste audit" }); expect(offered()).toEqual(buttons); cleanup();
    open([...inspectionKeys, ...auditKeys.filter((other) => other !== key)], shown); await screen.findByRole("heading", { name: "Waste audit" });
    for (const button of buttons) expect(screen.queryByRole("button", { name: button })).toBeNull();
    cleanup();
  }
  open(auditKeys, { ...handedIn, hasFollowUp: true }); await screen.findByText("One remark"); expect(offered()).not.toContain("Return to the auditors");
});

it("sends every step to the address of audits", async () => {
  const calls = open(auditKeys);
  await press("Return to the auditors"); fireEvent.change((await inDialog()).getByRole("textbox"), { target: { value: "Photo is missing" } }); await confirm("Return");
  expect(await written(calls)).toEqual({ to: "PUT /audits/one/return", body: { reason: "Photo is missing", version: 4 } });
  cleanup();
  const asks = open(auditKeys); await press("Ask to close"); await confirm("Ask to close");
  expect(await written(asks)).toEqual({ to: "PUT /audits/one/request-closure", body: { version: 4 } });
  cleanup();
  const closes = open(auditKeys, { ...handedIn, status: 3, mayDecideClosure: true }); await press("Close audit"); await confirm("Close audit");
  expect(await written(closes)).toEqual({ to: "PUT /audits/one/close", body: { version: 4 } });
});

it("saves each answer with the version of its question", async () => {
  const calls = answering({ ...audit, questions: [{ ...questions[0], version: 3 }, questions[1]] });
  await userEvent.click(await screen.findByRole("radio", { name: "Compliant" }));
  await press("Save answers");
  expect(await written(calls)).toEqual({ to: "PUT /my-work/audits/one/answers", body: { answers: [{ questionId: "sorted", answer: "Compliant", choices: [], comment: null, version: 3 }] } });
});

/** A server that keeps answers by question, as the real one does. */
function together() {
  const kept = questions.map((item) => ({ ...item })) as { id: string; answer: string | null; version: number }[];
  let version = 4;
  const put = (id: string, value: string) => { const one = kept.find((item) => item.id === id); if (one) { one.answer = value; one.version += 1; } version += 1; };
  const calls = settingsBackend(["CanViewOwnEhsWork"], (request) => {
    const path = new URL(request.url).pathname;
    if (request.method === "GET") return path.endsWith("/my-work/audits/one") ? Response.json({ ...audit, status: 1, version, questions: kept }) : Response.json(options);
    const sent = JSON.parse(writes(calls).at(-1)?.body ?? "{}") as { answers: { questionId: string; answer: string; version: number }[] };
    const clash = sent.answers.some((item) => kept.some((one) => one.id === item.questionId && one.version !== item.version));
    if (clash) return Response.json({ title: "Ehs.AnswerChanged", errors: [{ code: "Ehs.AnswerChanged", description: "Somebody else answered question 2 meanwhile." }] }, { status: 409 });
    for (const item of sent.answers) put(item.questionId, item.answer);
    return new Response(null, { status: 204 });
  });
  return { calls, put, kept };
}

it("takes in what the team saved without losing what is typed, and refuses only the same question", async () => {
  const { calls, put, kept } = together();
  mount("/ehs/audits/one/answer", "/ehs/audits/:id/answer", <Answer />);
  await fill(/What did you see/, "Glass");
  put("sorted", "Compliant"); put("seen", "Paper");
  await press("Save answers");
  expect(await screen.findByText("Somebody else answered question 2 meanwhile.")).toBeTruthy();
  // The other question shows what the colleague saved; the one typed here stays.
  await waitFor(() => expect(screen.getByRole("radio", { name: "Compliant" }).getAttribute("aria-checked")).toBe("true"));
  expect((await screen.findByLabelText<HTMLInputElement>(/What did you see/)).value).toBe("Glass");
  // Saving again is still refused until this person decides.
  await press("Save answers"); await waitFor(() => expect(writes(calls).length).toBe(2)); expect(kept[1]?.answer).toBe("Paper");
  await press("Save mine over them");
  await waitFor(() => expect(kept[1]?.answer).toBe("Glass"));
  expect((await written(calls, 2)).body).toEqual({ answers: [{ questionId: "seen", answer: "Glass", choices: [], comment: null, version: 1 }] });
});

it("shows the colleague's answer instead when asked", async () => {
  const { put } = together();
  mount("/ehs/audits/one/answer", "/ehs/audits/:id/answer", <Answer />);
  await fill(/What did you see/, "Glass");
  put("seen", "Paper");
  await press("Save answers");
  await screen.findByText("Somebody else answered question 2 meanwhile.");
  await waitFor(async () => { fireEvent.click(await screen.findByRole("button", { name: "Show the current answers" })); expect((await screen.findByLabelText<HTMLInputElement>(/What did you see/)).value).toBe("Paper"); });
});

it("lets only the lead submit, with closing notes", async () => {
  answering({ ...audit, isLead: false });
  expect(await screen.findByText(/Kofi Worker submits the audit/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Submit" })).toBeNull(); expect(screen.getByRole("button", { name: "Save answers" })).toBeTruthy();
  cleanup();
  const calls = answering({ ...audit, questions: [{ ...questions[0], answer: "Compliant", version: 2 }, questions[1]] });
  await press("Submit"); await fill(/^Closing notes/, "All good"); await confirm("Submit");
  expect(await written(calls)).toEqual({ to: "PUT /my-work/audits/one/submit", body: { answers: [], closingNotes: "All good", version: 4 } });
  expect(await screen.findByText("Somewhere else")).toBeTruthy();
});

it("needs closing notes when there is no checklist", async () => {
  const calls = answering({ ...audit, type: 2, checklistName: null, questions: [] });
  expect(screen.queryByRole("button", { name: "Save answers" })).toBeNull();
  await press("Submit"); await confirm("Submit");
  expect(await (await inDialog()).findByText("Write closing notes, because this audit has no checklist")).toBeTruthy();
  expect(writes(calls)).toEqual([]);
});

it("does not offer the auditors for an action of their own audit", async () => {
  const calls = open([...auditKeys, ...shared]);
  await userEvent.click(await screen.findByRole("tab", { name: "Actions" })); await press("Give an action");
  await userEvent.click(await screen.findByRole("combobox", { name: /^Responsible person/ }));
  expect(await screen.findByRole("option", { name: "Yaw Example" })).toBeTruthy(); expect(screen.queryByRole("option", { name: /Kofi|Esi/ })).toBeNull();
  expect(calls.some((call) => call.path.endsWith("/actions/of-audit/one"))).toBe(true);
});

it("records a finding from an answer of the audit", async () => {
  const calls = open([...auditKeys, ...shared]);
  await press("Add a finding from question 1"); await fill(/^Title/, "Mixed waste"); await fill(/^Description/, "Paper with glass");
  await userEvent.click(await screen.findByRole("combobox", { name: /^Type/ })); await userEvent.click(await screen.findByRole("option", { name: "Remark" }));
  await confirm("Add finding");
  expect(await written(calls)).toMatchObject({ to: "POST /findings", body: { inspectionId: "one", questionId: "sorted", version: 4 } });
});

it("opens the audit behind an action, not an inspection", async () => {
  const action = { id: "act", number: "ACT-2026-0002", title: "Sort it", status: 0, dueDate: "2026-12-20", overdue: false, responsibleId: "yaw", responsible: "Yaw Example", findingId: null, reportId: null, site: "Main plant", inspectionId: "one", inspectionKind: 1, inspectionNumber: "EHA-2026-0001", inspectionTitle: "Waste audit", inspectionStatus: 2,
    givenAt: "2026-12-10T10:00:00Z", version: 0, isMine: false, seesRecord: true, mayCheck: true, comments: [], files: [], history: [] };
  settingsBackend(["CanViewAllEhsAudits"], answer({ "GET /actions/act": action })); mount("/ehs/actions/act", "/ehs/actions/:id", <OneAction />);
  expect((await screen.findByRole("link", { name: "EHA-2026-0001" })).getAttribute("href")).toBe("/ehs/audits/one");
});

it("asks for a reason when the lead or a day changes, and never makes an audit without a checklist internal", () => {
  const day = (date: Date) => date.toISOString().slice(0, 10), of = (value: string) => ({ value, label: value }), at = (value: string) => new Date(`${value}T00:00:00Z`);
  const before = { version: 1, inspectorId: "kofi", plannedFrom: "2026-12-20", dueDate: "2026-12-22", hasChecklist: false };
  const values = { title: "Audit", type: of("2"), standard: "", scope: "Waste", checklist: null, sites: [of("site")], lead: of("kofi"), team: [], plannedFrom: at("2026-12-20"), dueDate: at("2026-12-22"), outsiders: "", notes: "", reason: "" };
  const good = (change: object, was: typeof before | null = before) => auditFormSchema(was, day).safeParse({ ...values, ...change }).success;
  expect([good({}), good({ lead: of("esi") }), good({ plannedFrom: at("2026-12-21") }), good({ dueDate: at("2026-12-23") }), good({ dueDate: at("2026-12-23"), reason: "Later" })]).toEqual([true, false, false, false, true]);
  expect([good({ type: of("0") }), good({ type: of("0") }, { ...before, hasChecklist: true }), good({ type: of("0") }, null), good({}, null), good({ dueDate: at("2026-12-19") }, null)]).toEqual([false, true, false, true, false]);
  expect([good({ outsiders: "Ama, Labs\nKojo" }), good({ outsiders: ", Labs" })]).toEqual([true, false]);
});

it("reads auditors from outside line by line", () => {
  const typed = "Ama Example, Labs, Accra\n\n Kojo ";
  expect(outsidersOf(typed)).toEqual([{ name: "Ama Example", organisation: "Labs, Accra" }, { name: "Kojo", organisation: null }]);
  expect(outsiderLines(outsidersOf(typed))).toBe("Ama Example, Labs, Accra\nKojo");
});

it("lists the closing of an audit in the approvals", () => {
  expect(directDocument("EhsAuditClosure")?.page("one", null)).toBe("/ehs/audits/one");
  expect(stagedDirectDocuments.some((item) => item.value === "EhsAuditClosure")).toBe(true);
  expect(withoutWorkflow("EhsAuditClosure")).toContain("never closes");
});
