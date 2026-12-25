// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { ApiProvider } from "../../shared/api/api-provider";
import { canAccess } from "../../shared/auth/access";
import { SessionProvider } from "../../shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "../../test/backend";
import { chooseAction, openMenu } from "../../test/menu";
import { routeAccessPolicy } from "../registry-model";
import { DocumentPage } from "./documents/document-page";
import { DocumentKind, documentKeys, keys } from "./lib/access";
import type { TestLine, TestRequest } from "./lib/api";
import { manifest } from "./manifest";
import { ProjectPage } from "./projects/project-page";
import { ProjectsPage } from "./projects/projects-page";
import { ChambersPage } from "./stability/chambers";
import { openDecisions } from "./tests/test-dialogs";
import { TestRequestPage } from "./tests/test-page";
import { DraftPage } from "./transfers/drafts";
import { TrialPage } from "./trials/trial-page";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

interface Sent { path: string; body: object | null }
const pages = [{ path: "/rnd/trials/:id", element: <TrialPage /> }, { path: "/rnd/test-requests/:id", element: <TestRequestPage /> }, { path: "/rnd/production-drafts/:id", element: <DraftPage /> },
  { path: "/rnd/documents/:id", element: <DocumentPage /> }, { path: "/rnd/stability-chambers", element: <ChambersPage /> },
  { path: "/rnd/projects", element: <ProjectsPage /> }, { path: "/rnd/projects/:id", element: <ProjectPage /> }];

/** Opens an R&D page for someone who holds only these keys, and keeps everything the page sends. */
function open(address: string, permissions: string[], record: object, refusal?: string, others: Readonly<Record<string, object>> = {}) {
  const { fetcher } = stubBackend({ permissions });
  rememberSession();
  const sent: Sent[] = [], session = fetcher.getMockImplementation();
  fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method === "GET") return others[path] ? Response.json(others[path]) : path.startsWith("/api/v1/rnd/") ? Response.json(record) : Response.json({ data: [] });
    if (!path.startsWith("/api/v1/rnd/")) return Response.json({});
    const text = await input.clone().text();
    sent.push({ path, body: text ? JSON.parse(text) as object : null });
    return refusal ? Response.json({ title: "Conflict", status: 409, detail: refusal, errors: [{ code: "Rnd", description: refusal }] }, { status: 409 }) : new Response(null, { status: 204 });
  });
  render(<SessionProvider><ApiProvider><RouterProvider router={createMemoryRouter(pages, { initialEntries: [address] })} /></ApiProvider></SessionProvider>);
  return sent;
}
const entries = () => screen.getAllByRole("menuitem").map((item) => item.textContent);

it.each([
  ["/rnd/projects", keys.viewProjects], ["/rnd/projects/p", keys.viewProjects], ["/rnd/projects/p/dossier", keys.viewDossier], ["/rnd/projects/p/formulas/new", keys.createFormula], ["/rnd/projects/p/formulas/f", keys.viewFormulas],
  ["/rnd/projects/p/methods/m", keys.viewMethods], ["/rnd/formulation-reviews", keys.viewFormulas], ["/rnd/trials/t", keys.viewTrials], ["/rnd/test-requests", keys.viewTests], ["/rnd/test-requests/t", keys.viewTests],
  ["/rnd/deviations", keys.viewDeviations], ["/rnd/deviations/d", keys.viewDeviations], ["/rnd/stability-chambers", keys.viewStability], ["/rnd/stability-studies", keys.viewStability],
  ["/rnd/stability-studies/s", keys.viewStability], ["/rnd/stability-pulls", keys.viewStability], ["/rnd/transfers", keys.viewTransfers], ["/rnd/transfers/t", keys.viewTransfers], ["/rnd/production-drafts", keys.viewDrafts], ["/rnd/production-drafts/d", keys.viewDrafts],
])("opens %s with its own key and with nothing else", (path, key) => {
  const rule = routeAccessPolicy([manifest], path)?.access;
  if (!rule) throw new Error(`${path} has no rule`);
  const every = [...Object.values(keys), ...Object.values(DocumentKind).flatMap((kind) => Object.values(documentKeys(kind)))];
  expect(canAccess(rule, { state: "authenticated", permissions: new Set([key]) })).toBe(true);
  expect(canAccess(rule, { state: "authenticated", permissions: new Set(every.filter((item) => item !== key)) })).toBe(false);
});

