// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { modules } from "@/modules/registry";
import { routeAccessPolicy } from "@/modules/registry-model";
import { needFormSchema } from "@/modules/staffing-needs/need-dialog";
import { ApiProvider } from "@/shared/api/api-provider";
import { canAccess } from "@/shared/auth/access";
import { SessionProvider } from "@/shared/auth/session-provider";
import { handoverSchema } from "@/shared/shift-handover/handover-api";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import TrainingRoute from "../../pages/(workspace)/hr/training-records/page";
import HandoverRoute from "../../pages/(workspace)/production/shift-handovers/[id]/page";
import HandoversRoute from "../../pages/(workspace)/production/shift-handovers/page";
import ExceptionsRoute from "../../pages/(workspace)/production/step-exceptions/page";
import SkillsRoute from "../../pages/(workspace)/settings/skills/page";
import NeedsRoute from "../../pages/(workspace)/settings/staffing-needs/page";
import SigningRoute from "../../pages/(workspace)/settings/step-signing/page";
import { handoverBody, handoverValues } from "./handover-form";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const skill = { id: "skill-1", name: "Tablet press", description: null, validMonths: 12, isSupervisory: false, operations: [{ id: "op-1", name: "Compression" }], peopleTrained: 3 };
const record = { id: "record-1", employeeId: "ama", name: "Ama Mensah", staffNumber: "E-01", departmentName: "Production", skillId: "skill-1", skillName: "Tablet press", completedOn: "2026-01-05T00:00:00Z", expiresOn: "2027-01-05T00:00:00Z", trainer: null, note: null, state: 0, recordedBy: "HR", withdrawnReason: null };
const need = { id: "need-1", departmentId: "d1", departmentName: "Production", shiftCategoryId: "c1", lineName: "Packing line 1", shiftTypeId: null, shiftName: null, minimumPeople: 4, minimumSupervisors: 1, skills: [{ skillId: "skill-1", skillName: "Tablet press", minimumPeople: 2 }] };
const exception = { id: "ex-1", productionActivityId: "a1", batchNumber: "WM-001", productName: "Wormee", stepName: "Compression", action: 0, person: "Ama Mensah", problems: "You are not on a published shift now.", reason: "Covering for a colleague", status: 1, createdAt: "2026-12-01T08:00:00Z", decidedBy: null, decidedAt: null, comment: null, isOwn: false };
const handover = { id: "h1", departmentId: "d1", departmentName: "Production", shiftCategoryId: "c1", lineName: "Packing line 1", date: "2026-12-01T00:00:00Z", outgoingShiftTypeId: "s1", outgoingShift: "Morning", incomingShiftTypeId: "s2", incomingShift: "Afternoon",
  status: 1, handedOverBy: "Ama Mensah", handedOverAt: "2026-12-01T14:00:00Z", receivedBy: null, receivedAt: null, receivedComment: null, openBatches: 1, workDone: "Packed 40 shippers", problems: null, equipment: null, safety: null, isOwn: false,
  batches: [{ productionActivityId: "a1", batchNumber: "WM-001", productName: "Wormee", stepName: "Packing", note: "Two shippers left" }] };

