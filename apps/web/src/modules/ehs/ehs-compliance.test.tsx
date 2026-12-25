// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { forgetSession } from "@/test/backend";
import { settingsBackend, type SettingsCall } from "@/modules/settings-support/testing";
import { notificationLabel, notificationLink } from "@/shared/notifications/notification-types";
import Regulations from "@/pages/(workspace)/ehs/regulations/page";
import OneRegulation from "@/pages/(workspace)/ehs/regulations/[id]/page";
import Licences from "@/pages/(workspace)/ehs/licences/page";
import OneLicence from "@/pages/(workspace)/ehs/licences/[id]/page";
import OneAction from "@/pages/(workspace)/ehs/actions/[id]/page";
import { lastDayOf } from "./components/compliance-badges";
import { checkFormSchema, termFormSchema } from "./schemas/compliance-schema";
import { mount } from "./testing";

afterEach(() => { cleanup(); forgetSession(); });
const site = { id: "site", name: "Main plant" }, fire = { id: "fire", name: "Fire safety", active: true }, old = { id: "old", name: "Old type", active: false }, service = { id: "service", name: "Fire service", active: true };
const people = [{ id: "kofi", name: "Kofi Worker", department: "Stores" }];
const file = { id: "scan", name: "certificate.pdf", size: 10, showsInjury: false, addedBy: "Ada Mensah", addedAt: "2026-12-01T10:00:00Z" };
const regulationLine = { id: "one", reference: "ACT-1", title: "Fire act", types: [{ id: "fire", name: "Fire safety" }], governingBody: { id: "service", name: "Fire service" }, sites: [], responsibleId: "kofi", responsible: "Kofi Worker", status: 1, lastChecked: "2026-11-01", nextCheck: "2026-12-20", checkDue: true, ended: false };
const check = { id: "c1", day: "2026-11-01", result: 0, comment: "All in place", nextCheck: "2026-12-20", by: "Ada Mensah", at: "2026-11-01T10:00:00Z", mayAddFiles: false, files: [file] };
const regulation = { ...regulationLine, requirements: "Extinguishers in every hall", notes: null, endedAt: null, expiredLicences: [], used: true, version: 4, assessments: [check], files: [] };
const licenceLine = { id: "lic", name: "Fire certificate", regulation: { id: "one", name: "ACT-1 · Fire act" }, issuedBy: { id: "service", name: "Fire service" }, sites: [site], responsibleId: "kofi", responsible: "Kofi Worker", status: 2, documentNumber: "FC-1", startsOn: null, endsOn: "2027-01-31", renewalAppliedOn: null, ended: false };
const term = { id: "t1", documentNumber: "FC-1", firstDay: "2026-02-01", lastDay: "2027-01-31", current: true, gapDaysBefore: 3, recordedBy: "Ada Mensah", recordedAt: "2026-02-01T10:00:00Z", withdrawnAt: null, withdrawnBy: null, withdrawReason: null, files: [] };
const licence = { ...licenceLine, notes: null, renewalNote: null, endedAt: null, used: true, version: 7, terms: [term, { ...term, id: "t0", documentNumber: "FC-0", current: false, gapDaysBefore: 0, withdrawnAt: "2026-02-02T10:00:00Z", withdrawnBy: "Ada Mensah", withdrawReason: "Wrong year" }] };
const regulationKeys = ["CanCreateEhsRegulation", "CanEditEhsRegulation", "CanDeleteEhsRegulation", "CanAssessEhsRegulation"], licenceKeys = ["CanCreateEhsLicence", "CanEditEhsLicence", "CanDeleteEhsLicence", "CanRenewEhsLicence", "CanWithdrawEhsLicenceTerm"];
const pageOf = (rows: unknown[]) => ({ data: rows, pageIndex: 1, pageCount: 1, totalRecordCount: rows.length });