it("opens a document with the key for any kind, and shows it only with the key for its own kind", async () => {
  const rule = routeAccessPolicy([manifest], "/rnd/documents/d")?.access;
  if (!rule) throw new Error("no rule");
  for (const kind of Object.values(DocumentKind)) expect(canAccess(rule, { state: "authenticated", permissions: new Set([documentKeys(kind).view]) })).toBe(true);
  expect(canAccess(rule, { state: "authenticated", permissions: new Set([documentKeys(0).approve, keys.viewProjects]) })).toBe(false);
  const design = { id: "d", kind: DocumentKind.design, code: "RPD-1", title: "Tablet design", version: 1, status: 0, content: {} };
  open("/rnd/documents/d", [documentKeys(DocumentKind.procedure).view], design);
  expect(await screen.findByText("You do not have permission to see this kind of document.")).toBeTruthy();
  expect(screen.queryByText("Tablet design")).toBeNull();
  cleanup(); forgetSession();
  open("/rnd/documents/d", [documentKeys(DocumentKind.design).view], design);
  expect((await screen.findAllByText("Tablet design")).length).toBeGreaterThan(0);
  expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Document actions" })).toBeNull();
});

const trial = (extra: object = {}) => ({ id: "t", batchCode: "TRB-2026-0001", rndProjectId: "p", projectCode: "RND-1", projectTitle: "Tablet", status: 1, purpose: 0, scaleType: 0, batchSize: 10, batchSizeUoM: { symbol: "kg" },
  stages: [{ id: "s1", number: 1, name: "Blending", status: 2 }], materials: [], testRequests: [], deviations: [], signatures: [], events: [], ...extra });

