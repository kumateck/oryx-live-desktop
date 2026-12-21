// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";
import { RouteAccess } from "@/components/shell/route-access";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { buildFormulaRevisionDraft, type FormulaRevisionDraft } from "@/shared/formula/builder/definition-adapter";
import { emptyTable, serializeTableConfig } from "@/shared/questions/table-question";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { FormulaQuestionPage } from "./formula-question-page";
import { QuestionsPage } from "./questions-page";
import { TableQuestionPage } from "./table-question-page";

const allowed = ["CanViewQuestions", "CanCreateQuestions"];
const table = serializeTableConfig({ ...emptyTable(), rows: 2, cols: 2, cellConfigs: { "0-0": { type: "label", label: "Weight" } } });
const stored = JSON.stringify({ type: 0, expression: ":weight*2", variableScopes: {} });
const latest = JSON.stringify({ type: 0, expression: ":weight*3", variableScopes: {} });
const universal = JSON.stringify({ type: 3, expression: ":sample1Avg / :standardAvg * 100", headers: ["Standard", "Sample 1"], numberOfReadings: 3, numberOfSamples: 1 });
const rows = [
  { id: "q-choice", label: "Appearance", type: 4, reference: "STP-1", description: "Look at it", isMultiSelect: false, options: [{ name: "White" }, { name: "Blue" }], createdAt: "2026-12-01T08:00:00Z" },
  { id: "q-cfu", label: "TAMC result", type: 19, reference: "", description: "", isMultiSelect: false, options: [{ name: "cfu/mL" }], createdAt: "2026-12-01T08:00:00Z" },
  { id: "q-table", label: "Weights", type: 13, reference: "", description: "", isMultiSelect: false, options: [{ name: table }], createdAt: "2026-12-01T08:00:00Z" },
  { id: "q-formula", label: "Assay", type: 10, reference: "", description: "", isMultiSelect: false, options: [{ name: stored }], createdAt: "2026-12-01T08:00:00Z" },
  { id: "q-universal", label: "Content", type: 10, reference: "", description: "", isMultiSelect: false, options: [{ name: universal }], createdAt: "2026-12-01T08:00:00Z" },
];
let draft: FormulaRevisionDraft;
beforeAll(async () => { draft = await buildFormulaRevisionDraft(":weight*3", "Simple"); });
afterEach(() => { cleanup(); forgetSession(); });

function open(address: string, permissions = allowed, revisionsFail = false) {
  const backend = stubBackend({ permissions });
  const session = backend.fetcher.getMockImplementation();
  const writes: { method: string; path: string; body: unknown }[] = [];
  // In review: the original is locked, its copy is not.
  const revision = { id: "r2", formulaDefinitionId: "d1", questionId: "q-formula", revision: 2, definitionHash: draft.definitionHash, formulaLanguageVersion: draft.formulaLanguageVersion,
    numericPolicyVersion: draft.numericPolicyVersion, presentationPreset: draft.presentationPreset, authoringPayload: latest, status: 1, statusName: "InReview", definition: draft.definition, testCases: draft.testCases,
    createdById: "u1", reviewedById: null, reviewedAt: null, approvedById: null, approvedAt: null, effectiveAt: null };
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method !== "GET") { writes.push({ method: input.method, path, body: await input.clone().json() }); return Response.json("new-question"); }
    if (path === "/api/v1/form/question") return Response.json({ data: rows, pageIndex: 1, pageCount: 1, totalRecordCount: rows.length });
    const one = rows.find((row) => path === `/api/v1/form/question/${row.id}`);
    if (one) return Response.json(one);
    if (path.endsWith("/revisions")) return revisionsFail ? Response.json({ errors: [{ code: "Down", description: "Try later." }] }, { status: 500 }) : Response.json(path.includes("q-formula") ? [revision] : []);
    return new Response(null, { status: 404 });
  });
  rememberSession();
  const router = createMemoryRouter([
    { path: "/settings/questions", element: <RouteAccess><QuestionsPage /></RouteAccess> },
    { path: "/settings/questions/table/create", element: <RouteAccess><TableQuestionPage /></RouteAccess> },
    { path: "/settings/questions/formula/create", element: <RouteAccess><FormulaQuestionPage /></RouteAccess> },
  ], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { writes, router };
}
const nameField = () => screen.findByRole("textbox", { name: /^Question/ });
async function duplicate(label: string) {
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: `Actions for ${label}` }));
  await user.click(await screen.findByRole("menuitem", { name: "Duplicate" }));
  return user;
}

