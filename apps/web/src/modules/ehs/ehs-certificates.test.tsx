// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { modules } from "@/modules/registry";
import { routeAccessPolicy } from "@/modules/registry-model";
import { settingsBackend, type SettingsCall } from "@/modules/settings-support/testing";
import MyWork from "@/pages/(workspace)/ehs/page";
import Certificates from "@/pages/(workspace)/ehs/certificates/page";
import { canAccess } from "@/shared/auth/access";
import { forgetSession } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import { certificateFormSchema } from "./schemas/certificate-schema";
import { mount } from "./testing";

HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const own = { id: "one", skillId: "forklift", certificate: "Forklift", completedOn: "2025-01-05T00:00:00Z", expiresOn: "2027-01-05T00:00:00Z", documentNumber: "FL-17", issuedBy: "Example Safety School", state: 1, files: [{ id: "scan", name: "forklift.pdf", contentType: "application/pdf", size: 10, showsInjury: false }] };
const row = { ...own, employeeId: "ama", name: "Ama Example", department: "Stores", left: false, trainer: null, note: null, recordedBy: "Kofi Worker", withdrawnReason: null };
const rows = [row, { ...row, id: "two", employeeId: "yaw", name: "Yaw Example", left: true, state: 3, withdrawnReason: "Wrong person", files: [] }, { ...row, id: "three", employeeId: "esi", name: "Esi Example", state: 4, files: [] }];
const options = { certificates: [{ id: "forklift", name: "Forklift", validMonths: 24, usuallyIssuedBy: "Example Safety School" }, { id: "aid", name: "First aid", validMonths: null, usuallyIssuedBy: null }], departments: [{ id: "stores", name: "Stores" }] };
const people = [{ id: "ama", name: "Ama Example", department: "Stores" }, { id: "esi", name: "Esi Example", department: null }];
const all = ["CanViewSafetyCertificates", "CanRecordSafetyCertificate", "CanWithdrawSafetyCertificate", "CanAddEhsFile", "CanViewEhsFile"];

function open(keys: string[], upload: () => Response = () => Response.json({ id: "new" })) {
  const calls = settingsBackend(keys, (request) => {
    const path = new URL(request.url).pathname.replace("/api/v1/ehs", "");
    if (path === "/certificates" && request.method === "POST") return Response.json(["made"]);
    if (path === "/certificates") return Response.json({ data: rows, pageIndex: 1, pageCount: 1, totalRecordCount: rows.length });
    if (path === "/certificates/options") return Response.json(options);
    if (path === "/certificates/people") return Response.json(people);
    if (path === "/my-work/certificates") return Response.json([own]);
    if (path.startsWith("/files/")) return upload();
    return new Response(null, { status: request.method === "GET" ? 404 : 204 });
  });
  mount("/ehs/certificates", "/ehs/certificates", <Certificates />);
  return calls;
}
const writes = (calls: SettingsCall[]) => calls.filter((call) => call.method !== "GET");
const choose = async (label: RegExp, name: RegExp) => { await userEvent.click(await screen.findByRole("combobox", { name: label })); await userEvent.click(await screen.findByRole("option", { name })); };

it("opens the page only with its own key", () => {
  const rule = routeAccessPolicy(modules, "/ehs/certificates");
  if (!rule) throw new Error("No access rule");
  const may = (keys: string[]) => canAccess(rule.access, { state: "authenticated", permissions: new Set(keys) });
  expect(may(["CanViewSafetyCertificates"])).toBe(true);
  expect(may(["CanViewTrainingRecords", "CanRecordSafetyCertificate", "CanWithdrawSafetyCertificate", "CanViewOwnEhsWork", "CanViewAllEhsAudits"])).toBe(false);
});