it("offers no trial action, test or deviation to someone who may only see trials", async () => {
  open("/rnd/trials/t", [keys.viewTrials], trial());
  expect(await screen.findByText(/Start the next stage|end the trial/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Trial actions" })).toBeNull();
  for (const name of ["QC tests", "Deviations"]) expect(screen.queryByRole("tab", { name })).toBeNull();
});

it("offers each trial action to the holder of its key, and review only once the trial is closed", async () => {
  open("/rnd/trials/t", [keys.viewTrials, keys.holdTrial, keys.endTrial, keys.reviewTrial], trial());
  await openMenu("Trial actions");
  expect(entries()).toEqual(["Put on hold", "End trial"]);
  cleanup(); forgetSession();
  open("/rnd/trials/t", [keys.viewTrials, keys.holdTrial, keys.endTrial, keys.abortTrial, keys.reviewTrial], trial({ status: 2, endedAt: "2026-12-01T09:00:00Z" }));
  await openMenu("Trial actions");
  expect(entries()).toEqual(["Review record and sign"]);
});

it("ends a trial only with an outcome, a conclusion, a yield and a signature, and stays open when the server refuses", async () => {
  const user = userEvent.setup();
  const sent = open("/rnd/trials/t", [keys.viewTrials, keys.endTrial], trial(), "RATR-2026-0001 is still open. Wait for QC or cancel it.");
  await chooseAction("Trial actions", "End trial");
  const dialog = within(await screen.findByRole("dialog"));
  const sign = dialog.getByRole("button", { name: "Sign and end trial" });
  await user.click(sign);
  expect(await dialog.findByText("Choose the outcome")).toBeTruthy();
  // Each kind of field loads on its own, so the password field can arrive after the outcome.
  expect(await dialog.findByText("Enter your password to sign")).toBeTruthy();
  expect(sent).toEqual([]);
  const pick = async (label: RegExp, option: string) => { await user.click(dialog.getByRole("combobox", { name: label })); await user.click(await screen.findByRole("option", { name: option })); };
  await pick(/^Outcome/, "Met its objective");
  await pick(/What happens to the/, "Retained");
  await user.type(dialog.getByLabelText(/^Actual yield/), "9.5");
  await user.type(dialog.getByLabelText(/^Conclusion/), "The blend is uniform.");
  await user.type(dialog.getByLabelText(/^Password/), "right");
  await user.click(sign);
  await waitFor(() => expect(sent).toHaveLength(1));
  expect(sent[0]).toMatchObject({ path: "/api/v1/rnd/trials/t/end", body: { outcome: 0, productDisposition: 0, actualYield: 9.5, conclusion: "The blend is uniform.", password: "right" } });
  expect(await dialog.findByText(/RATR-2026-0001 is still open/)).toBeTruthy();
}, 30_000);

const assay = (passed: boolean): TestLine => ({ id: "l", number: 1, name: "Assay", limitType: 3, lowerLimit: 95, upperLimit: 105, unit: "%", results: [{ id: "r", entryNumber: 1, value: passed ? 99 : 90, passed }] });
const request = (extra: Partial<TestRequest> = {}): TestRequest => ({ id: "q", code: "RATR-2026-0001", arNumber: "AR-1", batchCode: "TRB-2026-0001", status: 4, rndTrialBatchId: "t", holdsTrial: true, tests: [assay(false)], signatures: [], events: [], ...extra });

it("never offers a full release when a test failed, and a stability sample has no development release", () => {
  expect(openDecisions(request())).toEqual([1, 2]);
  expect(openDecisions(request({ rndStabilityStudyId: "s" }))).toEqual([2]);
  expect(openDecisions(request({ tests: [assay(true)] }))).toEqual([0, 2]);
  // Only the latest result counts after a correction.
  const corrected = [...assay(false).results ?? [], { id: "r2", entryNumber: 2, value: 99, passed: true, correctsResultId: "r", correctionReason: "Wrong dilution" }];
  expect(openDecisions(request({ tests: [{ ...assay(false), results: corrected }] }))).toEqual([0, 2]);
});

it("lets only the QC decision key decide, and asks for the reason of a rejection", async () => {
  const user = userEvent.setup();
  open("/rnd/test-requests/q", [keys.viewTests, keys.recordResult, keys.receiveSample, keys.cancelTest], request());
  await screen.findByText("The trial waits for this decision.");
  expect(screen.queryByRole("button", { name: "Sample actions" })).toBeNull();
  cleanup(); forgetSession();
  open("/rnd/test-requests/q", [keys.viewTests, keys.decideTest], request({ status: 5 }));
  await screen.findByText("Released");
  expect(screen.queryByText("The trial waits for this decision.")).toBeNull();
  cleanup(); forgetSession();
  const sent = open("/rnd/test-requests/q", [keys.viewTests, keys.decideTest], request());
  await chooseAction("Sample actions", "Decide and sign");
  const dialog = within(await screen.findByRole("dialog"));
  await user.click(dialog.getByRole("combobox", { name: /^Decision/ }));
  expect((await screen.findAllByRole("option")).map((item) => item.textContent)).toEqual(["Release for development only", "Reject"]);
  await user.click(screen.getByRole("option", { name: "Reject" }));
  await user.type(dialog.getByLabelText(/^Password/), "right");
  await user.click(dialog.getByRole("button", { name: "Sign decision" }));
  expect(await dialog.findByText("Give the reason for this decision")).toBeTruthy();
  expect(sent).toEqual([]);
  await user.type(dialog.getByLabelText(/^Reason/), "Assay is low");
  await user.click(dialog.getByRole("button", { name: "Sign decision" }));
  await waitFor(() => expect(sent).toEqual([{ path: "/api/v1/rnd/test-requests/q/decide", body: { decision: 2, note: "Assay is low", password: "right" } }]));
}, 30_000);

const trialWith = (extra: object) => ({ id: "t", rndProjectId: "p", batchCode: "TRB-2026-0001", status: 1, startedAt: "2026-12-01T08:00:00Z", department: { id: "d", name: "Tablets" }, stages: [], materials: [], events: [], signatures: [], formula: [], testRequests: [], deviations: [], ...extra });
const lactose = { materialId: "m-1", materialName: "Lactose", kind: 0, uoMId: "u-1", unit: "g", inFormula: true, needed: 50, asked: 20, available: 40 };
const carton = { materialId: "m-2", materialName: "Carton", kind: 1, uoMId: "u-2", unit: "pcs", inFormula: false, needed: null, asked: 0, available: 500 };

it("asks the trial's department for what the formula still needs, and never more than is free", async () => {
  const user = userEvent.setup();
  const sent = open("/rnd/trials/t?tab=materials", [keys.viewTrials, keys.requestMaterial], trialWith({}), undefined, { "/api/v1/rnd/trials/t/stock": [lactose, carton, { materialId: "m-3", materialName: "Talc", uoMId: null, inFormula: true }] });
  await user.click(await screen.findByRole("button", { name: "Ask for material" }));
  const quantity = await screen.findByLabelText<HTMLInputElement>(/^Lactose, g/), dialog = within(screen.getByRole("dialog"));
  expect(quantity.value).toBe("30");
  expect(dialog.getByText("Needs 50 g. 20 g asked for. 40 g free.")).toBeTruthy();
  expect(dialog.getByText("Tablets does not keep Talc.")).toBeTruthy();
  expect(dialog.queryByLabelText(/^Carton/)).toBeNull();
  await user.clear(quantity); await user.type(quantity, "41");
  await user.click(dialog.getByRole("button", { name: "Send requisition" }));
  expect(await dialog.findByText("Only 40 g is free")).toBeTruthy();
  await user.clear(quantity);
  await user.click(dialog.getByRole("button", { name: "Send requisition" }));
  expect(await dialog.findByText("Enter at least one quantity")).toBeTruthy();
  expect(sent).toEqual([]);
  await user.type(quantity, "12.5");
  await user.click(dialog.getByRole("button", { name: "Send requisition" }));
  await waitFor(() => expect(sent).toEqual([{ path: "/api/v1/rnd/trials/t/requisitions", body: { items: [{ materialId: "m-1", uoMId: "u-1", quantity: 12.5 }] } }]));
}, 30_000);

it("shows a requisition once, where it stands, and cancels it whole with a reason", async () => {
  const user = userEvent.setup();
  const lot = (id: string, extra: object) => ({ id, requisitionId: "r-1", requisitionCode: "RM/N/26/007", requisitionApproved: false, kind: 0, materialName: "Lactose", lotNumber: id, quantity: 2, unit: "g", status: 0, weighings: [], ...extra });
  const materials = [lot("A", {}), lot("B", {}), lot("C", { requisitionId: "r-2", requisitionCode: "PM/N/26/003", kind: 1, materialName: "Carton", status: 1 })];
  open("/rnd/trials/t?tab=materials", [keys.viewTrials], trialWith({ materials }));
  expect(await screen.findByText("Waiting for approval")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /^Actions for/ })).toBeNull();
  expect(screen.queryByRole("button", { name: "Ask for material" })).toBeNull();
  cleanup(); forgetSession();
  const sent = open("/rnd/trials/t?tab=materials", [keys.viewTrials, keys.requestMaterial], trialWith({ materials }));
  await chooseAction("Actions for requisition RM/N/26/007", "Cancel requisition");
  const dialog = within(await screen.findByRole("dialog"));
  await user.type(await dialog.findByRole("textbox"), "Wrong amount");
  await user.click(dialog.getByRole("button", { name: "Cancel requisition" }));
  await waitFor(() => expect(sent).toEqual([{ path: "/api/v1/rnd/trials/t/requisitions/r-1/cancel", body: { reason: "Wrong amount" } }]));
}, 30_000);