describe("duplicating a question", () => {
  it("fills a new standard question from the original and creates it under the changed name", async () => {
    const { writes } = open("/settings/questions");
    const user = await duplicate("Appearance");
    const name = await nameField();
    expect(name).toHaveProperty("value", "Copy of Appearance");
    await user.clear(name); await user.type(name, "Colour");
    await user.click(screen.getByRole("button", { name: "Add question" }));
    await waitFor(() => expect(writes).toHaveLength(1));
    expect(writes[0]).toMatchObject({ method: "POST", path: "/api/v1/form/question", body: { label: "Colour", type: 4, reference: "STP-1", description: "Look at it", options: [{ name: "White" }, { name: "Blue" }] } });
  });

  it("keeps the reporting unit of a CFU calculation", async () => {
    const { writes } = open("/settings/questions");
    const user = await duplicate("TAMC result");
    await nameField();
    await user.click(screen.getByRole("button", { name: "Add question" }));
    await waitFor(() => expect(writes[0]).toMatchObject({ method: "POST", body: { label: "Copy of TAMC result", type: 19, options: [{ name: "cfu/mL" }] } }));
  });

  it("opens a table question's copy on the create page with the same table", async () => {
    const { writes, router } = open("/settings/questions");
    const user = await duplicate("Weights");
    await waitFor(() => expect(router.state.location.pathname + router.state.location.search).toBe("/settings/questions/table/create?copyFrom=q-table"));
    await waitFor(async () => expect(await nameField()).toHaveProperty("value", "Copy of Weights"));
    await user.click(screen.getByRole("button", { name: "Create table question" }));
    await waitFor(() => expect(writes[0]).toMatchObject({ method: "POST", path: "/api/v1/form/question", body: { label: "Copy of Weights", type: 13, options: [{ name: table }] } }));
  });

  it("copies the latest formula, unlocked, as a new governed question", async () => {
    const { writes } = open("/settings/questions/formula/create?copyFrom=q-formula");
    await waitFor(async () => expect(await nameField()).toHaveProperty("value", "Copy of Assay"));
    const create = screen.getByRole("button", { name: "Create formula question" });
    expect(create).toHaveProperty("disabled", false);
    await userEvent.setup().click(create);
    await waitFor(() => expect(writes).toHaveLength(1));
    expect(writes[0]?.method).toBe("POST");
    expect(writes[0]?.path).not.toContain("q-formula");
    expect(JSON.stringify(writes[0]?.body)).toContain("Copy of Assay");
    expect(JSON.stringify(writes[0]?.body)).toContain(":weight*3");
  });

  it("keeps a Universal formula's type and expression", async () => {
    const { writes } = open("/settings/questions/formula/create?copyFrom=q-universal");
    await waitFor(async () => expect(await nameField()).toHaveProperty("value", "Copy of Content"));
    await userEvent.setup().click(screen.getByRole("button", { name: "Create formula question" }));
    await waitFor(() => expect(writes).toHaveLength(1));
    const sent = z.object({ question: z.object({ label: z.string(), options: z.array(z.object({ name: z.string() })) }) }).parse(writes[0]?.body);
    expect(sent.question.label).toBe("Copy of Content");
    expect(JSON.parse(sent.question.options[0]?.name ?? "{}")).toMatchObject({ type: 3, expression: ":sample1Avg / :standardAvg * 100", headers: ["Standard", "Sample 1"], numberOfReadings: 3, numberOfSamples: 1 });
  });

  it("does not copy an older formula when the revisions cannot be loaded", async () => {
    open("/settings/questions/formula/create?copyFrom=q-formula", allowed, true);
    expect(await screen.findByRole("heading", { name: "Question unavailable" }, { timeout: 5000 })).toBeTruthy();
    expect(screen.getByText(/could not complete the request/)).toBeTruthy();
  });

  it("is not offered, and its page is refused, without the create permission", async () => {
    const { writes } = open("/settings/questions", ["CanViewQuestions", "CanEditQuestions"]);
    await userEvent.setup().click(await screen.findByRole("button", { name: "Actions for Appearance" }));
    expect(await screen.findByRole("menuitem", { name: "Edit" })).toBeTruthy();
    expect(screen.queryByRole("menuitem", { name: "Duplicate" })).toBeNull();
    cleanup();
    open("/settings/questions/table/create?copyFrom=q-table", ["CanViewQuestions", "CanEditQuestions"]);
    await waitFor(() => expect(screen.queryByRole("button", { name: "Create table question" })).toBeNull());
    expect(writes).toHaveLength(0);
  });
});
