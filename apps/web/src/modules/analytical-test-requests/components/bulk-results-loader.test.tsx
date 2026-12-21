// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend, testUserId } from "@/test/backend";
import { SessionReady } from "@/test/session-ready";
import { AtrTestPage } from "./atr-pages";

vi.setConfig({ testTimeout: 30_000 });
const me = { id: testUserId, firstName: "Ada", lastName: "Mensah" };
const assay = [{ name: JSON.stringify({ type: 0, expression: ":reading * 2", variables: { reading: { label: "Reading" } } }) }];
const worksheet = (prefix: string) => ({ id: `${prefix}-form`, name: `${prefix} worksheet`, sections: [
  { id: `${prefix}-s1`, name: "Physical", order: 1, fields: [{ id: `${prefix}-appearance`, rank: 1, required: true, question: { id: "q1", type: 0, label: "Appearance" } }] },
  { id: `${prefix}-s2`, name: "Assay", order: 2, fields: [{ id: `${prefix}-assay`, rank: 1, required: true, question: { id: "q2", type: 10, label: "Assay", options: assay } }] },
] });
const batch = (id: string, stage: number, status: number, step: string, arNumber: string) => ({ id, stage, status, arNumber, createdAt: "2026-12-17T08:00:00Z",
  batchManufacturingRecord: { id: "bmr-1", batchNumber: "D002K137" }, productionActivityStep: { id: step }, productionScheduleProduct: { product: { id: "product-1", name: "Amoxicillin" } } });

function open({ stage = 2, checkedAt = "2026-12-18T08:00:00Z" as string | null } = {}) {
  const backend = stubBackend({ permissions: ["CanStartProductTest", "CanExecuteFormulaResponse"] });
  const auth = backend.fetcher.getMockImplementation();
  const drafts: { formFieldId: string; value: string; responseId: string | null; batchManufacturingRecordId: string; productionActivityStepId: string }[] = [];
  const submitted: string[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return auth ? auth(input, init) : new Response(null, { status: 500 });
    const { pathname: path, searchParams } = new URL(input.url);
    if (path === "/api/v1/qa/analytical-tests/atr-1") return Response.json(batch("atr-1", stage, 3, "step-2", "QCD/FP/26/0009"));
    if (path === "/api/v1/qa/analytical-tests") { expect(searchParams.get("batchManufacturingRecordId")).toBe("bmr-1");
      return Response.json({ data: [batch("atr-1", 2, 3, "step-2", "QCD/FP/26/0009"), batch("atr-0", 1, 5, "step-1", "QCD/BP/26/0022")] }); }
    if (path === "/api/v1/product-ard/product/product-1") return Response.json([{ id: "ard-2", stage, form: { id: "finished-form", name: "Finished" } }]);
    if (path === "/api/v1/form/finished-form") return Response.json(worksheet("finished"));
    if (path === "/api/v1/form/assignees/bmr/bmr-1") return Response.json({ id: "assignee-1", fieldAssignees: ["finished-appearance", "finished-assay"].map((id) => ({ formField: { id, question: { label: id } }, assignee: me })) });
    if (path === "/api/v1/form/response") return searchParams.get("productionActivityStepId") === "step-1" ? Response.json("bulk-response") : drafts.length ? Response.json("finished-response") : new Response(null, { status: 404 });
    if (path === "/api/v1/form/responses/bulk-response") return Response.json({ id: "bulk-response", checkedAt, effectiveForm: worksheet("bulk"), formResponses: [
      { responseId: "bulk-response", value: "Light pink powder", formField: { id: "bulk-appearance" } }, { responseId: "bulk-response", value: JSON.stringify({ reading: "48.61" }), formField: { id: "bulk-assay" } }] });
    if (path === "/api/v1/form/responses/draft") { drafts.push(await input.clone().json() as (typeof drafts)[number]); return Response.json("finished-response"); }
    if (path === "/api/v1/form/responses/finished-response") return Response.json({ formResponses: drafts.map(({ formFieldId, value }) => ({ responseId: "finished-response", value, formField: { id: formFieldId } })) });
    if (path === "/api/v1/form/responses/finalize/finished-response" || path.includes("/finalize")) { submitted.push(path); return new Response(null, { status: 204 }); }
    return new Response(null, { status: 404 });
  });
  rememberSession();
  render(<SessionProvider><SessionReady><ApiProvider><MemoryRouter initialEntries={["/atr/atr-1/test"]}>
    <Routes><Route path="/atr/:id/test" element={<AtrTestPage />} /><Route path="*" element={<p>Left the worksheet</p>} /></Routes>
  </MemoryRouter></ApiProvider></SessionReady></SessionProvider>);
  return { drafts, submitted };
}
const appearance = () => screen.getByRole("textbox", { name: "Appearance" }) as HTMLInputElement;
afterEach(() => { cleanup(); forgetSession(); });