it("changes a started trial's department only with the key and a reason", async () => {
  const user = userEvent.setup();
  open("/rnd/trials/t", [keys.viewTrials, keys.abortTrial], trialWith({}));
  await openMenu("Trial actions");
  expect(entries()).toEqual(["Abort trial"]);
  cleanup(); forgetSession();
  const sent = open("/rnd/trials/t", [keys.viewTrials, keys.editTrial], trialWith({}), undefined, { "/api/v1/rnd/projects/p/trial-batches/departments": [{ id: "d", name: "Tablets", hasRawStore: true, hasPackagingStore: true, makesProduct: true }, { id: "c", name: "Capsules", hasRawStore: true, hasPackagingStore: false }] });
  await chooseAction("Trial actions", "Change department");
  const dialog = within(await screen.findByRole("dialog"));
  await user.click(await dialog.findByRole("combobox", { name: /^Department/ }));
  await user.click(await screen.findByRole("option", { name: "Capsules · raw material only" }));
  await user.click(dialog.getByRole("button", { name: "Save department" }));
  expect(await dialog.findByText("Say why the department changes")).toBeTruthy();
  expect(sent).toEqual([]);
  await user.type(dialog.getByLabelText(/^Why it changes/), "Tablets store is closed");
  await user.click(dialog.getByRole("button", { name: "Save department" }));
  await waitFor(() => expect(sent).toEqual([{ path: "/api/v1/rnd/trials/t/department", body: { departmentId: "c", reason: "Tablets store is closed" } }]));
}, 30_000);

