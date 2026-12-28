// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { forgetSession } from "@/test/backend";
import { settingsBackend, type SettingsCall } from "@/modules/settings-support/testing";
import Checklists from "@/pages/(workspace)/ehs/settings/checklists/page";
import NewChecklist from "@/pages/(workspace)/ehs/settings/checklists/new/page";
import OneChecklist from "@/pages/(workspace)/ehs/settings/checklists/[id]/page";
import { checklistFormSchema } from "./schemas/inspection-schema";
import { mount } from "./testing";

afterEach(() => { cleanup(); forgetSession(); });
const line = { id: "yard", name: "Yard", active: true, questionCount: 2, used: true, usedFor: 0, version: 3 };
const checklist = { ...line, description: "Each month", questions: [{ id: "a", section: "Exits", text: "Is the exit free?", type: 100, options: [], required: true }, { id: "b", section: null, text: "Colour of the tag", type: 5, options: ["Red", "Green"], required: false }] };
const answer = (request: Request) => {
  const path = new URL(request.url).pathname.replace("/api/v1/ehs", "");
  if (request.method === "POST") return Response.json("made");
  if (request.method !== "GET") return new Response(null, { status: 204 });
  return path === "/checklists" ? Response.json([line, { ...line, id: "new", name: "Unused", used: false }]) : path === "/checklists/yard" ? Response.json(checklist) : new Response(null, { status: 404 });
};
const all = ["CanViewEhsChecklists", "CanCreateEhsChecklist", "CanEditEhsChecklist", "CanDeleteEhsChecklist"];
const open = (keys: string[]) => { const calls = settingsBackend(keys, answer); mount("/ehs/settings/checklists/yard", "/ehs/settings/checklists/:id", <OneChecklist />); return calls; };
const written = async (calls: SettingsCall[]) => { await waitFor(() => expect(calls.some((call) => call.method !== "GET")).toBe(true)); const call = calls.find((item) => item.method !== "GET"); return { to: `${call?.method} ${call?.path.replace("/api/v1/ehs", "")}${call?.query ?? ""}`, body: call?.body ? JSON.parse(call.body) as unknown : null }; };

it("deletes only a checklist no inspection was made from", async () => {
  const calls = settingsBackend(all, answer);
  mount("/ehs/settings/checklists", "/ehs/settings/checklists", <Checklists />);
  await userEvent.click(await screen.findByRole("button", { name: "Actions for Yard" }));
  expect((await screen.findByRole("menuitem", { name: /Delete/ })).getAttribute("aria-disabled")).toBe("true");
  await userEvent.keyboard("{Escape}");
  await userEvent.click(screen.getByRole("button", { name: "Actions for Unused" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: /Delete/ }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));
  expect(await written(calls)).toEqual({ to: "DELETE /checklists/new?version=3", body: null });
});

it("sends every question in its order with the version that was read", async () => {
  const calls = open(all);
  await userEvent.click(await screen.findByRole("button", { name: "Move question 2 up" }));
  fireEvent.change(await screen.findByLabelText(/^Options/), { target: { value: "Red\n Green \n\nBlue" } });
  await userEvent.click(screen.getByRole("button", { name: "Save checklist" }));
  expect(await written(calls)).toEqual({ to: "PUT /checklists/yard", body: { name: "Yard", description: "Each month", usedFor: 0, active: true, version: 3, questions: [
    { id: "b", section: null, text: "Colour of the tag", type: 5, options: ["Red", "Green", "Blue"], required: false }, { id: "a", section: "Exits", text: "Is the exit free?", type: 100, options: [], required: true }] } });
});

it("lets somebody without the edit key only read", async () => {
  open(["CanViewEhsChecklists"]);
  expect(await screen.findByText("You can view this checklist but not change it.")).toBeTruthy();
  for (const name of ["Save checklist", "Add question", "Remove question 1"]) expect(screen.queryByRole("button", { name })).toBeNull();
  expect((await screen.findByLabelText<HTMLInputElement>(/^Name/)).disabled).toBe(true);
});

it("adds a checklist and opens it", async () => {
  const calls = settingsBackend(all, answer);
  mount("/ehs/settings/checklists/new", "/ehs/settings/checklists/new", <NewChecklist />);
  fireEvent.change(await screen.findByLabelText(/^Name/), { target: { value: "Fire round" } });
  fireEvent.change(await screen.findByLabelText(/^Question 1/), { target: { value: "Is the alarm tested?" } });
  await userEvent.click(screen.getByRole("button", { name: "Add checklist" }));
  expect(await written(calls)).toEqual({ to: "POST /checklists", body: { name: "Fire round", description: null, usedFor: 0, active: true, version: 0, questions: [{ id: null, section: null, text: "Is the alarm tested?", type: 100, options: [], required: true }] } });
  expect(await screen.findByText("Somewhere else")).toBeTruthy();
});

it("refuses options that cannot be told apart", () => {
  const check = (options: string, type = "5") => checklistFormSchema.safeParse({ version: 0, name: "Yard", description: "", usedFor: { value: "0", label: "" }, active: true, questions: [{ questionId: null, section: "", text: "Tag", type: { value: type, label: "" }, options, required: true }] }).success;
  expect([check("Red\nGreen"), check("Red"), check("Red\nred"), check(""), check("", "0")]).toEqual([true, false, false, false, true]);
});