it("fills the finished worksheet from the bulk one, saves nothing until asked, then saves and submits as a normal entry", async () => {
  const { drafts, submitted } = open();
  fireEvent.click(await screen.findByRole("button", { name: "Load bulk results" }));
  const dialog = within(await screen.findByRole("dialog"));
  expect(dialog.getByText(/Bulk test QCD\/BP\/26\/0022, checked/)).toBeTruthy();
  fireEvent.click(dialog.getByRole("button", { name: "Load results" }));

  await waitFor(() => expect(appearance().value).toBe("Light pink powder"));
  await waitFor(() => expect((screen.getByLabelText(/Value for .*reading/i) as HTMLInputElement).value).toBe("48.61"));
  expect(drafts).toEqual([]);

  // A loaded value can still be changed before saving.
  fireEvent.change(appearance(), { target: { value: "Light orange powder" } });
  fireEvent.click(screen.getByRole("button", { name: "Save all answers (2)" }));
  await waitFor(() => expect(drafts.map((draft) => draft.formFieldId)).toEqual(["finished-appearance", "finished-assay"]));
  expect(drafts[0]).toMatchObject({ value: "Light orange powder", batchManufacturingRecordId: "bmr-1", productionActivityStepId: "step-2" });
  expect(JSON.parse(drafts[1]?.value ?? "{}")).toMatchObject({ reading: "48.61" });
  expect(drafts[1]?.responseId).toBe("finished-response");

  await waitFor(() => expect((screen.getByRole("button", { name: "Submit results" }) as HTMLButtonElement).disabled).toBe(false));
  fireEvent.click(screen.getByRole("button", { name: "Submit results" }));
  await waitFor(() => expect(submitted).toHaveLength(1));
});

it("asks before replacing an answer already entered, and can keep it", async () => {
  open();
  fireEvent.change(await screen.findByRole("textbox", { name: "Appearance" }), { target: { value: "My own answer" } });
  fireEvent.click(screen.getByRole("button", { name: "Load bulk results" }));
  const dialog = within(await screen.findByRole("dialog"));
  expect(dialog.getByText("Replaces your answer")).toBeTruthy();
  expect(dialog.getByRole("button", { name: "Load and replace 1" })).toBeTruthy();
  fireEvent.click(dialog.getByRole("button", { name: "Keep my answers" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await waitFor(() => expect((screen.getByLabelText(/Value for .*reading/i) as HTMLInputElement).value).toBe("48.61"));
  expect(appearance().value).toBe("My own answer");
});

it("does not load bulk results QC has not checked", async () => {
  open({ checkedAt: null });
  fireEvent.click(await screen.findByRole("button", { name: "Load bulk results" }));
  expect((await screen.findByRole("alert")).textContent).toBe("The bulk results (QCD/BP/26/0022) have not been checked by QC yet.");
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("is offered on finished tests only", async () => {
  open({ stage: 1 });
  await screen.findByRole("textbox", { name: "Appearance" });
  expect(screen.queryByRole("button", { name: "Load bulk results" })).toBeNull();
});
