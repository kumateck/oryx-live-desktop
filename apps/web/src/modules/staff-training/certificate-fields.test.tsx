// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { mountSettings, settingsBackend } from "@/modules/settings-support/testing";
import { SkillsPage } from "@/modules/skills/skills-page";
import { skillsSchema, trainingRecordsSchema } from "@/shared/training/training-api";
import { forgetSession } from "@/test/backend";
import { chooseAction } from "@/test/menu";
import { trainingFormSchema } from "./record-dialog";
import { TrainingRecordsPage } from "./records-page";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const skill = { id: "skill-1", name: "Forklift", description: null, validMonths: 24, isSupervisory: false, isSafetyCertificate: false, usuallyIssuedBy: null, operations: [], peopleTrained: 1 };
const record = { id: "record-1", employeeId: "ama", name: "Ama Example", staffNumber: "E-01", departmentName: "Stores", skillId: "skill-1", skillName: "Forklift", completedOn: "2026-01-05T00:00:00Z", expiresOn: null, trainer: null, note: null, state: 0, recordedBy: null, withdrawnReason: null,
  documentNumber: "FL-17", issuedBy: "Example Safety School", files: [{ id: "scan", name: "forklift.pdf" }] };
const backend = (keys: string[]) => settingsBackend(keys, (request) => {
  const path = new URL(request.url).pathname;
  if (request.method !== "GET") return request.method === "POST" ? Response.json({ id: "new" }) : new Response(null, { status: 204 });
  if (path === "/api/v1/training/skills") return Response.json([skill]);
  if (path === "/api/v1/training/skills/options") return Response.json([skill]);
  if (path === "/api/v1/training/operations") return Response.json([]);
  if (path === "/api/v1/training/records") return Response.json({ data: [record], pageIndex: 1, totalRecordCount: 1 });
  return new Response(null, { status: 404 });
});

it("marks a skill as a safety certificate, with who usually issues it", async () => {
  const calls = backend(["CanViewSkills", "CanEditSkill"]);
  mountSettings(<SkillsPage />);
  await chooseAction("Actions for Forklift", "Edit");
  await userEvent.click(await screen.findByRole("switch", { name: /Safety certificate/ }));
  fireEvent.change(screen.getByLabelText(/Usually issued by/), { target: { value: " Example Safety School " } });
  await userEvent.click(screen.getByRole("button", { name: "Save skill" }));
  await waitFor(() => expect(calls.some((call) => call.method === "PUT")).toBe(true));
  expect(JSON.parse(calls.find((call) => call.method === "PUT")?.body ?? "{}")).toEqual({ name: "Forklift", description: null, isSupervisory: false, isSafetyCertificate: true, usuallyIssuedBy: "Example Safety School", validMonths: 24, operationIds: [] });
});

it("shows the number, issuer and files of a record, and adds a file only with the key to record", async () => {
  const calls = backend(["CanViewTrainingRecords", "CanCreateTrainingRecord"]);
  mountSettings(<TrainingRecordsPage />);
  expect(await screen.findByText("FL-17")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Files of Ama Example, Forklift" }));
  const dialog = await screen.findByRole("dialog");
  await userEvent.upload(await within(dialog).findByLabelText(/^Add files/, { selector: "input" }), new File(["x"], "scan.pdf", { type: "application/pdf" }));
  await userEvent.click(within(dialog).getByRole("button", { name: "Add files" }));
  await waitFor(() => expect(calls.filter((call) => call.method === "POST").map((call) => call.path)).toEqual(["/api/v1/training/records/record-1/files"]));
});

it("opens files without a way to add for somebody who may only view", async () => {
  backend(["CanViewTrainingRecords"]);
  mountSettings(<TrainingRecordsPage />);
  await userEvent.click(await screen.findByRole("button", { name: "Files of Ama Example, Forklift" }));
  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getByText("forklift.pdf")).toBeTruthy();
  expect(within(dialog).queryByRole("button", { name: "Add files" })).toBeNull();
  expect(screen.queryByRole("button", { name: /^Actions for/ })).toBeNull();
});

it("reads skills and records from before these fields, and needs none of them", () => {
  const { isSafetyCertificate: _mark, usuallyIssuedBy: _issuer, ...before } = skill, { documentNumber: _number, issuedBy: _by, files: _files, ...older } = record;
  expect(skillsSchema.parse([before])[0]).toMatchObject({ isSafetyCertificate: false, usuallyIssuedBy: null });
  expect(trainingRecordsSchema.parse([older])[0]).toMatchObject({ documentNumber: null, issuedBy: null, files: [] });
  const option = { value: "x", label: "X" };
  expect(trainingFormSchema.safeParse({ skill: option, department: option, people: [option], completedOn: new Date(), expiresOn: null, documentNumber: "", issuedBy: "", files: [], trainer: "", note: "" }).success).toBe(true);
});