it("keeps an open menu when the list refreshes behind it", async () => {
  const pull = { id: "pull-1", rndProjectId: "p", studyCode: "RSS-1", status: 0, code: "RSS-1", projectTitle: "Tablet", month: 3 };
  open("/rnd/stability-chambers", [keys.viewStability, keys.manageChambers], { data: [{ ...pull, name: "Walk-in", targetTemperature: 30 }], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
  await screen.findAllByText(/Walk-in/);
  await openMenu(/^Actions for/);
  const open_ = entries(), reads = () => vi.mocked(fetch).mock.calls.filter(([input]) => input instanceof Request && input.url.includes("stability")).length, before = reads();
  expect(open_.length).toBeGreaterThan(0);
  act(() => { window.dispatchEvent(new Event("focus")); });
  await waitFor(() => expect(reads()).toBeGreaterThan(before));
  expect(entries()).toEqual(open_);
});

it("keeps Production's approval and QA's release of a draft apart", async () => {
  const draft = (status: number) => ({ id: "d", kind: 0, status, productName: "Tablet", transferCode: "RTT-1", billOfMaterials: [], signatures: [] });
  open("/rnd/production-drafts/d", [keys.viewDrafts, keys.releaseDraft], draft(0));
  await screen.findByText("The product has no bill of materials yet. This will be its first.");
  expect(screen.queryByRole("button", { name: "Draft actions" })).toBeNull();
  cleanup(); forgetSession();
  open("/rnd/production-drafts/d", [keys.viewDrafts, keys.releaseDraft, keys.approveDraft], draft(1));
  await openMenu("Draft actions");
  expect(entries()).toEqual(["Release", "Reject"]);
});

it("asks for a product only when one is being redeveloped, and never sends one for a new product", async () => {
  const user = userEvent.setup();
  const sent = open("/rnd/projects", [keys.viewProjects, keys.createProject], { data: [] }, undefined, { "/api/v1/product": { data: [{ id: "x", code: "NC-005", name: "Entracin 300" }], pageCount: 1 } });
  await user.click(await screen.findByRole("button", { name: /New project/ }));
  const dialog = within(await screen.findByRole("dialog"));
  const pick = async (label: RegExp, option: RegExp) => { await user.click(await dialog.findByRole("combobox", { name: label })); await user.click(await screen.findByRole("option", { name: option })); };
  expect(dialog.queryByRole("combobox", { name: /Product/ })).toBeNull();
  await pick(/^Purpose/, /Redevelopment/);
  await pick(/^Product being redeveloped/, /Entracin 300/);
  await pick(/^Purpose/, /New product/);
  expect(dialog.queryByRole("combobox", { name: /Product/ })).toBeNull();
  await user.type(dialog.getByLabelText(/^Title/), "Once-daily tablet");
  await user.type(dialog.getByLabelText(/^Objective/), "Show that one tablet a day is enough");
  await user.click(dialog.getByRole("button", { name: "Create project" }));
  await waitFor(() => expect(sent).toHaveLength(1));
  expect(sent[0]).toMatchObject({ path: "/api/v1/rnd/projects", body: { purpose: 0, productId: null } });
});

it.each([[0, 2, true], [0, 0, false], [1, 2, false]])("links a product to a new-product project in development only (purpose %s, status %s)", async (purpose, status, offered) => {
  open("/rnd/projects/p", [keys.viewProjects, keys.linkProduct, keys.moveProject], { id: "p", code: "RND-1", title: "Tablet", purpose, status });
  await openMenu("Project actions");
  expect(entries().includes("Link to a product")).toBe(offered);
});

it.each([["nothing else is happening", false], ["the page is still reading an older copy, as when its window has just come into focus", true]])("keeps every line after a save while %s", async (_case, refreshing) => {
  const user = userEvent.setup();
  const profile = [{ element: 0, target: "Relief of pain", justification: null }];
  let stored = { id: "d", kind: DocumentKind.design, code: "RPD-1", title: "Tablet design", version: 1, status: 0, contentHash: "h0", content: { productDesign: { profile, attributes: [] as object[], risks: [], controls: [] } } };
  const own = documentKeys(DocumentKind.design), { fetcher } = stubBackend({ permissions: [own.view, own.edit] });
  rememberSession();
  const session = fetcher.getMockImplementation(), hashes: string[] = [];
  fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    if (input.method !== "PUT") { const now = stored; await new Promise((done) => { setTimeout(done, 60); }); return Response.json(now); }
    const body = JSON.parse(await input.clone().text()) as { loadedHash: string; content: typeof stored.content };
    hashes.push(body.loadedHash);
    stored = { ...stored, content: body.content, contentHash: `h${hashes.length}` };
    return new Response(null, { status: 204 });
  });
  render(<SessionProvider><ApiProvider><RouterProvider router={createMemoryRouter(pages, { initialEntries: ["/rnd/documents/d"] })} /></ApiProvider></SessionProvider>);
  await user.click(await screen.findByRole("button", { name: "Edit" }));
  for (const name of ["Dissolution", "Assay"]) {
    await user.click(await screen.findByRole("button", { name: "Add attribute" }));
    const dialog = within(await screen.findByRole("dialog"));
    await user.type(await dialog.findByLabelText(/^Attribute/), name);
    await user.type(dialog.getByLabelText(/^Target/), "Passes");
    await user.type(dialog.getByLabelText(/^Why/), "It matters");
    await user.click(dialog.getByRole("button", { name: "Add attribute" }));
    if (refreshing) act(() => { window.dispatchEvent(new Event("focus")); });
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.queryByText("Changes are not saved yet.")).toBeNull());
    expect(screen.getByText(name)).toBeTruthy();
    expect(screen.getByText("Relief of pain")).toBeTruthy();
  }
  expect(hashes).toEqual(["h0", "h1"]);
  expect(stored.content.productDesign.attributes).toHaveLength(2);
});