function open(address: string, permissions: string[], state: { handover?: object; exception?: object } = {}) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const writes: { call: string; body: string }[] = [];
  const session = backend.fetcher.getMockImplementation();
  const page = (row: object) => Response.json({ data: [row], pageIndex: 1, totalRecordCount: 1 });
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method !== "GET") { writes.push({ call: `${input.method} ${path}`, body: await input.clone().text() }); return new Response(null, { status: 204 }); }
    if (path === "/api/v1/training/skills") return Response.json([skill]);
    if (path === "/api/v1/training/skills/options") return Response.json([skill]);
    if (path === "/api/v1/training/records") return page(record);
    if (path === "/api/v1/staffing-needs") return Response.json([need]);
    if (path === "/api/v1/step-signing/rules") return Response.json({ mode: 0, stopFrom: null, checkShift: true, checkTraining: true, graceMinutes: 30 });
    if (path === "/api/v1/step-signing/exceptions") return page({ ...exception, ...state.exception });
    if (path === "/api/v1/shift-handovers") return page({ ...handover, ...state.handover });
    if (path === "/api/v1/shift-handovers/h1") return Response.json({ ...handover, ...state.handover });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/skills", element: <SkillsRoute /> }, { path: "/needs", element: <NeedsRoute /> }, { path: "/signing", element: <SigningRoute /> }, { path: "/training", element: <TrainingRoute /> },
    { path: "/exceptions", element: <ExceptionsRoute /> }, { path: "/handovers", element: <HandoversRoute /> }, { path: "/handovers/:id", element: <HandoverRoute /> }, { path: "*", element: <p>Elsewhere</p> }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return writes;
}

it.each([["/settings/skills", ["CanViewSkills"]], ["/settings/staffing-needs", ["CanViewStaffingNeeds"]], ["/settings/step-signing", ["CanViewStepSigningRules"]], ["/hr/training-records", ["CanViewTrainingRecords"]],
  ["/production/step-exceptions", ["CanViewStepExceptions"]], ["/production/shift-handovers", ["CanViewShiftHandovers"]], ["/production/shift-handovers/new", ["CanViewShiftHandovers", "CanWriteShiftHandover"]],
  ["/production/shift-handovers/h1/edit", ["CanViewShiftHandovers", "CanWriteShiftHandover"]]])("opens %s only with its own keys", (path, keys) => {
  const rule = routeAccessPolicy(modules, path);
  if (!rule) throw new Error("No access rule");
  expect(canAccess(rule.access, { state: "authenticated", permissions: new Set(keys) })).toBe(true);
  expect(canAccess(rule.access, { state: "authenticated", permissions: new Set(["CanViewShiftSchedule", "CanUpdateProductionStep", "CanViewActiveEmployee", ...keys.slice(0, -1)]) })).toBe(false);
});

it.each([["/skills", "CanViewSkills", "Compression", "Add skill"], ["/needs", "CanViewStaffingNeeds", "2 × Tablet press", "Add need"], ["/training", "CanViewTrainingRecords", "Ama Mensah", "Record training"],
  ["/handovers", "CanViewShiftHandovers", "Morning to Afternoon", "New handover"]])("shows %s to a viewer without a way to change it", async (path, key, shown, action) => {
  open(path, [key]);
  expect(await screen.findByText(shown)).toBeTruthy();
  expect(screen.queryByRole("button", { name: action })).toBeNull();
  expect(screen.queryByRole("link", { name: action })).toBeNull();
});

it("withdraws training only with the key and a reason", async () => {
  const writes = open("/training", ["CanViewTrainingRecords", "CanWithdrawTrainingRecord"]);
  await chooseAction("Actions for Ama Mensah, Tablet press", "Withdraw");
  const dialog = await screen.findByRole("dialog");
  await userEvent.click(within(dialog).getByRole("button", { name: "Withdraw training" }));
  expect(writes).toHaveLength(0);
  fireEvent.change(within(dialog).getByRole("textbox"), { target: { value: "Recorded for the wrong person" } });
  await userEvent.click(within(dialog).getByRole("button", { name: "Withdraw training" }));
  await waitFor(() => expect(writes).toEqual([{ call: "PUT /api/v1/training/records/record-1/withdraw", body: JSON.stringify({ reason: "Recorded for the wrong person" }) }]));
});

it("shows the signing rules to a viewer without letting them save", async () => {
  open("/signing", ["CanViewStepSigningRules"]);
  expect(await screen.findByText("You can view the signing rules but not change them.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Save signing rules" })).toBeNull();
});

