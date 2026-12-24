// @vitest-environment jsdom
import { cleanup, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { forgetSession, testUserId } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import { all, click, fileSetup, moneyRequest, newSettings, open, payment, run, settings, without } from "./finance-bank.fixture";
import { ledgerKeys as k } from "./lib/ledger";
import { fileSetupFormSchema, fileSetupSchema, fileSetupValues } from "./lib/payment-setup";

vi.setConfig({ testTimeout: 20_000 });
afterEach(() => { cleanup(); forgetSession(); vi.restoreAllMocks(); });

it("sends new payment settings to another person, starting from those in use", async () => {
  const user = userEvent.setup(); const { writes } = open("/payment-settings?company=c1", all, { settings: { ...settings, versions: [] } });
  expect(await screen.findByText("20%")).toBeTruthy(); await click("Change the settings");
  const days = await screen.findByRole("spinbutton", { name: /^Waiting days/ }); expect(days).toHaveProperty("value", "3");
  await user.clear(days); await user.type(days, "61"); await click("Send for approval"); expect(await screen.findByText("Enter at most 60")).toBeTruthy(); expect(writes()).toEqual([]);
  await user.clear(days); await user.type(days, "7"); const weeks = screen.getByRole("spinbutton", { name: /^Weeks of the cash position/ }); await user.clear(weeks); await user.type(weeks, "26"); await user.click(screen.getByRole("switch", { name: /Money received/ })); await user.click(screen.getByRole("switch", { name: /approver may/ })); await click("Send for approval");
  await waitFor(() => expect(writes()).toMatchObject([{ path: "payment-settings", body: { newBankDetailDays: 7, newBankDetailWarningDays: 30, rateDifferencePercent: 20, matchDaysBefore: 120, matchDaysAfter: 7, forecastWeeks: 26, reconciledWithinDays: 45, receiptsNeedApproval: true, transfersNeedApproval: false, approverMayConfirm: false } }]));
});

it("lets another person decide about settings, and never who asked", async () => {
  open("/payment-settings?company=c1", all, { settings: { ...settings, versions: [{ ...newSettings, createdById: testUserId }] } });
  await openMenu(/^Actions for the settings/); expect(screen.queryByRole("menuitem", { name: "Approve" })).toBeNull(); expect(screen.getByRole("menuitem", { name: "Reject" })).toBeTruthy(); expect(screen.getByText("Another person must approve it")).toBeTruthy(); cleanup();
  const { writes } = open("/payment-settings?company=c1", all); await chooseAction(/^Actions for the settings/, "Approve"); expect((await screen.findByRole("dialog")).textContent).toContain("7 days"); expect(screen.getByText("Waiting days for new bank details: 3 days → 7 days · Money received needs a second person: No → Yes")).toBeTruthy(); await click("Approve");
  await waitFor(() => expect(writes()).toMatchObject([{ path: "payment-settings/v1/approve" }]));
});

it("asks for a reason to reject, and shows why the server refuses", async () => {
  const user = userEvent.setup(); const { writes } = open("/payment-settings?company=c1", all, { refuse: "Someone else decided it already." });
  await chooseAction(/^Actions for the settings/, "Reject"); await user.type(await screen.findByRole("textbox", { name: /Reason/ }), "Too long"); await click("Reject");
  expect(await screen.findByText("Someone else decided it already.")).toBeTruthy(); expect(writes()).toMatchObject([{ path: "payment-settings/v1/reject", body: { reason: "Too long" } }]);
});

it("sends the columns of a bank in the order they were ticked, with their headings", async () => {
  const user = userEvent.setup(); const { writes } = open("/payment-files?company=c1&account=a1", all, { fileSetups: [{ ...fileSetup, status: 1, isInUse: true }] });
  await click("Change the file"); const dialog = within(await screen.findByRole("dialog")); expect(dialog.getByRole("textbox", { name: /Heading 1: Account number/ })).toHaveProperty("value", "Beneficiary account");
  await user.click(await dialog.findByRole("button", { name: /^Columns/ })); await user.click(await screen.findByRole("checkbox", { name: "Account number" })); await user.click(screen.getByRole("checkbox", { name: "Name on the account" })); await user.click(screen.getByRole("checkbox", { name: "Account number" })); await user.keyboard("{Escape}");
  const name = await dialog.findByRole("textbox", { name: /Heading 2: Name on the account/ }); await user.clear(name); await user.type(name, "Beneficiary"); await user.click(dialog.getByRole("button", { name: "Send for approval" }));
  await waitFor(() => expect(writes()).toMatchObject([{ path: "bank-accounts/a1/file-setups", body: { format: 0, separator: ";", dateFormat: "dd/MM/yyyy", hasHeadings: true, messageVersion: null, columns: [{ field: 9, heading: "Sum" }, { field: 3, heading: "Beneficiary" }, { field: 7, heading: "Beneficiary account" }] } }]));
});

it("sends only the version for an ISO file", async () => {
  const user = userEvent.setup(); const { writes } = open("/payment-files?company=c1&account=a1", all, { fileSetups: [] });
  await click("Set up the file"); await user.click(await screen.findByRole("radio", { name: /ISO 20022/ })); expect(screen.queryByRole("textbox", { name: /Heading 1/ })).toBeNull();
  await user.click(screen.getByRole("combobox", { name: /Version/ })); await user.click(await screen.findByRole("option", { name: /001\.09/ })); await click("Send for approval");
  await waitFor(() => expect(writes()).toMatchObject([{ path: "bank-accounts/a1/file-setups", body: { format: 1, columns: [], messageVersion: "pain.001.001.09" } }]));
});

it("asks for no headings when the file has none", async () => {
  const user = userEvent.setup(); const { writes } = open("/payment-files?company=c1&account=a1", all, { fileSetups: [] }); await click("Set up the file"); expect(await screen.findAllByRole("textbox", { name: /^Heading/ })).toHaveLength(11);
  await user.click(screen.getByRole("switch", { name: /Headings on the first line/ })); expect(screen.queryByRole("textbox", { name: /^Heading/ })).toBeNull(); await click("Send for approval");
  await waitFor(() => expect(writes()).toMatchObject([{ body: { hasHeadings: false, columns: expect.arrayContaining([{ field: 9, heading: "Amount" }]) } }]));
});

it("never sends a file without the account number, the amount or a heading", () => {
  const start = fileSetupValues(undefined); expect(start.columns).toHaveLength(11); expect(fileSetupFormSchema.safeParse(start).success).toBe(true); expect(fileSetupValues(fileSetupSchema.parse({ ...fileSetup, separator: "\t" })).separator?.label).toBe("Tab");
  for (const field of ["7", "9"]) expect(fileSetupFormSchema.safeParse({ ...start, columns: start.columns.filter((item) => item.value !== field) }).error?.issues[0]?.path).toEqual(["columns"]);
  expect(fileSetupFormSchema.safeParse({ ...start, headings: { ...start.headings, "3": " " } }).error?.issues[0]?.path).toEqual(["headings", "3"]); expect(fileSetupFormSchema.safeParse({ ...start, hasHeadings: false, headings: {} }).success).toBe(true);
});

it("shows the example before a second person approves a file", async () => {
  const { writes } = open("/payment-files?company=c1&account=a1", all); await chooseAction(/^Actions for the file/, "Show an example"); expect((await screen.findByLabelText("Example file")).textContent).toContain("0012345678;1250.00"); await userEvent.keyboard("{Escape}"); await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await chooseAction(/^Actions for the file/, "Approve"); expect(await screen.findByLabelText("Example file")).toBeTruthy(); await click("Approve"); await waitFor(() => expect(writes()).toMatchObject([{ path: "bank-file-setups/f1/approve" }]));
});

it("makes the file its bank account is set up for, without asking", async () => {
  const { writes } = open("/payments/p1?company=c1", all, { run: { ...run, status: 1, accountFileFormat: 1, lines: [{ ...payment, status: 2 }] } }); await click(/^Make the (bank|payment) file/);
  const dialog = within(await screen.findByRole("dialog")); expect(await dialog.findByText(/ISO 20022 .pain.001., as this bank account is set up/)).toBeTruthy(); expect(dialog.queryByRole("combobox")).toBeNull(); await userEvent.click(dialog.getByRole("button", { name: /Make/ }));
  await waitFor(() => expect(writes()).toMatchObject([{ path: "payment-runs/p1/bank-file", body: {} }])); expect(writes()[0]?.body).not.toHaveProperty("format");
});

it("lists money that waits for a second person beside what is posted, each with its own key", async () => {
  const user = userEvent.setup(); const { calls, writes } = open("/receipts?company=c1", all); expect(await screen.findByText("TT-88")).toBeTruthy(); expect(calls.some((call) => call.path === "waiting-receipts")).toBe(false);
  await user.click(screen.getByRole("button", { name: "For a second person" })); await chooseAction(/^Actions for the money from Example Hospital/, "Approve"); expect((await screen.findByRole("dialog")).textContent).toContain("$ 750.00 from Example Hospital into Main account"); await click("Approve");
  await waitFor(() => expect(writes()).toMatchObject([{ path: "waiting-receipts/w1/approve" }])); cleanup();
  const transfers = open("/bank-transfers?company=c1", without(k.viewTransfers)); await chooseAction(/^Actions for the money from Main account/, "Reject"); await user.type(await screen.findByRole("textbox", { name: /Reason/ }), "Wrong day"); await click("Reject");
  await waitFor(() => expect(transfers.writes()).toMatchObject([{ path: "waiting-bank-transfers/w1/reject", body: { reason: "Wrong day" } }])); expect(transfers.calls.some((call) => call.path === "bank-transfers")).toBe(false); cleanup();
  open("/receipts?company=c1&view=waiting", all, { waiting: [{ ...moneyRequest, createdById: testUserId }] }); await openMenu(/^Actions for the money/); expect(screen.queryByRole("menuitem", { name: "Approve" })).toBeNull();
});

it("shows no button without its key", async () => {
  open("/payment-settings?company=c1", [k.viewPaymentSettings]); await screen.findByText("20%"); expect(screen.queryByRole("button", { name: /Change the settings|Actions for/ })).toBeNull(); cleanup();
  open("/payment-files?company=c1&account=a1", [k.viewBankAccounts, k.viewFileSetups]); await openMenu(/^Actions for the file/); expect(screen.getAllByRole("menuitem")).toHaveLength(1); expect(screen.queryByRole("button", { name: /the file$/ })).toBeNull(); cleanup();
  open("/receipts?company=c1", [k.viewWaitingReceipts]); await screen.findByText("TT-90"); expect(screen.queryByRole("button", { name: /Actions for|Record/ })).toBeNull();
});
