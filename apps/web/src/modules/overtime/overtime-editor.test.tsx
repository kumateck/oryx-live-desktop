// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { OvertimeEditorPage } from "./components/overtime-editor-page";

afterEach(() => { cleanup(); forgetSession(); });

it("suggests a code without a configured rule and searches department members by staff number", async () => {
  const user = userEvent.setup();
  const backend = stubBackend({ permissions: ["CanViewOvertimeManagement", "CanCreateOvertimeManagement"] });
  const auth = backend.fetcher.getMockImplementation();
  let reads = 0;
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return auth ? auth(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    if (url.pathname.endsWith("/by-model-type/OvertimeRequest")) return Response.json(null);
    if (url.pathname.endsWith("/OvertimeRequest/count") && url.searchParams.get("prefix") === "OTR-") return Response.json(4);
    if (url.pathname === "/api/v1/department") return Response.json({ data: [{ id: "packing", name: "Packing" }] });
    if (url.pathname === "/api/v1/employee/departments/packing") {
      reads++;
      return Response.json([{ id: "a", firstName: "Ama", staffNumber: "E1", status: 0 }, { id: "b", firstName: "Inactive", staffNumber: "E12", status: 1 }]);
    }
    return new Response(null, { status: 404 });
  });
  rememberSession();
  render(<SessionProvider><ApiProvider><MemoryRouter><OvertimeEditorPage /></MemoryRouter></ApiProvider></SessionProvider>);
  const suggest = () => screen.getByText("Suggest request code");
  await waitFor(() => expect(suggest().hasAttribute("disabled")).toBe(false));
  await user.click(suggest());
  await screen.findByDisplayValue("OTR-005");
  await user.click(await screen.findByRole("combobox", { name: /^Department/ }));
  await user.click(await screen.findByRole("option", { name: "Packing" }));
  await user.click(await screen.findByText("Select employees"));
  await user.type(await screen.findByLabelText("Search Employees"), "E1");
  await user.click(await screen.findByText("Ama · E1"));
  expect(screen.queryByText(/Inactive/)).toBeNull();
  expect(reads).toBe(1);
});
