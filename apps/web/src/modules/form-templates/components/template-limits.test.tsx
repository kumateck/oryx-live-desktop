// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { RouteAccess } from "@/components/shell/route-access";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { TemplateEditorPage } from "./template-editor-page";

vi.mock("@/shared/rich-text/rich-text-editor", () => ({ RichTextEditor: ({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) => <input aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} /> }));
beforeAll(() => { Element.prototype.scrollIntoView = () => {}; Element.prototype.hasPointerCapture = () => false; });
afterEach(() => { cleanup(); forgetSession(); vi.unstubAllGlobals(); });

const formId = "019af455-024a-76f0-823c-8ec2e065cbe2", assay = "019af455-024a-76f0-823c-8ec2e065cbe3", look = "019af455-024a-76f0-823c-8ec2e065cbe4";
const resultField = "019af455-024a-76f0-823c-8ec2e065cbe5", lookField = "019af455-024a-76f0-823c-8ec2e065cbe6", noteField = "019af455-024a-76f0-823c-8ec2e065cbe7";
const base = ["CanViewTemplate", "CanEditTemplate", "CanCreateTemplate"], all = [...base, "CanViewTemplateLimits", "CanEditTemplateLimits"];
const template = { id: formId, name: "Sample tablet", type: 0, sections: [
  { id: assay, name: "<p>Assay</p>", description: "<p>95% to 105%</p>", order: 0, fields: [{ id: resultField, rank: 0, required: true, reportOnCoa: true, question: { id: "q1", label: "Assay result", type: 10, options: [] } },
    { id: noteField, rank: 1, required: false, reportOnCoa: true, question: { id: "q2", label: "Remark", type: 0, options: [] } }] },
  { id: look, name: "<p>Description</p>", description: "", order: 1, fields: [{ id: lookField, rank: 0, required: true, reportOnCoa: true, question: { id: "q3", label: "Appearance", type: 5, options: [{ name: "Do not Comply" }, { name: "Complies" }] } }] },
] };
const range = { formFieldId: resultField, appliesTo: 0, rule: { kind: 0, minimum: 95, maximum: 105, unit: "%" } };
const saved = { formId, specifications: 2, sections: [{ formSectionId: assay, revision: 1, limits: [{ limit: range, text: "95% to 105%" }] }] };
interface Write { method: string; path: string; body: string }

