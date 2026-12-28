// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { QaProductWorkspace } from "../../hooks/use-product-workspace";
import { productDetailSchema } from "../../schemas/product-detail-schema";
import { ProductTabs } from "../detail/product-tabs";

const product = productDetailSchema.parse({ id: "658da105-a506-44a9-8ff5-8d005a54f294", name: "Blopen Gel" });
const view = "CanViewProductReleaseTests", edit = "CanEditProductReleaseTests";
const standard = { number: 0, intermediate: false, bulk: false, finished: true, finishedMicrobialRequired: true, history: [],
  gaps: [{ stage: 2, kind: 0, analysisType: 1 }, { stage: 2, kind: 1, analysisType: null }] };
const changed = { ...standard, number: 1, bulk: true, gaps: [], history: [{ number: 1, intermediate: false, bulk: true, finished: true, reason: "Liquid product",
  changedAt: "2026-12-26T09:00:00Z", changedBy: { id: "u1", name: "Ama Mensah" } }] };

afterEach(() => { cleanup(); forgetSession(); });

function open(permissions: string[], conflict = false, tab = "release-tests") {
  const backend = stubBackend({ permissions, departmentType: 1 });
  rememberSession();
  const original = backend.fetcher.getMockImplementation();
  const calls: { method: string; body: string }[] = [];
  let current: object = standard;
  backend.fetcher.mockImplementation(async (input, init) => {
    if (input instanceof Request && new URL(input.url).pathname === `/api/v1/product/${product.id}/release-tests`) {
      calls.push({ method: input.method, body: await input.clone().text() });
      if (input.method === "GET") return Response.json(current);
      if (conflict) return Response.json({ title: "Conflict", errors: [{ code: "ReleaseTests.Changed", description: "The required tests changed since you opened them." }] }, { status: 409 });
      current = changed;
      return new Response(null, { status: 204 });
    }
    return original ? original(input, init) : new Response(null, { status: 500 });
  });
  const router = createMemoryRouter([{ path: "/:id", element: <QaProductWorkspace><ProductTabs product={product} /></QaProductWorkspace> }],
    { initialEntries: [`/${product.id}?tab=${tab}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}
const saves = (calls: { method: string }[]) => calls.filter((call) => call.method === "PUT");

it("shows the standard list and what a new batch would be missing, without a change button for a viewer", async () => {
  const calls = open([view]);
  expect(await screen.findByText(/needs exactly one verified microbial analytical raw data document/)).toBeTruthy();
  expect(screen.getByText(/No critical step of the procedure asks for the finished test/)).toBeTruthy();
  expect(screen.getByText("Standard list")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Change required tests" })).toBeNull();
  expect(saves(calls)).toHaveLength(0);
});

it("does not open or ask for the list without its view key", async () => {
  const calls = open(["CanViewQaProductBom", edit]);
  await screen.findByRole("tab", { name: "Active BOM" });
  expect(screen.queryByRole("tab", { name: "Release tests" })).toBeNull();
  expect(calls).toHaveLength(0);
});

it("saves a change with its reason and shows it in the history", async () => {
  const calls = open([view, edit]);
  fireEvent.click(await screen.findByRole("button", { name: "Change required tests" }));
  fireEvent.click(await screen.findByRole("button", { name: "Save" }));
  expect(await screen.findByText("Give the reason for this change")).toBeTruthy();
  expect(saves(calls)).toHaveLength(0);
  fireEvent.click(screen.getByRole("checkbox", { name: /Bulk/ }));
  fireEvent.change(screen.getByRole("textbox", { name: /Reason/ }), { target: { value: "Liquid product" } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByText("Liquid product")).toBeTruthy();
  expect(JSON.parse(calls.find((call) => call.method === "PUT")?.body ?? "{}")).toEqual({ intermediate: false, bulk: true, finished: true, reason: "Liquid product", seenNumber: 0 });
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

it("needs one stage, warns when the finished stage is left out, and keeps the form open when the list changed meanwhile", async () => {
  const calls = open([view, edit], true);
  fireEvent.click(await screen.findByRole("button", { name: "Change required tests" }));
  fireEvent.click(await screen.findByRole("checkbox", { name: /Finished/ }));
  expect(await screen.findByText(/no test of the finished product/)).toBeTruthy();
  fireEvent.change(screen.getByRole("textbox", { name: /Reason/ }), { target: { value: "Bulk only" } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByText(/At least one stage must be tested/)).toBeTruthy();
  expect(saves(calls)).toHaveLength(0);
  fireEvent.click(screen.getByRole("checkbox", { name: /Bulk/ }));
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByText(/The required tests changed since you opened them/)).toBeTruthy();
  expect(screen.getByRole("dialog")).toBeTruthy();
});

it("warns beside the procedure only for people who may see the required tests", async () => {
  open(["CanViewQaProductProcedure", view], false, "procedure");
  expect(await screen.findByText(/No critical step of the procedure asks for the finished test/)).toBeTruthy();
  cleanup(); forgetSession();
  const calls = open(["CanViewQaProductProcedure"], false, "procedure");
  await screen.findByRole("tab", { name: /Procedure/ });
  expect(screen.queryByText(/No critical step/)).toBeNull();
  expect(calls).toHaveLength(0);
});
