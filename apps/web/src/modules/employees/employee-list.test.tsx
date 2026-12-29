// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { EmployeeListPage } from "./components/employee-list-page";

afterEach(() => { cleanup(); forgetSession(); });

it("keeps casual employees selected across permitted status tabs", async () => {
  const user = userEvent.setup();
  const backend = stubBackend({ permissions: ["CanViewNewEmployee", "CanViewActiveEmployee"] });
  const auth = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return auth ? auth(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    if (url.pathname !== "/api/v1/employee" || url.searchParams.get("employeeType") !== "0")
      return new Response(null, { status: 404 });
    const status = Number(url.searchParams.get("status"));
    return Response.json({ data: [{ id: "one", type: 0, status, firstName: status === 2 ? "Ama" : "Kofi" }], totalRecordCount: 1 });
  });
  rememberSession();
  const router = createMemoryRouter([{ path: "/employees", element: <PageSearchProvider><EmployeeListPage /></PageSearchProvider> }],
    { initialEntries: ["/employees?status=2&employeeType=0"] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  await screen.findByText("Ama");
  expect(screen.queryByRole("button", { name: "Inactive" })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Active" }));
  await screen.findByText("Kofi");
});
