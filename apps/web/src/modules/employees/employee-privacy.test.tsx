// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { employeeMasterSheet } from "../reports/lib/people-adapters-1";
import { EmployeeDetailPage } from "./components/employee-detail-page";
import type { Employee } from "./api/employee-api";

const open: Employee = { id: "employee1", firstName: "Ama", lastName: "Test", gender: 0, type: 1, status: 0, staffNumber: "TEST001" };
const full: Employee = { ...open, maritalStatus: 0, religion: 1, dateOfBirth: "1990-01-01T00:00:00Z", bankAccountNumber: "0012345", ghanaCardNumber: "GHA-000000000-0", children: [{ fullName: "Kofi", gender: 0 }] };

const writes: { path: string; body: unknown }[] = [];
function show(employee: Employee, permissions: string[]) {
  const backend = stubBackend({ permissions });
  const auth = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return auth ? auth(input, init) : new Response(null, { status: 500 });
    if (input.method === "PUT") { writes.push({ path: new URL(input.url).pathname, body: JSON.parse(await input.clone().text()) }); return new Response(null, { status: 204 }); }
    return new URL(input.url).pathname === "/api/v1/employee/employee1" ? Response.json(employee) : new Response(null, { status: 404 });
  });
  rememberSession();
  const router = createMemoryRouter([{ path: "/hr/employee-management/:id/details", element: <EmployeeDetailPage /> }], { initialEntries: ["/hr/employee-management/employee1/details"] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
}
afterEach(() => { cleanup(); forgetSession(); writes.length = 0; });

it("says private details are withheld instead of showing them as unrecorded", async () => {
  show(open, ["CanViewEmployeeDetails"]);
  expect((await screen.findByRole("note")).textContent).toContain("people with permission");
  for (const text of ["Payment information", "Birth date", "Religion", "Next of kin", "Children", "No children recorded."]) expect(screen.queryByText(text)).toBeNull();
  expect(screen.getByText("Education and training")).toBeTruthy();
});

it.each([
  ["holders of the permission", ["CanViewEmployeeDetails", "CanViewEmployeePrivateDetails", "CanViewEmployeeBankDetails", "CanViewEmployeeIdentityNumbers"]],
  ["the person themselves, whose details the server sends", ["CanViewEmployeeDetails"]],
])("shows private details to %s", async (_, permissions) => {
  show(full, permissions);
  expect(await screen.findByText("0012345")).toBeTruthy();
  expect(screen.getByText("Islam")).toBeTruthy();
  expect(screen.getByText("Kofi")).toBeTruthy();
  expect(screen.queryByRole("note")).toBeNull();
});

it("shows each group of private details with its own permission", async () => {
  show({ ...open, bankAccountNumber: "0012345" }, ["CanViewEmployeeDetails", "CanViewEmployeeBankDetails"]);
  expect(await screen.findByText("0012345")).toBeTruthy();
  expect(screen.queryByText("Identity numbers")).toBeNull();
  const note = screen.getByRole("note").textContent;
  expect(note).toContain("identity numbers");
  expect(note).not.toContain("bank");
});

it.each([
  [["CanViewEmployeeDetails", "CanViewEmployeeBankDetails"], false],
  [["CanViewEmployeeDetails", "CanViewEmployeeBankDetails", "CanEditEmployeeBankDetails"], true],
])("offers to change bank details only with the edit permission", async (permissions, offered) => {
  const user = userEvent.setup();
  show({ ...open, bankAccountNumber: "0012345" }, permissions);
  await screen.findByText("0012345");
  const menu = screen.queryByRole("button", { name: "Actions for Ama" });
  expect(Boolean(menu)).toBe(offered);
  if (!menu) return;
  await user.click(menu);
  expect(screen.queryByText("Change identity numbers")).toBeNull();
  await user.click(await screen.findByText("Change bank details"));
  const field = await screen.findByLabelText(/^Abii National account number/);
  await user.clear(field); await user.type(field, "777");
  await user.click(screen.getByRole("button", { name: "Save bank details" }));
  await waitFor(() => expect(writes).toEqual([{ path: "/api/v1/employee/employee1/bank-details", body: { bankAccountNumber: "777" } }]));
});

it("leaves withheld columns out of the employee master list", () => {
  const withheld = employeeMasterSheet("Employees", [{ no: 1, staffNumber: "TEST001", firstName: "Ama" }]).columns;
  expect(withheld).toContain("Staff number");
  for (const column of ["Bank account number", "Ssnit number", "Ghana card number", "Religion", "Marital status", "Date of birth"]) expect(withheld).not.toContain(column);
  const bank = employeeMasterSheet("Employees", [{ no: 1, bankAccountNumber: "1" }, { no: 2 }]).columns;
  expect(bank).toContain("Bank account number");
  expect(bank).not.toContain("Ssnit number");
  expect(employeeMasterSheet("Employees", []).columns).toContain("Bank account number");
});