function open(permissions = all, options: { limits?: () => Response; save?: () => Response; at?: string } = {}) {
  const backend = stubBackend({ permissions }); rememberSession();
  const session = backend.fetcher.getMockImplementation();
  const writes: Write[] = [], reads: string[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method === "GET") {
      reads.push(path);
      if (path === `/api/v1/form/${formId}`) return Response.json(template);
      if (path === `/api/v1/form/${formId}/limits`) return (options.limits ?? (() => Response.json(saved)))();
      return new Response(null, { status: 404 });
    }
    writes.push({ method: input.method, path, body: await input.text() });
    if (path === "/api/v1/form") return Response.json(formId);
    return path.endsWith("/limits") && options.save ? options.save() : new Response(null, { status: 204 });
  });
  const router = createMemoryRouter([{ path: "/settings/templates", element: <p>All templates</p> }, { path: "/settings/templates/create", element: <RouteAccess><TemplateEditorPage /></RouteAccess> }, { path: "/settings/templates/:id/edit", element: <RouteAccess><TemplateEditorPage /></RouteAccess> }],
    { initialEntries: [options.at ?? `/settings/templates/${formId}/edit`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { writes, reads };
}
const box = () => screen.findByRole("region", { name: "Acceptance limit" });
const type = (name: string, value: string) => fireEvent.change(screen.getByRole("textbox", { name }), { target: { value } });
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const give = async (reason: string) => { const dialog = within(await screen.findByRole("dialog")); fireEvent.change(dialog.getByRole("textbox"), { target: { value: reason } }); fireEvent.click(dialog.getByRole("button", { name: "Save template" })); return dialog; };

it("shows each test's limit beside its name and counts the tests without one", async () => {
  open();
  await box();
  expect(screen.getByRole("button", { name: /Assay.*2 questions.*95% to 105%/ })).toBeTruthy();
  expect(screen.getByRole("button", { name: /Description.*No limit set/ })).toBeTruthy();
  expect(screen.getByText("1 test needs a limit")).toBeTruthy();
  expect(screen.getByRole("combobox", { name: "Unit symbol" })).toHaveProperty("value", "%");
});

it("asks for a reason, says which specifications need approval, and saves only the changed limit", async () => {
  const { writes } = open();
  await box();
  type("Lowest value", "98.5");
  press("Save template");
  expect(await screen.findByText(/2 specifications use this template and need approval again/)).toBeTruthy();
  expect(writes).toHaveLength(0);
  const dialog = await give("too short");
  expect(dialog.getByRole("alert").textContent).toContain("at least 10 characters");
  await give("Updated to the BP 2026 monograph");
  await screen.findByText("All templates");
  expect(writes.map((write) => `${write.method} ${write.path}`)).toEqual([`PUT /api/v1/form/${formId}/limits`]);
  expect(JSON.parse(writes[0]?.body ?? "{}")).toMatchObject({ reason: "Updated to the BP 2026 monograph", sections: [{ formSectionId: assay, revision: 1, limits: [{ formFieldId: resultField, rule: { kind: 0, minimum: 98.5, maximum: 105, unit: "%" } }] }] });
});

it("approves the answers of a dropdown question", async () => {
  const { writes } = open(all, { limits: () => Response.json({ formId, specifications: 0, sections: [] }) });
  fireEvent.click(await screen.findByRole("button", { name: /Description/, expanded: false }));
  const region = within(screen.getAllByRole("region", { name: "Acceptance limit" })[1] ?? document.body);
  fireEvent.click(region.getByRole("button", { name: "Set limit" }));
  expect(screen.getByText("Limit not finished")).toBeTruthy();
  press("Save template");
  expect((await screen.findByText(/^Description: Choose at least one approved answer/))).toBeTruthy();
  for (const [option, choice] of [["Complies", "Approved"], ["Do not Comply", "Fails"]] as const) {
    fireEvent.keyDown(region.getByRole("combobox", { name: option }), { key: "Enter" });
    fireEvent.click(await screen.findByRole("option", { name: choice }));
  }
  press("Save template");
  await screen.findByText("All templates");
  expect(JSON.parse(writes[0]?.body ?? "{}")).toMatchObject({ reason: null, sections: [{ formSectionId: look, revision: 0, limits: [{ formFieldId: lookField, rule: { kind: 8, expectedAnswers: ["Complies"], failingAnswers: ["Do not Comply"] } }] }] });
});

it("does not save while a limit checks a question that was removed", async () => {
  const { writes } = open();
  await box();
  press("Remove Assay result");
  press("Save template");
  expect(await screen.findByText(/^Assay: Choose the question whose answer this limit checks/)).toBeTruthy();
  expect(writes).toHaveLength(0);
});

it("shows limits read-only without the edit key and never sends them", async () => {
  const { writes } = open([...base, "CanViewTemplateLimits"]);
  await box();
  expect(screen.getByRole("textbox", { name: "Lowest value" })).toHaveProperty("disabled", true);
  expect(screen.queryByRole("button", { name: /^(Set limit|Add another limit|Remove limit)$/ })).toBeNull();
  fireEvent.change(screen.getByRole("textbox", { name: "Test 1 name" }), { target: { value: "<p>Assay (HPLC)</p>" } });
  press("Save template");
  await screen.findByText("All templates");
  expect(writes.map((write) => write.path)).toEqual([`/api/v1/form/section/${assay}`]);
});

it("neither reads nor shows limits without the view key", async () => {
  const { reads } = open(base);
  await screen.findByRole("textbox", { name: "Test 1 name" });
  expect(screen.queryByRole("region", { name: "Acceptance limit" })).toBeNull();
  expect(reads.some((path) => path.endsWith("/limits"))).toBe(false);
});

it("reloads the saved limits and says why when the server refuses the change", async () => {
  open(all, { save: () => Response.json({ title: "Conflict", status: 409, detail: "Someone else changed the limits of Assay." }, { status: 409 }) });
  await box();
  type("Lowest value", "90");
  press("Save template");
  await give("Updated to the BP 2026 monograph");
  expect(await screen.findByText(/limits were not saved/)).toBeTruthy();
  await waitFor(() => expect(screen.getByRole("textbox", { name: "Lowest value" })).toHaveProperty("value", "95"));
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("keeps the template editable when its limits cannot be loaded", async () => {
  open(all, { limits: () => new Response(null, { status: 404 }) });
  expect(await screen.findByText(/acceptance limits could not be loaded/)).toBeTruthy();
  expect(screen.getByRole("textbox", { name: "Test 1 name" })).toBeTruthy();
});

it("copies the limits to the new template's own questions", async () => {
  const { writes } = open(all, { at: `/settings/templates/create?copyFrom=${formId}` });
  await box();
  fireEvent.change(screen.getByRole("textbox", { name: /Template name/ }), { target: { value: "Sample tablet copy" } });
  press("Create template");
  await screen.findByText("All templates");
  expect(writes.map((write) => write.path)).toEqual(["/api/v1/form", `/api/v1/form/${formId}/limits`]);
  expect(JSON.parse(writes[1]?.body ?? "{}")).toMatchObject({ reason: null, sections: [{ formSectionId: assay, revision: 0, limits: [{ formFieldId: resultField }] }] });
});
