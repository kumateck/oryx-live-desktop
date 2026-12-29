// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { contractFormSchema, usualEnd } from "@/modules/employment-contracts/contract-dialog";
import { ownLeaveFormSchema } from "@/modules/my-leave/request-dialog";
import { candidateFormSchema, offerSchema } from "@/modules/recruitment/candidate-dialogs";
import { candidateSteps } from "@/modules/recruitment/candidate-page";
import { modules } from "@/modules/registry";
import { routeAccessPolicy } from "@/modules/registry-model";
import { caseSteps } from "@/modules/staff-cases/case-page";
import { decisionSchema } from "@/modules/staff-cases/step-dialogs";
import { ApiProvider } from "@/shared/api/api-provider";
import { canAccess } from "@/shared/auth/access";
import { SessionProvider } from "@/shared/auth/session-provider";
import { ContractKind } from "@/shared/hr/contracts-api";
import { monthsAfter, sentMoment } from "@/shared/hr/hr-records";
import { leaverSchema } from "@/shared/hr/leavers-api";
import { CandidateStage, VacancyStatus } from "@/shared/hr/recruitment-api";
import { CaseOutcome, CaseStatus } from "@/shared/hr/staff-cases-api";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import ContractRoute from "../../pages/(workspace)/hr/employment-contracts/[id]/page";
import ContractsRoute from "../../pages/(workspace)/hr/employment-contracts/page";
import LeaverRoute from "../../pages/(workspace)/hr/leavers/[id]/page";
import LeaversRoute from "../../pages/(workspace)/hr/leavers/page";
import VacancyRoute from "../../pages/(workspace)/hr/recruitment/[id]/page";
import CandidateRoute from "../../pages/(workspace)/hr/recruitment/candidates/[id]/page";
import RecruitmentRoute from "../../pages/(workspace)/hr/recruitment/page";
import CaseRoute from "../../pages/(workspace)/hr/staff-cases/[id]/page";
import CasesRoute from "../../pages/(workspace)/hr/staff-cases/page";
import MyLeaveRoute from "../../pages/(workspace)/my-leave/page";
import RulesRoute from "../../pages/(workspace)/settings/employment-rules/page";
import ChecklistRoute from "../../pages/(workspace)/settings/leaver-checklist/page";
import { completionBlock } from "./leaver-page";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const rules = { probationMonths: 6, fixedTermMonths: 12, temporaryMonths: 3, temporaryLimitMonths: 6, reminderDays: 30, noticeDays: 30 };
const person = { employeeId: "ama", employeeName: "Ama Mensah", staffNumber: "E-01", department: "Production", designation: "Operator" };
const contractRow = { ...person, kind: 1, startDate: "2026-01-01T00:00:00Z", endDate: "2026-12-31T00:00:00Z", probationEndDate: "2026-12-20T00:00:00Z", confirmedOn: null, attention: 2, attentionDate: "2026-12-31T00:00:00Z" };
const contractFile = { ...contractRow, dateEmployed: "2026-01-01T00:00:00Z", status: 0, rules, history: [{ id: "h1", date: "2026-01-01T00:00:00Z", what: "Department", from: "Stores", to: "Production", recordedBy: "HR Officer" }],
  contracts: [{ id: "k1", kind: 1, startDate: "2026-01-01T00:00:00Z", endDate: "2026-12-31T00:00:00Z", probationEndDate: "2026-12-20T00:00:00Z", confirmedOn: null, confirmedBy: null, closedOn: null, note: null }] };