const answer = (extra: Record<string, unknown> = {}) => (request: Request) => {
  const path = new URL(request.url).pathname.replace("/api/v1/ehs", ""), given = extra[`${request.method} ${path}`];
  if (given instanceof Response) return given.clone();
  if (given !== undefined) return Response.json(given);
  if (path === "/regulations/options") return Response.json({ sites: [site], types: [fire, old], governingBodies: [service], people });
  if (path === "/licences/options") return Response.json({ sites: [site], governingBodies: [service], regulations: [{ id: "one", name: "ACT-1 · Fire act" }], people });
  if (path === "/regulations") return request.method === "GET" ? Response.json(pageOf([regulationLine])) : Response.json("new");
  if (path === "/licences") return request.method === "GET" ? Response.json(pageOf([licenceLine])) : Response.json("new");
  if (path === "/actions/people") return Response.json(people);
  if (path.startsWith("/actions/of-")) return Response.json([]);
  return request.method === "GET" ? new Response(null, { status: 404 }) : new Response(null, { status: 204 });
};
const openRegulation = (keys: string[], shown: object = regulation, tab = "", extra = {}) => { const calls = settingsBackend(["CanViewEhsRegulations", ...keys], answer({ "GET /regulations/one": shown, ...extra })); mount(`/ehs/regulations/one${tab}`, "/ehs/regulations/:id", <OneRegulation />); return calls; };
const openLicence = (keys: string[], shown: object = licence, tab = "", extra = {}) => { const calls = settingsBackend(["CanViewEhsLicences", ...keys], answer({ "GET /licences/lic": shown, ...extra })); mount(`/ehs/licences/lic${tab}`, "/ehs/licences/:id", <OneLicence />); return calls; };
const press = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const inDialog = async () => within(await screen.findByRole("dialog"));
const confirm = async (name: string) => { await userEvent.click((await inDialog()).getByRole("button", { name })); };
const fill = async (label: RegExp, value: string) => { fireEvent.change(await screen.findByLabelText(label), { target: { value } }); };
const reason = async (value: string) => { fireEvent.change((await inDialog()).getByRole("textbox"), { target: { value } }); };
const writes = (calls: SettingsCall[]) => calls.filter((call) => call.method !== "GET");
const written = async (calls: SettingsCall[], place = 0) => { await waitFor(() => expect(writes(calls).length).toBeGreaterThan(place)); const call = writes(calls)[place]; return { to: `${call?.method} ${call?.path.replace("/api/v1/ehs", "")}`, body: call?.body ? JSON.parse(call.body) as unknown : null }; };
const offered = (names: readonly string[]) => names.filter((name) => screen.queryByRole("button", { name }));

it("lists regulations in force with what is due, and adds only with the key", async () => {
  const calls = settingsBackend(["CanViewEhsRegulations"], answer());
  mount("/ehs/regulations", "/ehs/regulations", <Regulations />);
  expect(await screen.findByText("Fire act")).toBeTruthy(); expect(screen.getByText("Check due")).toBeTruthy(); expect(screen.getByText("All sites")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "New regulation" })).toBeNull();
  const list = calls.find((call) => call.path === "/api/v1/ehs/regulations");
  expect(new URLSearchParams(list?.query).get("ended")).toBe("false"); expect([list?.module, list?.subModule]).toEqual(["EHS", "Regulations"]);
  await userEvent.click(await screen.findByRole("switch", { name: /Only due for a check/ }));
  await waitFor(() => expect(calls.some((call) => new URLSearchParams(call.query).get("checkDue") === "true")).toBe(true));
});

