// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { MaterialSpecificationDetailPage } from "@/modules/material-specifications/components/material-specification-pages";
import { ProductSpecificationDetailPage } from "@/modules/product-specifications/components/product-specification-pages";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";

afterEach(() => { cleanup(); forgetSession(); });
const range = (minimum: number, maximum: number) => ({ formFieldId: "result", appliesTo: 0, rule: { kind: 0, minimum, maximum, unit: "%" } });
const tests = [
  { formSectionId: "assay", name: "Assay", microbial: false, revision: 0, questions: [{ formFieldId: "result", label: "Assay result", type: 10, options: [] }], templateLimits: [{ limit: range(95, 105), text: "95% to 105%" }], limits: [] },
  { formSectionId: "water", name: "Water", microbial: false, revision: 3, reason: "Registered limit", savedBy: "Ama Mensah", savedAt: "2026-12-26T10:00:00Z",
    questions: [{ formFieldId: "moisture", label: "Water content", type: 0, options: [] }], templateLimits: [{ limit: { formFieldId: "moisture", rule: { kind: 1, maximum: 5, unit: "%" } }, text: "NMT 5%" }],
    limits: [{ limit: { formFieldId: "moisture", rule: { kind: 1, maximum: 3, unit: "%" } }, text: "NMT 3%" }] },
  { formSectionId: "ecoli", name: "E. coli", microbial: true, revision: 0, questions: [{ formFieldId: "growth", label: "Growth", type: 0, options: [], microbialLimit: "Absence of Escherichia coli in 1 g" }], templateLimits: [], limits: [] },
];
const pages = {
  raw: { path: "material-specifications", list: "/qc/material-specification", page: <MaterialSpecificationDetailPage />, item: { material: { id: "m", name: "Maize starch", code: "RM-1", kind: 0 } }, view: "CanViewRawMaterialAcceptanceLimits", edit: "CanEditRawMaterialAcceptanceLimits", base: "CanViewRawMaterialSpecifications" },
  packaging: { path: "material-specifications", list: "/qc/material-specification", page: <MaterialSpecificationDetailPage />, item: { material: { id: "m", name: "Amber bottle", code: "PM-1", kind: 1 } }, view: "CanViewPackagingMaterialAcceptanceLimits", edit: "CanEditPackagingMaterialAcceptanceLimits", base: "CanViewPackagingMaterialSpecifications" },
  product: { path: "product-specifications", list: "/qc/product-specification", page: <ProductSpecificationDetailPage />, item: { product: { id: "p", name: "Sample tablet", code: "FG-1" }, testStage: 2 }, view: "CanViewProductAcceptanceLimits", edit: "CanEditProductAcceptanceLimits", base: "CanViewProductSpecifications" },
};
type Kind = keyof typeof pages;
const kinds = ["raw", "packaging", "product"] as const;

function open(kind: Kind, permissions: string[], refusal?: string) {
  const entry = pages[kind];
  const backend = stubBackend({ permissions: [entry.base, ...permissions] });
  const session = backend.fetcher.getMockImplementation();
  const calls: { method: string; path: string; body: string }[] = [];
  rememberSession();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = new URL(input.url).pathname;
    if (path === `/api/v1/${entry.path}/s1/acceptance-limits`) {
      calls.push({ method: input.method, path, body: input.method === "GET" ? "" : await input.clone().text() });
      return input.method === "PUT" && refusal ? Response.json({ title: "Conflict", detail: refusal, errors: [{ code: "SpecificationLimit.Changed", description: refusal }] }, { status: 409 }) : Response.json({ specificationId: "s1", tests });
    }
    if (path === `/api/v1/${entry.path}/s1`) return Response.json({ id: "s1", specificationNumber: "SPC-1", revisionNumber: "01", form: { id: "f1", name: "Template" }, isVerified: true, ownLimits: [{ formSectionId: "water", text: "NMT 3%" }], ...entry.item });
    if (path === "/api/v1/form/f1") return Response.json({ name: "Template", sections: [{ id: "assay", name: "Assay", description: "95 to 105", order: 0 }, { id: "water", name: "Water", description: "Not more than five", order: 1 }] });
    if (path === "/api/v1/form/section") return Response.json({ data: [] });
    return new Response(null, { status: 404 });
  });
  render(<SessionProvider><ApiProvider><RouterProvider router={createMemoryRouter([{ path: `${entry.list}/:id/details`, element: entry.page }], { initialEntries: [`${entry.list}/s1/details`] })} /></ApiProvider></SessionProvider>);
  return calls;
}
async function openDialog() {
  await userEvent.click(await screen.findByRole("button", { name: "Acceptance limits" }));
  const dialog = await screen.findByRole("dialog");
  await within(dialog).findByText("Assay");
  return dialog;
}

