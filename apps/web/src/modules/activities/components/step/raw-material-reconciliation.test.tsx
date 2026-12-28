// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import ActivityStepPage from "../../../../pages/(workspace)/production/activities/[id]/board/[stepId]/page";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend, testUserId } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import type { ReconciliationMaterial, ReconciliationRecord } from "../../schemas/step-records-schema";
import { emptyStepRecords } from "../../test/step-records-fixture";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => undefined;
HTMLElement.prototype.releasePointerCapture = () => undefined;
HTMLElement.prototype.scrollIntoView = () => undefined;

afterEach(() => { cleanup(); forgetSession(); });

const base = "/api/v1/production-schedule";
const keys = ["CanViewPlannedProducts", "CanUpdateProductionStep"];
const allKeys = [...keys, "CanRecordRawMaterialReconciliation", "CanConfirmRawMaterialReconciliation", "CanSendBackRawMaterialReconciliation"];
const sugar = { material: { id: "m-sugar", name: "Sugar", code: "RM-1" }, quantity: 25, unit: "kg", issued: true };
const salt = { material: { id: "m-salt", name: "Salt", code: "RM-2" }, quantity: 5, unit: "kg", issued: true };
const starch = { material: { id: "m-starch", name: "Starch", code: "RM-3" }, quantity: 2, unit: "kg", issued: false };
const waiting: ReconciliationRecord = { id: "rec-1", material: sugar.material, quantity: 25, unit: "kg", numberOfContainers: 4, weightCheckOk: true, labelCheckOk: true, documentationCheckOk: true, transferredTo: "Mixing", status: 0,
  receivedBy: { id: "someone-else", name: "Kofi Boateng" }, receivedAt: "2026-12-25T08:00:00Z" };

function open({ records = [], materials = [sugar], permissions = allKeys, responsible = true, needsReason = false }: { records?: ReconciliationRecord[]; materials?: ReconciliationMaterial[]; permissions?: string[]; responsible?: boolean; needsReason?: boolean } = {}) {
  const backend = stubBackend({ permissions });
  const session = backend.fetcher.getMockImplementation();
  const writes: { method: string; path: string; body: object }[] = [];
  const state = { records };
  const person = { id: responsible ? testUserId : "another", firstName: "Ada", lastName: "Mensah" };
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method !== "GET" && path.startsWith(base)) {
      const text = await input.clone().text();
      const body = text ? JSON.parse(text) as { reason?: string; signingReason?: string } : {};
      writes.push({ method: input.method, path, body });
      if (needsReason && !body.signingReason) return Response.json({ errors: [{ code: "ProductionStep.ReasonNeeded", description: "You are not on a published shift now." }] }, { status: 409 });
      if (path.endsWith("/confirm")) state.records = state.records.map((record) => ({ ...record, status: 1 }));
      return input.method === "POST" ? Response.json(["rec-1"]) : new Response(null, { status: 204 });
    }
    if (path === `${base}/activity/a1`) return Response.json({ id: "a1", status: 1, currentStep: { id: "now" }, productionScheduleProduct: { id: "b1", batchNumber: "WM-001", product: { name: "Wormee" } }, steps: [
      { id: "before", order: 1, status: 2, operation: { name: "Dispensing" } },
      { id: "now", order: 2, status: 1, isCritical: true, operation: { name: "Raw material check" }, responsibleUsers: [{ user: person, action: 8 }] },
      { id: "next", order: 3, status: 0, isCritical: true, operation: { name: "Mixing" } }] });
    if (path === `${base}/activity/a1/step/now/records`) return Response.json({ ...emptyStepRecords("now"), rawMaterialReconciliations: state.records, rawMaterialsToReconcile: materials });
    if (path === `${base}/extra-packing/by-product/b1`) return Response.json([]);
    return new Response(null, { status: 404 });
  });
  rememberSession();
  const router = createMemoryRouter([{ path: "/production/activities/:id/board/:stepId", element: <ActivityStepPage /> }], { initialEntries: ["/production/activities/a1/board/now"] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { writes };
}
const complete = () => screen.findByRole<HTMLButtonElement>("button", { name: "Complete step" });
const pick = async (user: ReturnType<typeof userEvent.setup>, scope: HTMLElement, field: RegExp, option: string) => {
  await user.click(await within(scope).findByRole("combobox", { name: field }));
  await user.click(await screen.findByRole("option", { name: option }));
};
const confirmRequest = { method: "PUT", path: `${base}/activity-step/now/raw-material-reconciliation/confirm` };

it("lists every raw material and records the ones received together", async () => {
  const user = userEvent.setup();
  const { writes } = open({ materials: [sugar, salt, starch] });
  expect(await screen.findByText(/0 of 3 raw materials confirmed/)).toBeTruthy();
  expect(screen.getByText("Not issued yet")).toBeTruthy();
  expect((await complete()).disabled).toBe(true);
  await user.click(screen.getByRole("button", { name: "Reconcile raw materials (2)" }));
  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).queryByRole("listitem", { name: "Starch" })).toBeNull();
  await pick(user, dialog, /Material transfer to/, "Mixing");
  await user.click(within(dialog).getByRole("button", { name: "Record reconciliation" }));
  expect(await within(dialog).findByText("Fill in at least one raw material")).toBeTruthy();

  const line = within(dialog).getByRole("listitem", { name: "Sugar" });
  await user.type(within(line).getByLabelText(/Containers/), "4");
  await user.click(within(dialog).getByRole("button", { name: "Record reconciliation" }));
  expect(await within(line).findByText("Answer the label check")).toBeTruthy();
  await pick(user, line, /Weight check/, "Not in this BMR");
  await pick(user, line, /Label check/, "Yes");
  await pick(user, line, /Documentation/, "No");
  await user.click(within(dialog).getByRole("button", { name: "Record reconciliation" }));
  expect(await within(line).findByText("Explain what was wrong with the check that failed")).toBeTruthy();
  expect(writes).toEqual([]);
  await user.type(within(line).getByLabelText(/Remarks/), "One label missing");
  await user.click(within(dialog).getByRole("button", { name: "Record reconciliation" }));
  // Salt was left blank, so it stays open for later.
  await waitFor(() => expect(writes).toEqual([{ method: "POST", path: `${base}/activity-step/now/raw-material-reconciliation`, body: { transferToStepId: "next",
    materials: [{ materialId: "m-sugar", numberOfContainers: 4, weightCheckOk: null, labelCheckOk: true, documentationCheckOk: false, remarks: "One label missing" }] } }]));
}, 20_000);

