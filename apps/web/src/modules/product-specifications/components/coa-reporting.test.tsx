// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { chooseAction } from "@/test/menu";
import { SessionProvider } from "@/shared/auth/session-provider";
import { ApiProvider } from "@/shared/api/api-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { ProductSpecificationDetailPage } from "./product-specification-pages";

afterEach(() => { cleanup(); forgetSession(); });
// The output and unit pickers are Radix selects, which need pointer capture that jsdom lacks.
HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
const field = (id: string, section: string, label: string, template: boolean) => ({ formFieldId: id, formSectionId: section, sectionName: label, questionLabel: label, questionType: 0, templateReportOnCoa: template, override: null, reportOnCoa: template });
const reporting = { specificationId: "spec-a", analysisType: 1, formId: "micro", reason: null, savedAt: null,
  fields: [field("tamc", "s-tamc", "TAMC", true), field("media", "s-media", "Culture media verification", true), field("conclusion", "s-conclusion", "Conclusion", false)] };
const uniformity = { ...field("uniformity", "s-uniformity", "Uniformity of content weight", true), questionType: 9, outputChoice: null,
  outputs: [{ key: "contentWeight", label: "Weight of content" }, { key: "averageContentWeight", label: "Average content weight (content ÷ 20)" },
    { key: "averageCapsuleWeight", label: "Average weight of capsule (bulk ÷ 20)" }, { key: "plusDeviation", label: "+ Dev", unit: "%" }, { key: "minusDeviation", label: "- Dev", unit: "%" }] };
/** The chemical reporting response; a test may replace its fields. */
type FixtureField = ReturnType<typeof field> & { outputChoice?: null; outputs?: { key: string; label: string; unit?: string }[];
  outputsRevision?: number; pendingRevision?: { revision: number; status: number } };
type ChemicalReporting = { specificationId: string; analysisType: number; formId: string; reason: null; savedAt: null; fields: FixtureField[] };
let chemical: ChemicalReporting = { specificationId: "spec-a", analysisType: 0, formId: "form", reason: null, savedAt: null, fields: [uniformity] };
const usualChemical = chemical;
afterEach(() => { chemical = usualChemical; });
function open(extra: string[]) {
  const backend = stubBackend({ permissions: ["CanViewProductSpecifications", ...extra] });
  const session = backend.fetcher.getMockImplementation();
  const calls: { method: string; body: string }[] = [];
  rememberSession();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = new URL(input.url).pathname;
    if (path === "/api/v1/product-specifications/spec-a/coa-reporting/0") {
      calls.push({ method: input.method, body: input.method === "GET" ? "" : await input.clone().text() });
      return Response.json(chemical);
    }
    if (path === "/api/v1/product-specifications/spec-a/coa-reporting/1") {
      calls.push({ method: input.method, body: input.method === "GET" ? "" : await input.clone().text() });
      return Response.json(reporting);
    }
    if (path === "/api/v1/product-specifications/spec-a") return Response.json({ id: "spec-a", specificationNumber: "QCD/SPC/FP/120", product: { id: "product-a", name: "Paracetamol 120mg Syrup" }, testStage: 2,
      form: { id: "form", name: "Chemical" }, microbialFormId: "micro", microbialForm: { id: "micro", name: "Microbial" } });
    if (path === "/api/v1/form/form" || path === "/api/v1/form/micro") return Response.json({ id: "form", name: "Template", sections: [] });
    if (path === "/api/v1/form/section") return Response.json({ data: [] });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/qc/product-specification/:id/details", element: <ProductSpecificationDetailPage /> }], { initialEntries: ["/qc/product-specification/spec-a/details"] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls };
}

