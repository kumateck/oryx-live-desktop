// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { forgetSession } from "@/test/backend";
import { mountSettings, settingsBackend } from "@/modules/settings-support/testing";
import EhsListsPageRoute from "@/pages/(workspace)/ehs/settings/lists/page";
import EhsRulesPageRoute from "@/pages/(workspace)/ehs/settings/rules/page";

afterEach(() => { cleanup(); forgetSession(); });
const minor = { id: "one", kind: 2, name: "Minor", order: 1, active: true, used: true }, serious = { id: "two", kind: 2, name: "Serious", order: 2, active: false, used: false };
const rules = { actionsAreChecked: true, rootCauseNeeded: true, remindDaysBefore: 3, repeatOverdueDays: 7, warnLicenceDaysBefore: 90, remindCheckDaysBefore: 14, tellManagerWhenOverdue: true, auditorsNotResponsible: true, injuryRateHours: 1000000, version: 4 };
const lists = "/api/v1/ehs/lists", address = "/ehs/settings/lists?list=severities";
const answerLists = (request: Request) => request.method === "GET" ? Response.json([minor, serious]) : Response.json(serious);
const menu = async (name: string) => { await userEvent.click(await screen.findByRole("button", { name: `Actions for ${name}` })); };

it("asks for the list in the address and shows its choices in order", async () => {
  const calls = settingsBackend(["CanViewEhsLists"], answerLists);
  mountSettings(<EhsListsPageRoute />, address);
  expect(await screen.findByText("Minor")).toBeTruthy();
  expect(screen.getByRole("tab", { name: "Severities" }).getAttribute("aria-selected")).toBe("true");
  expect(calls.every((call) => call.path === lists + "/2" && call.module === "EHS")).toBe(true);
});

it("offers nobody a change they have no key for", async () => {
  settingsBackend(["CanViewEhsLists"], answerLists);
  mountSettings(<EhsListsPageRoute />, address);
  await screen.findByText("Minor");
  expect(screen.queryByRole("button", { name: "Add choice" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Actions for Minor" })).toBeNull();
});

it("adds a choice with only the key to add", async () => {
  const calls = settingsBackend(["CanViewEhsLists", "CanCreateEhsListItem"], answerLists);
  mountSettings(<EhsListsPageRoute />, address);
  await screen.findByText("Minor");
  expect(screen.queryByRole("button", { name: "Actions for Minor" })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Add choice" }));
  const dialog = await screen.findByRole("dialog");
  fireEvent.change(await within(dialog).findByRole("textbox", { name: /^Name/ }), { target: { value: " minor " } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Add choice" }));
  expect(await within(dialog).findByText("This list already has a choice with that name")).toBeTruthy();
  fireEvent.change(await within(dialog).findByRole("textbox", { name: /^Name/ }), { target: { value: " Critical " } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Add choice" }));
  await waitFor(() => expect(calls.some((call) => call.method === "POST")).toBe(true));
  const write = calls.find((call) => call.method === "POST");
  expect(write?.path).toBe(lists);
  expect(JSON.parse(write?.body ?? "null")).toEqual({ kind: 2, name: "Critical" });
  // The list on screen is read again after the change.
  await waitFor(() => expect(calls.filter((call) => call.method === "GET").length).toBeGreaterThan(1));
});

it("edits a choice with only the key to edit", async () => {
  const calls = settingsBackend(["CanViewEhsLists", "CanEditEhsListItem"], answerLists);
  mountSettings(<EhsListsPageRoute />, address);
  await menu("Serious");
  expect(screen.queryByRole("menuitem", { name: "Delete" })).toBeNull();
  await userEvent.click(await screen.findByRole("menuitem", { name: "Edit" }));
  const dialog = await screen.findByRole("dialog");
  fireEvent.change(await within(dialog).findByRole("spinbutton", { name: /^Place in the list/ }), { target: { value: "1" } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Save choice" }));
  await waitFor(() => expect(calls.some((call) => call.method === "PUT")).toBe(true));
  const write = calls.find((call) => call.method === "PUT");
  expect(write?.path).toBe(`${lists}/items/two`);
  expect(JSON.parse(write?.body ?? "null")).toEqual({ name: "Serious", order: 1, active: false });
});

it("deletes an unused choice with only the key to delete, and not a used one", async () => {
  const calls = settingsBackend(["CanViewEhsLists", "CanDeleteEhsListItem"], (request) => request.method === "DELETE" ? new Response(null, { status: 204 }) : answerLists(request));
  mountSettings(<EhsListsPageRoute />, address);
  await menu("Minor");
  expect((await screen.findByRole("menuitem", { name: /Delete/ })).getAttribute("aria-disabled")).toBe("true");
  expect(screen.queryByRole("menuitem", { name: "Edit" })).toBeNull();
  await userEvent.keyboard("{Escape}");
  await menu("Serious");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));
  await waitFor(() => expect(calls.some((call) => call.method === "DELETE" && call.path === `${lists}/items/two`)).toBe(true));
});

it("shows the rules but does not let them be changed without the key", async () => {
  const calls = settingsBackend(["CanViewEhsRules"], () => Response.json(rules));
  mountSettings(<EhsRulesPageRoute />, "/ehs/settings/rules");
  expect(await screen.findByText("You can view the EHS rules but not change them.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Save EHS rules" })).toBeNull();
  expect(calls.every((call) => call.method === "GET")).toBe(true);
});

it("saves the rules with the version they were read at", async () => {
  const calls = settingsBackend(["CanViewEhsRules", "CanEditEhsRules"], (request) => Response.json(request.method === "GET" ? rules : { ...rules, version: 5 }));
  mountSettings(<EhsRulesPageRoute />, "/ehs/settings/rules");
  const days = await screen.findByRole("spinbutton", { name: /^Days before the due date/ });
  await waitFor(() => expect(days).toHaveProperty("value", "3"));
  fireEvent.change(days, { target: { value: "5" } });
  await userEvent.click(screen.getByRole("switch", { name: /EHS team checks/ }));
  fireEvent.click(screen.getByRole("button", { name: "Save EHS rules" }));
  await waitFor(() => expect(calls.some((call) => call.method === "PUT")).toBe(true));
  expect(JSON.parse(calls.find((call) => call.method === "PUT")?.body ?? "null")).toEqual({ ...rules, actionsAreChecked: false, remindDaysBefore: 5 });
});

it("offers the current rules when somebody else changed them first", async () => {
  let version = 4;
  settingsBackend(["CanViewEhsRules", "CanEditEhsRules"], (request) => {
    if (request.method === "GET") return Response.json({ ...rules, remindDaysBefore: version === 4 ? 3 : 9, version });
    version = 5;
    return Response.json({ type: "Ehs.Changed", title: "Ehs.Changed", detail: "Somebody else changed this.", errors: [{ code: "Ehs.Changed", description: "Somebody else changed this." }] }, { status: 409 });
  });
  mountSettings(<EhsRulesPageRoute />, "/ehs/settings/rules");
  const days = await screen.findByRole("spinbutton", { name: /^Days before the due date/ });
  await waitFor(() => expect(days).toHaveProperty("value", "3"));
  fireEvent.change(days, { target: { value: "5" } });
  fireEvent.click(screen.getByRole("button", { name: "Save EHS rules" }));
  await userEvent.click(await screen.findByRole("button", { name: "Show the current rules" }));
  await waitFor(() => expect(screen.getByRole("spinbutton", { name: /^Days before the due date/ })).toHaveProperty("value", "9"));
});
