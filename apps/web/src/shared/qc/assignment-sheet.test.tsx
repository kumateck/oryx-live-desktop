// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { formSchema } from "@/shared/form-response/form-model";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { SessionReady } from "@/test/session-ready";
import { AssignmentSheet } from "./assignment-sheet";
import type { AnalystPermission } from "./use-analyst-options";

afterEach(() => { cleanup(); forgetSession(); });

function open(permission: AnalystPermission, empty = false) {
  const backend = stubBackend({ permissions: ["CanAssignProductTest"] });
  const session = backend.fetcher.getMockImplementation();
  const queries: string[][] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    if (url.pathname !== "/api/v1/user/by-permission") return new Response(null, { status: 404 });
    queries.push(url.searchParams.getAll("permissionKey"));
    const page = Number(url.searchParams.get("page"));
    const data = page === 1 ? [{ id: "disabled", firstName: "Disabled", isDisabled: true }]
      : empty ? [] : [{ id: "eligible", firstName: "Eligible", lastName: "Analyst" }];
    return Response.json({ data, pageIndex: page, pageCount: 2 });
  });
  const form = formSchema.parse({ id: "worksheet", sections: [{ name: "Description", fields: [{ id: "colour", question: { label: "Colour", type: 0 } }] }] });
  const submit = vi.fn(async () => null);
  rememberSession();
  render(<SessionProvider><SessionReady><ApiProvider>
    <AssignmentSheet form={form} summary={null} require="CanAssignProductTest" analystPermission={permission}
      saving={false} onCancel={() => {}} onSubmit={submit} />
  </ApiProvider></SessionReady></SessionProvider>);
  return { queries, submit };
}

const permissions = ["CanStartProductTest", "CanStartRawMaterialTest", "CanStartPackagingMaterialTest"] as const;
it.each(permissions)("restricts every picker and page to %s", async (permission) => {
  const user = userEvent.setup();
  const { queries, submit } = open(permission);
  const all = await screen.findByRole("combobox", { name: "Analyst for every field" });
  await waitFor(() => expect(all.hasAttribute("disabled")).toBe(false));
  const field = await screen.findByRole("combobox", { name: /Colour/ });
  for (const control of [all, screen.getByRole("combobox", { name: "Analyst for every field of test 1" }), field]) {
    await user.click(control);
    expect(screen.queryByText("Disabled")).toBeNull();
    await user.keyboard("Elig");
    await user.click(await screen.findByRole("option", { name: "Eligible Analyst" }));
  }
  expect(queries).toEqual([[permission], [permission]]);
  await user.click(screen.getByRole("button", { name: "Assign" }));
  await waitFor(() => expect(submit).toHaveBeenCalledWith([{ formFieldId: "colour", assigneeId: "eligible" }]));
});

it("keeps assignment unavailable when there are no active eligible analysts", async () => {
  const { submit } = open("CanStartProductTest", true);
  expect(await screen.findByText(/No active analysts/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Assign" }).hasAttribute("disabled")).toBe(true);
  expect(submit).not.toHaveBeenCalled();
});