it("saves the signing rules with the key", async () => {
  const writes = open("/signing", ["CanViewStepSigningRules", "CanManageStepSigningRules"]);
  await userEvent.click(await screen.findByRole("radio", { name: "Stop them until someone approves an exception" }));
  await userEvent.click(screen.getByRole("button", { name: "Save signing rules" }));
  await waitFor(() => expect(writes[0]?.call).toBe("PUT /api/v1/step-signing/rules"));
  expect(JSON.parse(writes[0]?.body ?? "{}")).toEqual({ mode: 2, stopFrom: null, checkShift: true, checkTraining: true, graceMinutes: 30 });
});

it("approves an exception with the key", async () => {
  const writes = open("/exceptions", ["CanViewStepExceptions", "CanApproveStepException"]);
  await chooseAction("Actions for Ama Mensah", "Approve");
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Approve exception" }));
  await waitFor(() => expect(writes).toEqual([{ call: "PUT /api/v1/step-signing/exceptions/ex-1/approve", body: JSON.stringify({ comment: null }) }]));
});

it.each([["without the key", ["CanViewStepExceptions"], {}], ["on their own request", ["CanViewStepExceptions", "CanApproveStepException"], { isOwn: true }]])("offers no decision %s", async (_case, permissions, state) => {
  open("/exceptions", permissions, { exception: state });
  expect(await screen.findByText("Covering for a colleague")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Actions for Ama Mensah" })).toBeNull();
});

it("lets the shift coming in receive a handover", async () => {
  const writes = open("/handovers/h1", ["CanViewShiftHandovers", "CanReceiveShiftHandover"]);
  expect(await screen.findByText("Packed 40 shippers")).toBeTruthy();
  await chooseAction("Handover actions", "Receive");
  const dialog = await screen.findByRole("dialog");
  await userEvent.click(within(dialog).getByRole("button", { name: "Receive handover" }));
  await waitFor(() => expect(writes).toEqual([{ call: "PUT /api/v1/shift-handovers/h1/receive", body: JSON.stringify({ comment: null }) }]));
});

it.each([["without the key", ["CanViewShiftHandovers"], {}], ["when they handed it over", ["CanViewShiftHandovers", "CanReceiveShiftHandover"], { isOwn: true }]])("does not let a person receive a handover %s", async (_case, permissions, state) => {
  open("/handovers/h1", permissions, { handover: state });
  expect(await screen.findByText("Packed 40 shippers")).toBeTruthy();
  const menu = screen.queryByRole("button", { name: "Handover actions" });
  if (menu) { await openMenu("Handover actions"); expect(screen.queryByRole("menuitem", { name: "Receive" })).toBeNull(); }
});

it("hands over a draft after asking", async () => {
  const writes = open("/handovers/h1", ["CanViewShiftHandovers", "CanWriteShiftHandover"], { handover: { status: 0, handedOverBy: null, handedOverAt: null } });
  await chooseAction("Handover actions", "Hand over");
  expect(writes).toHaveLength(0);
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Hand over" }));
  await waitFor(() => expect(writes[0]?.call).toBe("PUT /api/v1/shift-handovers/h1/hand-over"));
});

it("sends a handover back as it was read, with its day unchanged", () => {
  const body = handoverBody(handoverValues(handoverSchema.parse(handover)));
  expect(body).toMatchObject({ departmentId: "d1", date: "2026-12-01T00:00:00Z", outgoingShiftTypeId: "s1", incomingShiftTypeId: "s2", workDone: "Packed 40 shippers", problems: null, batches: [{ productionActivityId: "a1", note: "Two shippers left" }] });
});

it("keeps supervisors and skills within the team", () => {
  const option = (value: string) => ({ value, label: value });
  const values = { department: option("d1"), line: option("c1"), shift: null, minimumPeople: 2, minimumSupervisors: 1, skills: [option("skill-1")], counts: {} };
  expect(needFormSchema.safeParse(values).success).toBe(true);
  expect(needFormSchema.safeParse({ ...values, minimumSupervisors: 3 }).success).toBe(false);
  expect(needFormSchema.safeParse({ ...values, counts: { "skill-1": 3 } }).success).toBe(false);
});