it("lists licences in the order of the server, with the last day", async () => {
  settingsBackend(["CanViewEhsLicences"], answer({ "GET /licences": pageOf([{ ...licenceLine, id: "gone", name: "Zinc permit", status: 3, endsOn: "2026-01-31" }, licenceLine, { ...licenceLine, id: "open", name: "Air permit", status: 1, endsOn: null, renewalAppliedOn: "2026-12-01" }]) }));
  mount("/ehs/licences", "/ehs/licences", <Licences />);
  await screen.findByText("Zinc permit");
  expect(screen.getAllByRole("row").slice(1).map((row) => within(row).getAllByRole("cell")[0]?.textContent)).toEqual(["Zinc permit", "Fire certificate", "Air permit"]);
  for (const words of ["Expired", "Ends soon", "Does not run out", "Renewal applied for"]) expect(screen.getByText(words)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "New licence" })).toBeNull();
});

it("asks for what a new regulation needs", async () => {
  const calls = settingsBackend(["CanViewEhsRegulations", "CanCreateEhsRegulation"], answer());
  mount("/ehs/regulations", "/ehs/regulations", <Regulations />);
  await press("New regulation");
  await waitFor(async () => expect((await inDialog()).getByRole("button", { name: "Add regulation" })).toHaveProperty("disabled", false));
  await confirm("Add regulation");
  const dialog = await inDialog();
  for (const text of ["Give the regulation a title", "Enter the reference", "Choose at least one type", "Choose who looks after it"]) expect(await dialog.findByText(text)).toBeTruthy();
  expect(writes(calls)).toEqual([]);
});

it("changes a regulation with everything it has, and the version that was read", async () => {
  const calls = openRegulation(["CanEditEhsRegulation"], { ...regulation, types: [{ id: "old", name: "Old type" }] });
  await press("Edit"); await fill(/^Title/, "Fire act, new text");
  await waitFor(async () => expect((await inDialog()).getByRole("button", { name: "Save regulation" })).toHaveProperty("disabled", false));
  await confirm("Save regulation");
  expect(await written(calls)).toEqual({ to: "PUT /regulations/one", body: { title: "Fire act, new text", reference: "ACT-1", typeIds: ["old"], governingBodyId: "service", requirements: "Extinguishers in every hall", siteIds: [], responsibleId: "kofi", notes: null, version: 4 } });
});

it("offers each step on a regulation only with its own key", async () => {
  const steps = ["Delete", "End", "Edit", "Put back in force", "Record a check"];
  const cases = [[{ ...regulation, used: false }, "CanDeleteEhsRegulation", ["Delete"]], [regulation, "CanEditEhsRegulation", ["End", "Edit"]], [{ ...regulation, ended: true }, "CanEditEhsRegulation", ["Put back in force"]], [regulation, "CanAssessEhsRegulation", ["Record a check"]]] as const;
  for (const [shown, key, buttons] of cases) {
    openRegulation([key], shown); await screen.findByRole("heading", { name: "Fire act" }); expect(offered(steps)).toEqual(buttons); cleanup();
    openRegulation([...licenceKeys, ...regulationKeys.filter((other) => other !== key)], shown); await screen.findByRole("heading", { name: "Fire act" });
    for (const button of buttons) expect(screen.queryByRole("button", { name: button })).toBeNull();
    cleanup();
  }
  // Used records are ended, and one that ended takes nothing new.
  openRegulation(regulationKeys, { ...regulation, ended: true }); await screen.findByRole("heading", { name: "Fire act" }); expect(offered(steps)).toEqual(["Put back in force"]);
});