it("lets a supervisor confirm all waiting materials at once, after which the step can be completed", async () => {
  const { writes } = open({ materials: [sugar, salt], records: [waiting, { ...waiting, id: "rec-2", material: salt.material }] });
  const confirm = await screen.findByRole("button", { name: "Confirm all (2)" });
  expect((await complete()).disabled).toBe(true);
  fireEvent.click(confirm);
  fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Confirm" }));
  await waitFor(() => expect(writes).toEqual([{ ...confirmRequest, body: { ids: ["rec-1", "rec-2"], signingReason: null } }]));
  await waitFor(async () => expect((await complete()).disabled).toBe(false));
  expect(screen.queryByRole("button", { name: /Confirm all/ })).toBeNull();
});

it("confirms a single material from its row", async () => {
  const { writes } = open({ materials: [sugar, salt], records: [waiting, { ...waiting, id: "rec-2", material: salt.material }] });
  await screen.findByRole("button", { name: "Confirm all (2)" });
  await chooseAction("Actions for Salt", "Confirm");
  fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Confirm" }));
  await waitFor(() => expect(writes[0]?.body).toEqual({ ids: ["rec-2"], signingReason: null }));
});

it("asks a supervisor who is off shift for a reason before confirming", async () => {
  const { writes } = open({ records: [waiting], needsReason: true });
  fireEvent.click(await screen.findByRole("button", { name: "Confirm all (1)" }));
  fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Confirm" }));
  fireEvent.click(await screen.findByRole("button", { name: "Give a reason and sign" }));
  const dialog = await screen.findByRole("dialog");
  fireEvent.change(within(dialog).getByRole("textbox"), { target: { value: "Called in" } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Sign with this reason" }));
  await waitFor(() => expect(writes.at(-1)?.body).toEqual({ ids: ["rec-1"], signingReason: "Called in" }));
  await waitFor(async () => expect((await complete()).disabled).toBe(false));
});

it("sends a failed material back with a reason and never offers to confirm it", async () => {
  const { writes } = open({ records: [{ ...waiting, labelCheckOk: false, remarks: "No label" }] });
  expect(await screen.findByText(/A material with a check answered No must be sent back/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Confirm all/ })).toBeNull();
  await chooseAction("Actions for Sugar", "Send back");
  const dialog = await screen.findByRole("dialog");
  fireEvent.change(within(dialog).getByRole("textbox"), { target: { value: "Label the drum" } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Send back" }));
  await waitFor(() => expect(writes).toEqual([{ method: "PUT", path: `${base}/raw-material-reconciliation/rec-1/send-back`, body: { reason: "Label the drum" } }]));
});

it("shows why a material was sent back and asks for it again", async () => {
  open({ records: [{ ...waiting, status: 2, sentBackReason: "Label the drum" }] });
  expect(await screen.findByText("Sent back because: Label the drum")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Reconcile raw materials (1)" })).toBeTruthy();
});

it("does not let the receiver sign as supervisor", async () => {
  open({ records: [{ ...waiting, receivedBy: { id: testUserId, name: "Ada Mensah" } }] });
  expect(await screen.findByText("Someone else must confirm the materials you received.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Confirm all/ })).toBeNull();
  expect(screen.queryByRole("button", { name: "Actions for Sugar" })).toBeNull();
});

it("keeps the step open while the batch has no raw materials", async () => {
  open({ materials: [] });
  expect(await screen.findByText(/This batch has no raw materials to reconcile yet/)).toBeTruthy();
  expect((await complete()).disabled).toBe(true);
});

it.each([
  ["without the record key", { permissions: keys }],
  ["when not responsible for the step", { responsible: false }],
])("offers nothing to record %s", async (_case, options) => {
  open(options);
  expect(await screen.findByText("Not reconciled")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Reconcile raw materials/ })).toBeNull();
});

it("shows only the actions the keys allow", async () => {
  open({ records: [waiting], permissions: [...keys, "CanSendBackRawMaterialReconciliation"] });
  await openMenu("Actions for Sugar");
  expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Send back"]);
  expect(screen.queryByRole("button", { name: /Confirm all/ })).toBeNull();
});