describe.each(kinds)("a %s specification's own limits", (kind) => {
  const others = kinds.filter((entry) => entry !== kind).flatMap((entry) => [pages[entry].view, pages[entry].edit]);
  it("are not offered or requested without its own view key", async () => {
    const calls = open(kind, others);
    await screen.findByRole("heading", { name: /SPC-1/ });
    expect(screen.queryByRole("button", { name: "Acceptance limits" })).toBeNull();
    expect(calls).toEqual([]);
  });
  it("can be read but not changed without its edit key", async () => {
    open(kind, [pages[kind].view, ...others.filter((key) => key.startsWith("CanEdit"))]);
    const dialog = await openDialog();
    expect(within(dialog).getByText("95% to 105%")).toBeTruthy();
    expect(within(dialog).getByText("NMT 3%")).toBeTruthy();
    expect(within(dialog).queryByRole("button", { name: /^(Change|Set limit|Use the template)/ })).toBeNull();
    expect(within(dialog).queryByLabelText("Reason for the change")).toBeNull();
  });
  it("change one test, with a reason, and leave the others alone", async () => {
    const calls = open(kind, [pages[kind].view, pages[kind].edit]);
    const dialog = await openDialog();
    await userEvent.click(within(dialog).getByRole("button", { name: "Change for Assay" }));
    // The change starts from the template's limit. Water's own limit has its box too, so Assay's is the first.
    const lowest = within(dialog).getByLabelText("Lowest value");
    await userEvent.clear(lowest); await userEvent.type(lowest, "98");
    await userEvent.click(within(dialog).getByRole("button", { name: "Save limits" }));
    expect((await within(dialog).findByRole("alert")).textContent).toContain("at least 10 characters");
    await userEvent.type(within(dialog).getByLabelText("Reason for the change"), "Limit in the registered dossier");
    await userEvent.click(within(dialog).getByRole("button", { name: "Save limits" }));
    await expect.poll(() => calls.filter((call) => call.method === "PUT").length).toBe(1);
    const body = JSON.parse(calls.find((call) => call.method === "PUT")?.body ?? "{}");
    expect(body).toMatchObject({ reason: "Limit in the registered dossier", sections: [{ formSectionId: "assay", revision: 0, limits: [{ formFieldId: "result", rule: { kind: 0, minimum: 98, maximum: 105, unit: "%" } }] }] });
    expect(body.sections).toHaveLength(1);
  });
});

describe("acceptance limits of a specification", () => {
  const allowed = [pages.raw.view, pages.raw.edit];
  it("go back to the template's limit", async () => {
    const calls = open("raw", allowed);
    const dialog = await openDialog();
    await userEvent.click(within(dialog).getByRole("button", { name: "Use the template's limit for Water" }));
    expect(within(dialog).getByText("NMT 5%")).toBeTruthy();
    await userEvent.type(within(dialog).getByLabelText("Reason for the change"), "Back to the shared limit");
    await userEvent.click(within(dialog).getByRole("button", { name: "Save limits" }));
    await expect.poll(() => calls.filter((call) => call.method === "PUT").length).toBe(1);
    expect(JSON.parse(calls.find((call) => call.method === "PUT")?.body ?? "{}").sections).toEqual([{ formSectionId: "water", revision: 3, limits: [] }]);
  });
  it("keep the edit when the server refuses it, and are not lost by closing", async () => {
    open("raw", allowed, "Someone else changed the limits of Water.");
    const dialog = await openDialog();
    await userEvent.click(within(dialog).getByRole("button", { name: "Use the template's limit for Water" }));
    await userEvent.keyboard("{Escape}");
    expect(within(dialog).getByRole("alert").textContent).toContain("choose Cancel to discard");
    await userEvent.type(within(dialog).getByLabelText("Reason for the change"), "Back to the shared limit");
    await userEvent.click(within(dialog).getByRole("button", { name: "Save limits" }));
    expect(await within(dialog).findByText(/Someone else changed the limits of Water/)).toBeTruthy();
    expect(within(dialog).getByLabelText<HTMLTextAreaElement>("Reason for the change").value).toBe("Back to the shared limit");
  });
  it("do not offer a second limit on a question under a microbial limit", async () => {
    open("raw", allowed);
    const dialog = await openDialog();
    expect(within(dialog).getByText(/Absence of Escherichia coli in 1 g/)).toBeTruthy();
    expect(within(dialog).getByText("Microbial limit")).toBeTruthy();
    expect(within(dialog).queryByRole("button", { name: "Set limit for E. coli" })).toBeNull();
  });
  it("replace the template's wording on the specification itself", async () => {
    open("raw", []);
    expect(await screen.findByText("NMT 3%")).toBeTruthy();
    expect(screen.queryByText("Not more than five")).toBeNull();
    expect(screen.getByText("95 to 105")).toBeTruthy();
  });
});