it("records a check and never offers to change one", async () => {
  const today = new Date(2026, 11, 25), schema = checkFormSchema(new Date(2026, 10, 1), today), good = { day: today, result: { value: "0", label: "" }, comment: "", nextCheck: new Date(2027, 11, 25), files: [] };
  const problems = (change: object) => schema.safeParse({ ...good, ...change }).error?.issues.map((issue) => issue.message) ?? [];
  expect(problems({})).toEqual([]);
  expect(problems({ result: { value: "1", label: "" } })).toEqual(["Say what is missing"]); expect(problems({ day: new Date(2026, 11, 26) })).toEqual(["Choose today or an earlier day"]);
  expect(problems({ day: new Date(2026, 9, 31) })).toEqual(["A new check cannot be older than the last one"]); expect(problems({ nextCheck: today })).toEqual(["Choose a day after the check"]);
  openRegulation([...regulationKeys, "CanAddEhsFile", "CanRemoveEhsFile"], regulation, "?tab=checks");
  expect(await screen.findByText("All in place")).toBeTruthy();
  expect(offered(["Remove certificate.pdf", "Add files"])).toEqual([]);
  cleanup();
  openRegulation(["CanAddEhsFile", "CanRemoveEhsFile"], { ...regulation, assessments: [{ ...check, mayAddFiles: true }] }, "?tab=checks");
  await screen.findByText("All in place"); expect(offered(["Remove certificate.pdf", "Add files"])).toEqual(["Add files"]);
});

it("shows licences of a regulation, and which ran out, only to people who may see licences", async () => {
  const shown = { ...regulation, status: 4, expiredLicences: ["Fire certificate"] };
  const calls = openRegulation([], { ...shown, expiredLicences: [] });
  expect(await screen.findByText("Not compliant: licence expired")).toBeTruthy(); expect(screen.queryByRole("tab", { name: "Licences" })).toBeNull(); expect(screen.getAllByRole("tab")).toHaveLength(5);
  expect(calls.every((call) => !call.path.includes("licences"))).toBe(true);
  cleanup();
  const more = openRegulation(["CanViewEhsLicences", "CanCreateEhsLicence"], shown, "?tab=licences");
  expect(await screen.findByText("Ran out: Fire certificate")).toBeTruthy(); expect(await screen.findByText("FC-1")).toBeTruthy(); expect(screen.getByRole("button", { name: "New licence" })).toBeTruthy();
  expect(new URLSearchParams(more.find((call) => call.path === "/api/v1/ehs/licences")?.query).get("regulationId")).toBe("one");
});

it("sends every step on a regulation with its reason and version", async () => {
  const ends = openRegulation(regulationKeys); await press("End"); await reason("Replaced"); await confirm("End regulation");
  expect(await written(ends)).toEqual({ to: "PUT /regulations/one/end", body: { reason: "Replaced", version: 4 } }); cleanup();
  const back = openRegulation(regulationKeys, { ...regulation, ended: true }); await press("Put back in force"); await reason("Still applies"); await confirm("Put back in force");
  expect(await written(back)).toEqual({ to: "PUT /regulations/one/resume", body: { reason: "Still applies", version: 4 } }); cleanup();
  const gone = openRegulation(regulationKeys, { ...regulation, used: false }); await press("Delete"); await confirm("Delete");
  expect((await written(gone)).to).toBe("DELETE /regulations/one"); expect(writes(gone)[0]?.query).toBe("?version=4"); expect(await screen.findByText("Somewhere else")).toBeTruthy();
});

it("offers each step on a licence only with its own key", async () => {
  const steps = ["Delete", "End", "Edit", "Needed again", "Not applied for", "Renewal applied for", "Record renewal", "Record first term"];
  const cases = [[{ ...licence, used: false, terms: [], status: 0 }, "CanDeleteEhsLicence", ["Delete"]], [licence, "CanEditEhsLicence", ["End", "Edit"]], [{ ...licence, ended: true }, "CanEditEhsLicence", ["Needed again"]],
    [licence, "CanRenewEhsLicence", ["Renewal applied for", "Record renewal"]], [{ ...licence, renewalAppliedOn: "2026-12-01" }, "CanRenewEhsLicence", ["Not applied for", "Record renewal"]], [{ ...licence, terms: [], status: 0 }, "CanRenewEhsLicence", ["Record first term"]]] as const;
  for (const [shown, key, buttons] of cases) {
    openLicence([key], shown); await screen.findByRole("heading", { name: "Fire certificate" }); expect(offered(steps)).toEqual(buttons); cleanup();
    openLicence([...regulationKeys, ...licenceKeys.filter((other) => other !== key)], shown); await screen.findByRole("heading", { name: "Fire certificate" });
    for (const button of buttons) expect(screen.queryByRole("button", { name: button })).toBeNull();
    cleanup();
  }
});