const details = { reason: 0, noticeDate: "2020-01-01T00:00:00Z", note: "New job abroad", leaveLeft: 4, leaveDaysToPay: 4, finalPayNote: null, closedBy: null, closedAt: null, cancelReason: null };
const item = { id: "i1", name: "Laptop returned", department: "IT", clearedAt: "2020-01-20T10:00:00Z", clearedBy: "Kofi Asante", note: null, isMine: true };
const leaver = { id: "l1", ...person, lastDay: "2020-01-31T00:00:00Z", status: 0, items: 1, cleared: 1, checklist: [item], details };
const vacancy = { id: "v1", designation: "Machine operator", department: "Production", positions: 2, hired: 0, candidates: 1, description: "Runs the press", qualification: "Two years", educationalQualification: "HND", closingDate: null, neededBy: "2027-01-31T00:00:00Z", status: 0, closeReason: null, createdAt: "2026-12-01T00:00:00Z" };
const candidate = { id: "c1", vacancyId: "v1", name: "Esi Boateng", email: "esi@example.test", phoneNumber: null, source: null, stage: 4, interviewAt: null, score: null, createdAt: "2026-12-01T00:00:00Z", vacancyName: "Machine operator", vacancyStatus: 0, summary: null, interviewPlace: null, closeReason: null, invitedAt: null, notes: [], offer: null };
const staffCase = { id: "s1", kind: 0, ...person, title: "Left the line", details: "Walked off during a run", status: 2, outcome: 2, happenedOn: "2026-12-01T00:00:00Z", hearingAt: null, hearingPlace: null, openedBy: "HR Officer", createdAt: "2026-12-01T09:00:00Z", outcomeReason: "Not disputed", outcomeFrom: null, outcomeUntil: "2027-06-01T00:00:00Z",
  decidedBy: "HR Officer", decidedAt: "2026-12-02T09:00:00Z", decidedByMe: false, appealReason: null, appealedAt: null, appealOutcome: null, appealAnswer: null, appealDecidedBy: null, appealDecidedAt: null, notes: [] };
const balance = { employeeId: "ama", employeeName: "Ama Mensah", staffNumber: "E-01", department: null, designation: null, year: 2026, daysPerYear: 15, allowed: 15, used: 5, waiting: 5, closed: 0, balance: 10, confirmed: true };
const leave = (id: string, status: number, startDate: string) => ({ id, leaveType: "Annual", category: 0, startDate, endDate: startDate, status, days: 1 });
const mine = { isEmployee: true, statement: { balance, yearStart: "2026-01-01T00:00:00Z", yearEnd: "2026-12-31T00:00:00Z", carriedLeft: 0, carriedUntil: null, years: [2026], entitlementId: null, lines: [] }, requests: [leave("r1", 0, "2027-03-01T00:00:00Z"), leave("r2", 1, "2027-04-01T00:00:00Z")] };

const routes = [["/contracts", <ContractsRoute />], ["/contracts/:id", <ContractRoute />], ["/rules", <RulesRoute />], ["/leavers", <LeaversRoute />], ["/leavers/:id", <LeaverRoute />], ["/checklist", <ChecklistRoute />], ["/vacancies", <RecruitmentRoute />], ["/vacancies/:id", <VacancyRoute />],
  ["/candidates/:id", <CandidateRoute />], ["/cases", <CasesRoute />], ["/cases/:id", <CaseRoute />], ["/my-leave", <MyLeaveRoute />], ["*", <p>Elsewhere</p>]] as const;