it("does not offer or query the reported tests without the view key", async () => {
  const { calls } = open(["CanEditProductSpecification", "CanEditProductCoaReportedTests"]);
  await screen.findByRole("heading", { name: /QCD\/SPC\/FP\/120/ });
  expect(screen.queryByRole("button", { name: /Tests on COA/ })).toBeNull();
  expect(calls).toEqual([]);
});
it("shows the reported tests read-only without the edit key", async () => {
  const { calls } = open(["CanViewProductCoaReportedTests"]);
  await chooseAction(/Tests on COA/, "Microbial tests");
  const dialog = await screen.findByRole("dialog");
  expect(await within(dialog).findAllByText("Culture media verification")).not.toHaveLength(0);
  expect(within(dialog).queryByRole("button", { name: "Edit reported tests" })).toBeNull();
  expect(within(dialog).getByRole("switch", { name: "Report TAMC on COA" }).hasAttribute("disabled")).toBe(true);
  expect(calls.filter((call) => call.method === "PUT")).toEqual([]);
});
it("saves only the choices that differ from the template, with a reason", async () => {
  const { calls } = open(["CanViewProductCoaReportedTests", "CanEditProductCoaReportedTests"]);
  await chooseAction(/Tests on COA/, "Microbial tests");
  const dialog = await screen.findByRole("dialog");
  await userEvent.click(await within(dialog).findByRole("button", { name: "Edit reported tests" }));
  await userEvent.click(within(dialog).getByRole("switch", { name: "Report Culture media verification on COA" }));
  fireEvent.change(within(dialog).getByLabelText("Reason for the change"), { target: { value: "Media verification is a lab control, not a result." } });
  await userEvent.click(within(dialog).getByRole("button", { name: "Save reported tests" }));
  await waitFor(() => expect(calls.filter((call) => call.method === "PUT")).toHaveLength(1));
  expect(JSON.parse(calls.find((call) => call.method === "PUT")?.body ?? "{}")).toEqual({
    reason: "Media verification is a lab control, not a result.", overrides: [{ formFieldId: "media", reportOnCoa: false }], outputs: [] });
});
it("chooses a chemical formula's printed outputs and the output compared with the specification, in mg", async () => {
  const { calls } = open(["CanViewProductCoaReportedTests", "CanEditProductCoaReportedTests"]);
  await chooseAction(/Tests on COA/, "Chemical tests");
  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getByRole("heading", { name: "Chemical tests on the COA" })).toBeTruthy();
  await userEvent.click(await within(dialog).findByRole("button", { name: "Edit reported tests" }));
  for (const output of ["Weight of content", "Average weight of capsule (bulk ÷ 20)"])
    await userEvent.click(within(dialog).getByRole("checkbox", { name: output }));
  await userEvent.click(within(dialog).getByRole("combobox", { name: "Output of Uniformity of content weight compared with the specification" }));
  await userEvent.click(await screen.findByRole("option", { name: "Average content weight (content ÷ 20)" }));
  await userEvent.click(within(dialog).getByRole("combobox", { name: "Unit of Uniformity of content weight compared with the specification" }));
  await userEvent.click(await screen.findByRole("option", { name: "Recorded in g, report in mg" }));
  fireEvent.change(within(dialog).getByLabelText("Reason for the change"), { target: { value: "The specification states average content in mg." } });
  await userEvent.click(within(dialog).getByRole("button", { name: "Save reported tests" }));
  await waitFor(() => expect(calls.filter((call) => call.method === "PUT")).toHaveLength(1));
  expect(JSON.parse(calls.find((call) => call.method === "PUT")?.body ?? "{}")).toEqual({
    reason: "The specification states average content in mg.", overrides: [],
    outputs: [{ formFieldId: "uniformity", reportedOutputKeys: ["averageContentWeight", "plusDeviation", "minusDeviation"], comparedOutputKey: "averageContentWeight", comparedUnit: 1 }] });
});

it("names the formula revision the outputs come from and warns of a newer one awaiting approval", async () => {
  chemical = { ...usualChemical, fields: [field("average", "s-average", "Average weight", true),
    { ...uniformity, outputsRevision: 3, pendingRevision: { revision: 4, status: 1 } }] };
  open(["CanViewProductCoaReportedTests", "CanEditProductCoaReportedTests"]);
  await chooseAction(/Tests on COA/, "Chemical tests");
  const dialog = await screen.findByRole("dialog");
  expect(await within(dialog).findByText("Formula revision 4 is in review and not approved yet. "
    + "The outputs listed are from revision 3; the new revision's outputs appear here once it is approved.")).toBeTruthy();
  expect(within(dialog).getByText(/from formula revision 3/)).toBeTruthy();
  await userEvent.click(within(dialog).getByRole("button", { name: "Edit reported tests" }));
  // Only the formula test has outputs to choose; the plain test shows no empty output list.
  expect(within(dialog).getAllByText(/Outputs printed on the COA/)).toHaveLength(1);
});