it("keeps withdrawn terms visible, shows a gap, and withdraws with a reason", async () => {
  const calls = openLicence(licenceKeys, licence, "?tab=terms");
  expect(await screen.findByText("3 days without a licence before this term.")).toBeTruthy(); expect(screen.getByText(/Wrong year/)).toBeTruthy(); expect(screen.getByText("Counts today")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Withdraw FC-0" })).toBeNull();
  await press("Withdraw FC-1"); await reason("Wrong number"); await confirm("Withdraw");
  expect(await written(calls)).toEqual({ to: "PUT /licences/lic/terms/t1/withdraw", body: { reason: "Wrong number", version: 7 } });
  cleanup(); openLicence(["CanRenewEhsLicence"], licence, "?tab=terms"); await screen.findByText("Counts today"); expect(screen.queryByRole("button", { name: /Withdraw/ })).toBeNull();
});

it("starts a renewal the day after the last term and says when it was refused", async () => {
  const overlap = Response.json({ type: "Ehs.TermOverlap", title: "Ehs.TermOverlap", detail: "It overlaps with FC-1.", errors: [{ code: "Ehs.TermOverlap", description: "It overlaps with FC-1." }] }, { status: 409 });
  const calls = openLicence(licenceKeys, licence, "", { "POST /licences/lic/terms": overlap });
  await press("Record renewal"); await confirm("Record term"); expect(await (await inDialog()).findByText("Enter the number of the document")).toBeTruthy();
  await fill(/^Document number/, "FC-2"); await confirm("Record term");
  expect(await written(calls)).toEqual({ to: "POST /licences/lic/terms", body: { documentNumber: "FC-2", firstDay: "2027-02-01", lastDay: null, version: 7 } });
  expect(await screen.findByText("It overlaps with FC-1.")).toBeTruthy(); expect(screen.getByLabelText(/^Document number/)).toHaveProperty("value", "FC-2");
  expect(termFormSchema.safeParse({ documentNumber: "1", firstDay: new Date(2027, 1, 2), lastDay: new Date(2027, 1, 1), files: [] }).error?.issues[0]?.message).toBe("The last day cannot be before the first");
});

it("saves a term once when its file is refused, and sends only the file again", async () => {
  let refuse = true;
  const calls = settingsBackend(["CanViewEhsLicences", "CanRenewEhsLicence", "CanAddEhsFile"], (request) => {
    const path = new URL(request.url).pathname;
    if (path === "/api/v1/ehs/licences/lic/terms") return Response.json("t2");
    if (path !== "/api/v1/ehs/files/LicenceTerm/t2") return answer({ "GET /licences/lic": licence })(request);
    const refused = refuse; refuse = false;
    return refused ? Response.json({ title: "Ehs.File", detail: "Storage is away.", errors: [{ code: "Ehs.File", description: "Storage is away." }] }, { status: 400 }) : Response.json({ ...file });
  });
  mount("/ehs/licences/lic", "/ehs/licences/:id", <OneLicence />);
  await press("Record renewal"); await fill(/^Document number/, "FC-2");
  const input = await waitFor(() => { const found = screen.getByRole("dialog").querySelector<HTMLInputElement>("input[type=file]"); if (!found) throw new Error("There is no field for files."); return found; });
  await userEvent.upload(input, new File(["%PDF-1.4"], "new.pdf", { type: "application/pdf" }));
  await confirm("Record term"); expect(await screen.findByText(/The term is saved, but not every file/)).toBeTruthy();
  await confirm("Add files"); await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(writes(calls).map((call) => call.path.split("/ehs/")[1])).toEqual(["licences/lic/terms", "files/LicenceTerm/t2", "files/LicenceTerm/t2"]);
});

it("notes that a renewal was applied for, and takes it back", async () => {
  const calls = openLicence(licenceKeys); await press("Renewal applied for"); await fill(/^Note/, "By post"); await confirm("Save");
  const sent = await written(calls); expect(sent.to).toBe("PUT /licences/lic/renewal-applied"); expect(sent.body).toMatchObject({ note: "By post", version: 7 }); cleanup();
  const back = openLicence(licenceKeys, { ...licence, renewalAppliedOn: "2026-12-01", renewalNote: "By post" }); await press("Not applied for"); await confirm("Take back");
  expect(await written(back)).toEqual({ to: "PUT /licences/lic/renewal-applied", body: { day: null, note: null, version: 7 } });
});

it("opens actions of a regulation and a licence at their own address, without findings", async () => {
  const calls = openRegulation(["CanCreateEhsAction"], regulation, "?tab=actions");
  await press("Give an action"); expect((await inDialog()).queryByText("For a finding")).toBeNull();
  expect(calls.map((call) => call.path)).toContain("/api/v1/ehs/actions/of-regulation/one"); expect(calls.some((call) => call.path.includes("findings"))).toBe(false);
  cleanup(); openRegulation(["CanCreateEhsAction"], { ...regulation, ended: true }, "?tab=actions"); await screen.findByText("No actions are given yet."); expect(screen.queryByRole("button", { name: "Give an action" })).toBeNull();
  cleanup(); const other = openLicence([], licence, "?tab=actions"); await screen.findByText("No actions are given yet."); expect(other.map((call) => call.path)).toContain("/api/v1/ehs/actions/of-licence/lic");
});

it("links an action to its licence only for people who may open that, and locks it when the licence ended", async () => {
  const action = { id: "a", number: "ACT-2026-0001", title: "Collect the papers", status: 0, dueDate: "2026-12-30", overdue: false, responsibleId: "ada", responsible: "Ada Mensah", findingId: null, reportId: null, reportKind: null, reportNumber: null, reportTitle: null, reportStatus: null, site: "all sites",
    inspectionId: null, licenceId: "lic", licenceName: "Fire certificate", recordEnded: false, description: null, finding: null, givenBy: "Kofi Worker", givenAt: "2026-12-20T10:00:00Z", doneAt: null, closedAt: null, closedBy: null, version: 1, isMine: true, seesRecord: true, mayCheck: false, comments: [], files: [], history: [] };
  const open = (shown: object) => { settingsBackend(["CanViewOwnEhsWork", "CanViewEhsLicences"], answer({ "GET /actions/a": shown })); mount("/ehs/actions/a", "/ehs/actions/:id", <OneAction />); };
  open(action); expect((await screen.findByRole("link", { name: "Fire certificate" })).getAttribute("href")).toBe("/ehs/licences/lic"); expect(screen.getByRole("button", { name: "Start" })).toBeTruthy(); cleanup();
  open({ ...action, seesRecord: false }); expect(await screen.findByText("Fire certificate")).toBeTruthy(); expect(screen.queryByRole("link", { name: "Fire certificate" })).toBeNull(); cleanup();
  open({ ...action, recordEnded: true }); await screen.findByText("Fire certificate"); expect(offered(["Start", "Done", "Comment"])).toEqual([]);
});

it("says the last day in words, and opens the lists from their alerts", () => {
  expect(lastDayOf({ status: 0, startsOn: null, endsOn: null })).toBe("–"); expect(lastDayOf({ status: 1, startsOn: null, endsOn: null })).toBe("Does not run out"); expect(lastDayOf({ status: 4, startsOn: "2027-01-01", endsOn: null })).toMatch(/^Starts /);
  expect([211, 212].map((kind) => [notificationLabel(kind), notificationLink(kind)])).toEqual([["Licence ends or ended", "/ehs/licences"], ["Regulation is due for a check", "/ehs/regulations"]]);
});