function open(address: string, permissions: string[], changes: Record<string, object> = {}) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const writes: { call: string; body: string }[] = [], reads: string[] = [];
  const session = backend.fetcher.getMockImplementation();
  const page = (row: object) => ({ data: [row], pageIndex: 1, totalRecordCount: 1 });
  const answers: Record<string, object> = {
    "employment-contract": page(contractRow), "employment-contract/employee/ama": contractFile, "employment-contract/rules": rules, leaver: page(leaver), "leaver/l1": leaver,
    "leaver/checklist": { items: [{ name: "Laptop returned", departmentId: "d1", department: "IT" }, { name: "Keys returned", departmentId: null, department: null }], departments: [{ id: "d1", name: "IT" }] },
    "recruitment/vacancies": page(vacancy), "recruitment/vacancies/v1": vacancy, "recruitment/vacancies/v1/candidates": [candidate], "recruitment/candidates/c1": candidate, "staff-case": page(staffCase), "staff-case/s1": staffCase, "my-leave": mine, ...changes,
  };
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method !== "GET") { writes.push({ call: `${input.method} ${path}`, body: await input.clone().text() }); return new Response(null, { status: 204 }); }
    reads.push(path);
    const answer = answers[path.replace("/api/v1/", "")];
    return answer ? Response.json(answer) : new Response(null, { status: 404 });
  });
  const router = createMemoryRouter(routes.map(([path, element]) => ({ path, element: <PageSearchProvider>{element}</PageSearchProvider> })), { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { writes, reads };
}
const dialog = () => screen.findByRole("dialog");

it.each([["/hr/employment-contracts", ["CanViewEmploymentContracts"]], ["/hr/employment-contracts/ama", ["CanViewEmploymentContracts"]], ["/settings/employment-rules", ["CanViewEmploymentRules"]], ["/hr/leavers", ["CanViewLeavers"]], ["/hr/leavers/l1", ["CanViewLeavers"]],
  ["/settings/leaver-checklist", ["CanViewLeaverChecklist"]], ["/hr/recruitment", ["CanViewVacancies"]], ["/hr/recruitment/candidates/c1", ["CanViewVacancies", "CanViewCandidates"]], ["/hr/staff-cases", ["CanViewStaffCases"]], ["/hr/staff-cases/s1", ["CanViewStaffCases"]]])("opens %s only with its own keys", (path, keys) => {
  const rule = routeAccessPolicy(modules, path);
  if (!rule) throw new Error("No access rule");
  expect(canAccess(rule.access, { state: "authenticated", permissions: new Set(keys) })).toBe(true);
  expect(canAccess(rule.access, { state: "authenticated", permissions: new Set(["CanViewActiveEmployee", "CanViewEmployeePrivateDetails", "CanUpdateEmployeeInfo", "CanRegisterEmployee", ...keys.slice(0, -1)]) })).toBe(false);
});

it.each([["/leavers", "CanViewLeavers", "Ama Mensah", "Someone is leaving"], ["/vacancies", "CanViewVacancies", "Machine operator", "Open a vacancy"], ["/cases", "CanViewStaffCases", "Left the line", "Open a case"], ["/checklist", "CanViewLeaverChecklist", "Laptop returned", "Add line"]])("shows %s to a viewer without a way to add", async (path, key, shown, action) => {
  open(path, [key]);
  expect(await screen.findByText(shown)).toBeTruthy();
  expect(screen.queryByRole("button", { name: action })).toBeNull();
});

it.each([["/contracts/ama", "CanViewEmploymentContracts", "Contract actions", "Job history"], ["/leavers/l1", "CanViewLeavers", "Leaver actions", "Checklist"], ["/cases/s1", "CanViewStaffCases", "Case actions", "What happened"]])("offers no steps on %s to someone who can only view", async (path, key, menu, shown) => {
  open(path, [key]);
  expect(await screen.findByRole("heading", { name: shown })).toBeTruthy();
  expect(screen.queryByRole("button", { name: menu })).toBeNull();
});

it("confirms a probation with only that key, and leaves out the contract steps", async () => {
  const { writes } = open("/contracts/ama", ["CanViewEmploymentContracts", "CanConfirmProbation"]);
  await openMenu("Contract actions");
  expect(screen.queryByRole("menuitem", { name: "New contract" })).toBeNull();
  fireEvent.click(screen.getByRole("menuitem", { name: "Confirm employee" }));
  fireEvent.click(within(await dialog()).getByRole("button", { name: "Confirm employee" }));
  await waitFor(() => expect(writes[0]?.call).toBe("PUT /api/v1/employment-contract/k1/confirm"));
});

it("fills a contract from the company's usual lengths and checks the dates", () => {
  const start = new Date(2026, 0, 31);
  expect(monthsAfter(start, 1)).toEqual(new Date(2026, 1, 28));
  expect(usualEnd(ContractKind.FixedTerm, new Date(2026, 0, 1), rules)).toEqual(new Date(2026, 11, 31));
  expect(usualEnd(ContractKind.Permanent, start, rules)).toBeNull();
  const values = { kind: "1", start, end: null, probation: null, note: "" };
  expect(contractFormSchema.safeParse(values).success).toBe(false);
  expect(contractFormSchema.safeParse({ ...values, end: new Date(2026, 0, 1) }).success).toBe(false);
  expect(contractFormSchema.safeParse({ ...values, end: new Date(2026, 5, 1) }).success).toBe(true);
  expect(contractFormSchema.safeParse({ ...values, kind: "0" }).success).toBe(true);
});

it("says what still holds up a leaver, and hides private details from a department", async () => {
  const parsed = leaverSchema.parse(leaver), now = new Date(2020, 1, 1);
  expect(completionBlock(parsed, now)).toBeNull();
  expect(completionBlock(leaverSchema.parse({ ...leaver, checklist: [{ ...item, clearedAt: null, notApplicable: true }] }), now)).toBeNull();
  expect(completionBlock(parsed, new Date(2020, 0, 30))).toContain("their last day");
  expect(completionBlock(leaverSchema.parse({ ...leaver, checklist: [{ ...item, clearedAt: null }] }), now)).toBe("1 line is not signed off yet.");
  expect(completionBlock(leaverSchema.parse({ ...leaver, details: { ...details, leaveDaysToPay: null } }), now)).toContain("unused leave days");
  open("/leavers/l1", ["CanViewLeavers", "CanClearLeaverItem"], { "leaver/l1": { ...leaver, details: null } });
  expect(await screen.findByText("Laptop returned")).toBeTruthy();
  expect(screen.queryByText("Final pay")).toBeNull();
});

it("signs off only the department's own lines", async () => {
  const waiting = { ...item, clearedAt: null, clearedBy: null };
  const { writes } = open("/leavers/l1", ["CanViewLeavers", "CanClearLeaverItem"], { "leaver/l1": { ...leaver, details: null, checklist: [waiting, { ...waiting, id: "i2", name: "Final payslip", isMine: false }] } });
  await chooseAction("Actions for Laptop returned", "Sign off");
  fireEvent.click(within(await dialog()).getByRole("button", { name: "Sign off" }));
  await waitFor(() => expect(writes).toEqual([{ call: "PUT /api/v1/leaver/l1/items/i1", body: JSON.stringify({ cleared: true, note: null }) }]));
  expect(screen.queryByRole("button", { name: "Actions for Final payslip" })).toBeNull();
});

it("completes a leaver once nothing holds it up", async () => {
  const { writes } = open("/leavers/l1", ["CanViewLeavers", "CanCompleteLeaver"]);
  await chooseAction("Leaver actions", "Complete");
  fireEvent.click(within(await dialog()).getByRole("button", { name: "Complete" }));
  await waitFor(() => expect(writes[0]?.call).toBe("PUT /api/v1/leaver/l1/complete"));
});

it("saves the whole checklist when a line moves up", async () => {
  const { writes } = open("/checklist", ["CanViewLeaverChecklist", "CanManageLeaverChecklist"]);
  await chooseAction("Actions for Keys returned", "Move up");
  await waitFor(() => expect(writes).toEqual([{ call: "PUT /api/v1/leaver/checklist", body: JSON.stringify({ items: [{ name: "Keys returned", departmentId: null }, { name: "Laptop returned", departmentId: "d1" }] }) }]));
});

it("does not ask for candidates when the person may only see vacancies", async () => {
  const { reads } = open("/vacancies/v1", ["CanViewVacancies"]);
  expect(await screen.findByText("Runs the press")).toBeTruthy();
  expect(screen.queryByText("Esi Boateng")).toBeNull();
  expect(reads).not.toContain("/api/v1/recruitment/vacancies/v1/candidates");
});

it("hires someone who accepted, and only then", async () => {
  const { writes } = open("/candidates/c1", ["CanViewVacancies", "CanViewCandidates", "CanHireCandidate"]);
  await chooseAction("Candidate actions", "Hire");
  fireEvent.click(within(await dialog()).getByRole("button", { name: "Hire" }));
  await waitFor(() => expect(writes[0]?.call).toBe("PUT /api/v1/recruitment/candidates/c1/hire"));
  const steps = (stage: CandidateStage, vacancyStatus = VacancyStatus.Open) => candidateSteps({ stage, vacancyStatus });
  expect(steps(CandidateStage.Offered)).not.toContain("hire");
  expect(steps(CandidateStage.Applied)).not.toContain("offer");
  expect(steps(CandidateStage.Applied)).toContain("shortlist");
  expect(steps(CandidateStage.OfferAccepted, VacancyStatus.Closed)).toEqual(["edit", "reject", "withdraw"]);
  expect(steps(CandidateStage.Hired, VacancyStatus.Filled)).toEqual(["hire", "erase"]);
  expect(steps(CandidateStage.Rejected)).toEqual(["erase"]);
});

it("needs a way to reach a candidate and a real salary in an offer", () => {
  const person = { name: "Esi", email: "", phoneNumber: "", source: "", summary: "" };
  expect(candidateFormSchema.safeParse(person).success).toBe(false);
  expect(candidateFormSchema.safeParse({ ...person, phoneNumber: "024 000 0000" }).success).toBe(true);
  expect(candidateFormSchema.safeParse({ ...person, email: "not an email" }).success).toBe(false);
  const offer = { type: "1", salary: 2500.5, startDate: new Date(2027, 0, 4), note: "" };
  expect(offerSchema.safeParse(offer).success).toBe(true);
  expect(offerSchema.safeParse({ ...offer, salary: 0 }).success).toBe(false);
  expect(offerSchema.safeParse({ ...offer, salary: 10.005 }).success).toBe(false);
});

it("leaves an appeal to someone other than whoever decided", async () => {
  expect(caseSteps({ status: CaseStatus.Appealed, decidedByMe: true })).toEqual(["note"]);
  expect(caseSteps({ status: CaseStatus.Appealed, decidedByMe: false })).toContain("answer");
  expect(caseSteps({ status: CaseStatus.Closed, decidedByMe: false })).toEqual([]);
  const { writes } = open("/cases/s1", ["CanViewStaffCases", "CanEditStaffCase"], { "staff-case/s1": { ...staffCase, status: 0, outcome: null, decidedAt: null } });
  await openMenu("Case actions");
  expect(screen.queryByRole("menuitem", { name: "Record decision" })).toBeNull();
  fireEvent.click(screen.getByRole("menuitem", { name: "Add note" }));
  await userEvent.type(await screen.findByRole("textbox", { name: /Note/ }), "Spoke to the supervisor");
  fireEvent.click(screen.getByRole("button", { name: "Add note" }));
  await waitFor(() => expect(writes).toEqual([{ call: "POST /api/v1/staff-case/s1/notes", body: JSON.stringify({ text: "Spoke to the supervisor" }) }]));
});

it("asks how long a warning or suspension counts", () => {
  const values = { outcome: String(CaseOutcome.WrittenWarning), reason: "Second time", from: null, until: null };
  expect(decisionSchema.safeParse(values).success).toBe(false);
  expect(decisionSchema.safeParse({ ...values, until: new Date(2027, 5, 1) }).success).toBe(true);
  expect(decisionSchema.safeParse({ ...values, outcome: String(CaseOutcome.Suspension), until: new Date(2027, 5, 1) }).success).toBe(false);
  expect(decisionSchema.safeParse({ ...values, outcome: String(CaseOutcome.Dismissal) }).success).toBe(true);
});

it("takes back only a waiting request, and only with the key to ask for leave", async () => {
  const { writes } = open("/my-leave", ["CanViewOwnLeave", "CanRequestOwnLeave"]);
  expect(await screen.findByRole("button", { name: "Request leave" })).toBeTruthy();
  const menus = await screen.findAllByRole("button", { name: /^Actions for leave from/ });
  expect(menus).toHaveLength(1);
  fireEvent.pointerDown(menus[0] ?? document.body, { button: 0, ctrlKey: false });
  fireEvent.click(await screen.findByRole("menuitem", { name: "Take back" }));
  fireEvent.click(await screen.findByRole("button", { name: "Take back request" }));
  await waitFor(() => expect(writes[0]?.call).toBe("PUT /api/v1/my-leave/r1/cancel"));
  cleanup();
  open("/my-leave", ["CanViewOwnLeave"]);
  expect(await screen.findAllByText("Annual")).toHaveLength(2);
  expect(screen.queryByRole("button", { name: "Request leave" })).toBeNull();
});

it("checks the days of a leave request and keeps a typed time in the person's own zone", () => {
  const values = { type: { value: "t1", label: "Annual" }, start: new Date(2027, 2, 5), end: new Date(2027, 2, 1), reason: "", contact: "Esi Owusu", phone: "0200000000" };
  expect(ownLeaveFormSchema.safeParse(values).success).toBe(false);
  expect(ownLeaveFormSchema.safeParse({ ...values, end: values.start }).success).toBe(true);
  expect(ownLeaveFormSchema.safeParse({ ...values, end: values.start, phone: " " }).success).toBe(false);
  expect(sentMoment(new Date(2027, 2, 5), "02:30 PM")).toBe(new Date(2027, 2, 5, 14, 30).toISOString());
  expect(sentMoment(null, "02:30 PM")).toBeNull();
});

it("finds an employee by staff number in Someone is leaving", async () => {
  const people = [{ id: "e1", name: "Ama Mensah", staffNumber: "EPS001" }, { id: "e2", name: "Esi Test", staffNumber: "EPS002" }];
  open("/leavers", ["CanViewLeavers", "CanCreateLeaver"], { "leaver/options": { people, noticeDays: 30 } });
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "Someone is leaving" }));
  await user.click(await screen.findByRole("combobox", { name: /^Employee/ }));
  await user.type(await screen.findByRole("combobox", { name: "Search Employee" }), "EPS002");
  await user.click(await screen.findByRole("option", { name: /Esi Test/ }));
  expect(screen.getByRole("combobox", { name: /^Employee/ }).textContent).toContain("EPS002");
});