it("shows who holds what without a way to change it to somebody who may only look", async () => {
  const calls = open(["CanViewSafetyCertificates"]);
  expect(await screen.findByText("Ama Example")).toBeTruthy();
  expect(screen.getByText("Left")).toBeTruthy();
  expect(screen.getByText("Wrong person")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Record a certificate" })).toBeNull();
  expect(screen.queryByRole("button", { name: /^Actions for/ })).toBeNull();
  expect(calls.some((call) => call.path.endsWith("/people"))).toBe(false);
});

it("offers withdrawing only for what still counts, and asks for a reason", async () => {
  const calls = open(["CanViewSafetyCertificates", "CanWithdrawSafetyCertificate"]);
  expect(await screen.findByRole("button", { name: "Actions for Ama Example, Forklift" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Actions for Yaw Example, Forklift" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Actions for Esi Example, Forklift" })).toBeNull();
  await openMenu("Actions for Ama Example, Forklift");
  expect(screen.queryByRole("menuitem", { name: "Add files" })).toBeNull();
  fireEvent.click(screen.getByRole("menuitem", { name: "Withdraw" }));
  const dialog = within(await screen.findByRole("dialog"));
  await userEvent.click(dialog.getByRole("button", { name: "Withdraw certificate" }));
  expect(writes(calls)).toHaveLength(0);
  fireEvent.change(dialog.getByRole("textbox"), { target: { value: "Recorded for the wrong person" } });
  await userEvent.click(dialog.getByRole("button", { name: "Withdraw certificate" }));
  await waitFor(() => expect(writes(calls)).toHaveLength(1));
  expect(writes(calls)[0]).toMatchObject({ method: "PUT", path: "/api/v1/ehs/certificates/one/withdraw", module: "EHS", subModule: "Safety Certificates", body: JSON.stringify({ reason: "Recorded for the wrong person" }) });
});

it("records one certificate for several people, with the usual issuer filled in", async () => {
  const calls = open(all);
  await userEvent.click(await screen.findByRole("button", { name: "Record a certificate" }));
  await choose(/^Certificate(?! number)/, /Forklift/);
  await waitFor(() => expect((screen.getByLabelText(/^Issued by/) as HTMLInputElement).value).toBe("Example Safety School"));
  expect(screen.getByText("Leave blank for 24 months after it was given.")).toBeTruthy();
  await userEvent.click(await screen.findByRole("button", { name: /^Who has it/ }));
  await userEvent.click(await screen.findByRole("button", { name: "Select All" }));
  expect(await screen.findByText(/Everybody chosen gets this number/)).toBeTruthy();
  expect(screen.queryByText(/^The certificate as a photo/)).toBeNull();
  await userEvent.keyboard("{Escape}");
  await userEvent.click(screen.getByRole("button", { name: /^Given on/ }));
  await userEvent.click(await screen.findByRole("button", { name: /\b1st, \d{4}/ }));
  const dialog = await screen.findByRole("dialog", { name: "Record a certificate" });
  await userEvent.click(within(dialog).getByRole("button", { name: "Record certificate" }));
  await waitFor(() => expect(writes(calls)).toHaveLength(1));
  const now = new Date(), first = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01T00:00:00Z`;
  expect(JSON.parse(writes(calls)[0]?.body ?? "{}")).toEqual({ skillId: "forklift", employeeIds: ["ama", "esi"], completedOn: first, expiresOn: null, documentNumber: null, issuedBy: "Example Safety School", trainer: null, note: null });
}, 20_000);

it("asks for what a certificate needs, and refuses a last day before the first", () => {
  const option = { value: "x", label: "X" }, day = new Date(2026, 5, 10);
  const values = { certificate: option, people: [option], completedOn: day, expiresOn: null, documentNumber: "", issuedBy: "", trainer: "", note: "", files: [] };
  expect(certificateFormSchema.safeParse(values).success).toBe(true);
  expect(certificateFormSchema.safeParse({ ...values, expiresOn: day }).success).toBe(true);
  for (const wrong of [{ certificate: null }, { people: [] }, { completedOn: null }, { expiresOn: new Date(2026, 5, 9) }, { documentNumber: "9".repeat(101) }, { issuedBy: "x".repeat(201) }]) expect(certificateFormSchema.safeParse({ ...values, ...wrong }).success).toBe(false);
});

it("adds a file to a certificate, and keeps the one the server refuses", async () => {
  let refuse = true;
  const calls = open(all, () => refuse ? Response.json({ errors: [{ code: "Ehs.File", description: "This kind of file is not allowed." }] }, { status: 400 }) : Response.json({ id: "new" }));
  await chooseAction("Actions for Ama Example, Forklift", "Add files");
  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getByText("forklift.pdf")).toBeTruthy();
  await userEvent.upload(await within(dialog).findByLabelText(/^Add files/, { selector: "input" }), new File(["x"], "scan.pdf", { type: "application/pdf" }));
  await userEvent.click(within(dialog).getByRole("button", { name: "Add files" }));
  expect(await within(dialog).findByText(/scan.pdf: .*not allowed/)).toBeTruthy();
  refuse = false;
  await userEvent.click(within(dialog).getByRole("button", { name: "Add files" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(writes(calls).map((call) => call.path)).toEqual(["/api/v1/ehs/files/TrainingRecord/one", "/api/v1/ehs/files/TrainingRecord/one"]);
});

it("shows people their own certificates in My EHS work, with files but nothing to change", async () => {
  const calls = settingsBackend(["CanViewOwnEhsWork", "CanAddEhsFile", "CanViewEhsFile"], (request) => new URL(request.url).pathname.endsWith("/my-work/certificates") ? Response.json([own]) : new Response(null, { status: 404 }));
  mount("/ehs?tab=certificates", "/ehs", <MyWork />);
  expect(await screen.findByText("Forklift")).toBeTruthy();
  expect(screen.getByText("Ends soon")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Files of Forklift" }));
  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getByText("forklift.pdf")).toBeTruthy();
  expect(within(dialog).queryByRole("button", { name: "Add files" })).toBeNull();
  expect(calls.every((call) => call.path === "/api/v1/ehs/my-work/certificates")).toBe(true);
});