it("imports attributes and then risks that name them, and sends every line when the document is saved", async () => {
  const user = userEvent.setup(), own = documentKeys(DocumentKind.design);
  const sent = open("/rnd/documents/d", [own.view, own.edit], { id: "d", kind: DocumentKind.design, code: "RPD-1", title: "Tablet design", version: 1, status: 0, contentHash: "h0", content: { productDesign: { profile: [{ element: 0, target: "Relief of pain" }], attributes: [], risks: [], controls: [] } } });
  await user.click(await screen.findByRole("button", { name: "Edit" }));
  const paste = async (list: string, text: string) => {
    await user.click(await screen.findByRole("button", { name: `Import ${list}` }));
    const dialog = within(await screen.findByRole("dialog"));
    await user.click(await dialog.findByLabelText(/Or paste a table/));
    await user.paste(text);
    return dialog;
  };
  const risks = "| Risk | Source | Effect | Attributes | Severity | Probability | Detectability | Mitigation |\n|---|---|---|---|---|---|---|---|\n| Low hardness | Process parameter | Tablets break | Dissolution; Assay | 4 | 3 | 2 | |";
  let dialog = await paste("risk assessment", risks);
  expect((await dialog.findByRole("alert")).textContent).toContain("is not in this document yet");
  expect(dialog.getByRole("button", { name: "Add lines" }).hasAttribute("disabled")).toBe(true);
  await user.click(dialog.getByRole("button", { name: "Cancel" }));

  dialog = await paste("quality attributes", "Quality attribute\tTarget\tCritical\tJustification\nAssay\t95 to 105 %\tYes\tDose\nDissolution\tAt least 80 %\tCritical\tRelease");
  await user.click(await dialog.findByRole("button", { name: "Add 2 lines" }));
  dialog = await paste("risk assessment", risks);
  await user.click(await dialog.findByRole("button", { name: "Add 1 line" }));
  expect(sent).toEqual([]);
  await user.click(screen.getByRole("button", { name: "Save and close" }));
  await waitFor(() => expect(sent).toHaveLength(1));
  expect(sent[0]).toMatchObject({ path: "/api/v1/rnd/documents/d", body: { loadedHash: "h0", content: { productDesign: { profile: [{ target: "Relief of pain" }],
    attributes: [{ key: "A1", name: "Assay", isCritical: true }, { key: "A2", name: "Dissolution", isCritical: true }], risks: [{ key: "R1", cause: "Low hardness", attributeKeys: ["A1", "A2"], severity: 4 }] } } } });
});

it("offers no import to someone who may only read the document", async () => {
  open("/rnd/documents/d", [documentKeys(DocumentKind.design).view], { id: "d", kind: DocumentKind.design, title: "Tablet design", version: 1, status: 0, content: { productDesign: {} } });
  expect((await screen.findAllByText("Tablet design")).length).toBeGreaterThan(0);
  expect(screen.queryByRole("button", { name: /^Import/ })).toBeNull();
});
