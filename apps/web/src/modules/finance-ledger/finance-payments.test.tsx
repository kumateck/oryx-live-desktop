// @vitest-environment jsdom
import { cleanup, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { forgetSession, testUserId } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { ledgerKeys as k } from "./lib/ledger";
import { choiceProblem, totalsOf } from "./lib/payments";
import { account, all, choice, click, detail, open, payment, run, without } from "./finance-bank.fixture";

vi.setConfig({ testTimeout: 20_000 });
afterEach(() => { cleanup(); forgetSession(); vi.restoreAllMocks(); });

it("opens each page with its own key and never without it", () => {
  const can = (path: string, permissions: string[]) => { const rule = routeAccessRule(modules, path); return rule !== null && canAccess(rule, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };
  for (const [path, keys] of [["bank-accounts", [k.viewBankAccounts]], ["bank-details", [k.viewBankDetails]], ["payments/new", [k.viewBankAccounts, k.createPayments]], ["payments/p1", [k.viewPayments]], ["payment-settings", [k.viewPaymentSettings]], ["payment-files", [k.viewBankAccounts, k.viewFileSetups]], ["reconciliation", [k.viewBankAccounts, k.viewBank]], ["cash", [k.viewCash]]] as const) {
    expect(can(`/finance-ledger/${path}`, [k.viewCompanies, ...keys])).toBe(true); for (const key of [k.viewCompanies, ...keys]) expect(can(`/finance-ledger/${path}`, without(key))).toBe(false);
  }
  for (const [path, keys] of [["receipts", [k.viewReceipts, k.viewWaitingReceipts]], ["bank-transfers", [k.viewTransfers, k.viewWaitingTransfers]]] as const) {
    for (const key of keys) expect(can(`/finance-ledger/${path}`, [k.viewCompanies, key])).toBe(true); expect(can(`/finance-ledger/${path}`, all.filter((key) => !keys.some((item) => item === key)))).toBe(false);
  }
  for (const key of [k.viewPayments, k.viewHolds]) expect(can("/finance-ledger/payments", [k.viewCompanies, key])).toBe(true);
  expect(can("/finance-ledger/payments", all.filter((key) => key !== k.viewPayments && key !== k.viewHolds))).toBe(false);
});

it("adds amounts by currency and refuses a wrong amount before asking the server", () => {
  const bill = { ...choice, document: "INV-1", available: 100 };
  expect(totalsOf([{ currency: bill.currency, amount: 0.1 }, { currency: bill.currency, amount: 0.2 }])).toEqual([{ currency: bill.currency, amount: 0.3 }]);
  expect(choiceProblem([])).toBe("Choose at least one bill to pay."); expect(choiceProblem([{ choice: bill, amount: 0 }])).toContain("above zero"); expect(choiceProblem([{ choice: bill, amount: 101 }])).toContain("less than that left"); expect(choiceProblem([{ choice: bill, amount: 100 }])).toBeNull();
});

it("shows a bank account with a hidden number, and the whole number only to who may see it", async () => {
  const { calls } = open("/bank-accounts?company=c1", [k.viewBankAccounts, k.viewBankNumbers]);
  expect((await screen.findAllByText(/••••1122/)).length).toBeGreaterThan(0); expect(calls.some((call) => call.path.endsWith("/number"))).toBe(false);
  await chooseAction("Actions for Main account", "Show the account number"); expect(await screen.findByText("0099001122")).toBeTruthy(); cleanup();
  open("/bank-accounts?company=c1", without(k.viewBankNumbers)); await openMenu("Actions for Main account"); expect(screen.queryByRole("menuitem", { name: "Show the account number" })).toBeNull();
});

it("lets nobody approve their own bank account or limits", async () => {
  open("/bank-accounts?company=c1", all, { accounts: [{ ...account, status: 0, createdById: testUserId }, { ...account, id: "a2", name: "Second", newPaymentLimit: 900, newDailyLimit: 900, limitsAskedById: "someone" }] });
  await openMenu("Actions for Main account"); expect(screen.queryByRole("menuitem", { name: "Approve" })).toBeNull(); expect(screen.getByRole("menuitem", { name: "Reject" })).toBeTruthy(); expect(screen.getByText("Another person must approve it")).toBeTruthy(); cleanup();
  const { writes } = open("/bank-accounts?company=c1", all, { accounts: [{ ...account, newPaymentLimit: 900, newDailyLimit: 950, limitsAskedById: "someone" }] });
  await chooseAction("Actions for Main account", "Approve"); expect((await screen.findByRole("dialog")).textContent).toContain("$ 900.00 in one payment and $ 950.00 in one day"); await click("Approve"); await waitFor(() => expect(writes()).toMatchObject([{ path: "bank-accounts/a1/approve" }]));
});

it("asks for the call before supplier bank details are approved, and shows what looks wrong", async () => {
  const user = userEvent.setup(); const { writes } = open("/bank-details?company=c1", [k.viewBankDetails, k.approveBankDetail], { details: [{ ...detail, warnings: ["Another supplier has the same account number."] }] });
  await chooseAction(/^Actions for Example Chemicals/, "Approve"); const dialog = within(await screen.findByRole("dialog")); expect(dialog.getByText("Another supplier has the same account number.")).toBeTruthy();
  await user.click(dialog.getByRole("button", { name: "Approve" })); expect(await dialog.findByText("Say whom you called")).toBeTruthy(); expect(writes()).toEqual([]);
  await user.type(dialog.getByRole("textbox", { name: /Who confirmed them/ }), "Esi Boateng, accounts"); await user.click(dialog.getByRole("button", { name: "Approve" }));
  await waitFor(() => expect(writes()).toMatchObject([{ path: "bank-details/d1/approve", body: { calledPerson: "Esi Boateng, accounts" } }]));
});

it("prepares payments from chosen bills, and never offers one that is blocked", async () => {
  const user = userEvent.setup(); const { writes } = open("/payments/new?company=c1", [k.viewBankAccounts, k.createPayments]);
  const blocked = await screen.findByRole("checkbox", { name: "Pay INV-2 of Example Chemicals" }); expect(blocked.hasAttribute("disabled")).toBe(true); expect(screen.getByText("On hold: quality claim")).toBeTruthy();
  await click("Send for approval"); expect(await screen.findByText("Choose the bank account to pay from")).toBeTruthy(); expect(writes()).toEqual([]);
  await user.click(await screen.findByRole("combobox", { name: /Pay from/ })); await user.click(await screen.findByRole("option", { name: /Main account/ }));
  await user.click(screen.getByRole("checkbox", { name: "Pay INV-1 of Example Chemicals" })); const amount = screen.getByRole("spinbutton", { name: "Amount for INV-1" }); expect(amount.getAttribute("value")).toBe("300");
  await user.clear(amount); await user.type(amount, "120.5"); expect(document.activeElement).toBe(amount); expect(screen.getByText("$ 120.50")).toBeTruthy();
  await click("Send for approval"); await waitFor(() => expect(writes()).toMatchObject([{ path: "payment-runs", body: { bankAccountId: "a1", method: 0, items: [{ id: "i1", amount: 120.5 }] } }]));
});

it("keeps the amounts and shows the reason when the server refuses a run", async () => {
  const user = userEvent.setup(); open("/payments/new?company=c1", [k.viewBankAccounts, k.createPayments], { refuse: "This is above the limit of one payment." });
  await user.click(await screen.findByRole("checkbox", { name: "Pay INV-1 of Example Chemicals" })); await user.click(await screen.findByRole("combobox", { name: /Pay from/ })); await user.click(await screen.findByRole("option", { name: /Main account/ }));
  await click("Send for approval"); expect(await screen.findByText("This is above the limit of one payment.")).toBeTruthy(); expect(screen.getByRole("spinbutton", { name: "Amount for INV-1" })).toBeTruthy();
});

it("lets another person approve a run and leave a payment out with a reason", async () => {
  const user = userEvent.setup(); const { writes } = open("/payments/p1?company=c1", [k.viewPayments, k.approvePayments], { run: { ...run, lines: [payment, { ...payment, id: "y2", number: "PAY000001-02", party: "Other Packaging", warning: "The bank details changed 5 days ago." }] } });
  await click("Approve"); const dialog = within(await screen.findByRole("dialog")); expect(dialog.getByText(/The bank details changed 5 days ago/)).toBeTruthy();
  await user.click(await dialog.findByRole("button", { name: /^Leave out/ })); await user.click(await screen.findByRole("checkbox", { name: /Other Packaging/ })); await user.keyboard("{Escape}");
  await user.click(dialog.getByRole("button", { name: "Approve" })); expect(await dialog.findByText("Say why these are left out")).toBeTruthy(); expect(writes()).toEqual([]);
  await user.type(dialog.getByRole("textbox", { name: /Why they are left out/ }), "Call them first"); await user.click(dialog.getByRole("button", { name: "Approve" }));
  await waitFor(() => expect(writes()).toMatchObject([{ path: "payment-runs/p1/approve", body: { leaveOut: ["y2"], reason: "Call them first" } }])); cleanup();
  open("/payments/p1?company=c1", all, { run: { ...run, createdById: testUserId } }); await screen.findByText(/Another person must approve it/); expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
});

it("saves the payment file byte for byte, and warns about a changed one", async () => {
  const user = userEvent.setup(); const approved = { ...run, status: 1, lines: [{ ...payment, status: 2 }] }; const saved: Blob[] = [];
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: (blob: Blob) => { saved.push(blob); return "blob:x"; }, revokeObjectURL: () => {} })); vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  const { writes } = open("/payments/p1?company=c1", [k.viewPayments, k.exportPaymentFile], { run: approved });
  await click("Make the payment file"); await click("Make the file"); expect(await screen.findByText("Choose the format your bank reads")).toBeTruthy();
  await user.click(await screen.findByRole("combobox", { name: /Format/ })); await user.click(await screen.findByRole("option", { name: /^CSV/ })); await click("Make the file");
  await waitFor(() => expect(saved).toHaveLength(1)); expect(saved[0]?.size).toBe(new TextEncoder().encode("Zahlung é\r\n").length); expect(writes()).toMatchObject([{ path: "payment-runs/p1/bank-file", body: { format: 0 } }]); cleanup();
  open("/payments/p1?company=c1", [k.viewPayments, k.exportPaymentFile], { run: { ...approved, fileFormat: 0, fileHash: "ab".repeat(32), fileMadeAt: "2026-12-01T10:00:00Z", lines: [{ ...payment, status: 3 }] }, same: false });
  await click("Check a file"); await user.upload(await screen.findByLabelText(/^The file you are about to give/), new File(["changed"], "file.csv", { type: "text/csv" })); await click("Check"); expect(await screen.findByText(/Do not give it to the bank/)).toBeTruthy();
});

it("asks for every cheque number", async () => {
  const user = userEvent.setup(); const { writes } = open("/payments/p1?company=c1", [k.viewPayments, k.sendPayment, k.exportPaymentFile], { run: { ...run, method: 2, status: 1, lines: [{ ...payment, status: 2 }] } });
  await click("Record the cheques"); expect(screen.queryByRole("button", { name: "Make the payment file" })).toBeNull(); await click("Save"); expect(await screen.findByText("Enter the cheque number")).toBeTruthy(); expect(writes()).toEqual([]);
  await user.type(screen.getByRole("textbox", { name: /Cheque number for Example Chemicals/ }), "000451"); await click("Save"); await waitFor(() => expect(writes()).toMatchObject([{ path: "payment-runs/p1/send", body: { payments: [{ id: "y1", reference: "000451" }] } }]));
});

it("asks what left the account for a payment in another currency", async () => {
  const user = userEvent.setup(); const euro = { id: "eur", name: "Euro", symbol: "€" }; const { writes } = open("/payments/p1?company=c1", [k.viewPayments, k.confirmPayment], { run: { ...run, status: 1, lines: [{ ...payment, status: 3, currency: euro }] } });
  await click("The bank paid it"); await click("Record as paid"); expect(await screen.findByText("Enter what left the bank account")).toBeTruthy(); expect(writes()).toEqual([]);
  await user.type(screen.getByRole("spinbutton", { name: /What left the account in US Dollar/ }), "330"); await click("Record as paid"); await waitFor(() => expect(writes()).toMatchObject([{ path: "payments/confirm", body: { paymentIds: ["y1"], bankAmount: 330 } }]));
});

it("records several payments at once only in the currency of the account", async () => {
  const euro = { ...payment, status: 3, currency: { id: "eur", name: "Euro", symbol: "€" } }; const own = { ...payment, status: 3 };
  const { writes } = open("/payments/p1?company=c1", [k.viewPayments, k.confirmPayment], { run: { ...run, status: 1, lines: [own, { ...euro, id: "y2" }] } });
  await click("The bank paid the 1 in $"); await click("Record as paid"); await waitFor(() => expect(writes()).toMatchObject([{ path: "payments/confirm", body: { paymentIds: ["y1"], bankAmount: null } }])); cleanup();
  open("/payments/p1?company=c1", all, { run: { ...run, status: 1, lines: [euro, { ...euro, id: "y2" }] } }); await screen.findAllByText("Example Chemicals"); expect(screen.queryByRole("button", { name: /^The bank paid/ })).toBeNull();
});

it("offers for each payment only the steps it can take, each with its own key", async () => {
  const names = ["The bank paid it", "It was not paid", "The money came back"] as const; const keys = [k.confirmPayment, k.failPayment, k.returnPayment] as const;
  for (const [status, wanted] of [[2, [1]], [3, [0, 1]], [4, [2]], [5, []]] as const) {
    open("/payments/p1?company=c1", all, { run: { ...run, status: 1, lines: [{ ...payment, status }] } }); await screen.findByText("Example Chemicals");
    if (wanted.length) { await openMenu("Actions for PAY000001-01"); expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(wanted.map((index) => names[index])); } cleanup();
  }
  for (const [index, name] of names.entries()) { const key = keys[index]; if (!key) continue; open("/payments/p1?company=c1", without(key), { run: { ...run, status: 1, lines: [{ ...payment, status: index === 2 ? 4 : 3 }] } }); await screen.findByText("Example Chemicals"); if (index < 2) await openMenu("Actions for PAY000001-01"); expect(screen.queryByRole("menuitem", { name })).toBeNull(); cleanup(); }
});

it("shows only the views of payments a person may see, and holds a supplier with a reason", async () => {
  const user = userEvent.setup(); const { writes } = open("/payments?company=c1", [k.viewHolds, k.holdPayment, k.viewParties]);
  expect(await screen.findByText("Quality claim open")).toBeTruthy(); expect(screen.queryByRole("button", { name: "All payments" })).toBeNull();
  await click("Hold a supplier"); await user.click(await screen.findByRole("combobox", { name: /Supplier/ })); await user.click(await screen.findByRole("option", { name: "Example Chemicals" })); await click("Hold"); expect(await screen.findByText("Give the reason")).toBeTruthy();
  await user.type(screen.getByRole("textbox", { name: /Why it must not be paid/ }), "Dispute"); await click("Hold"); await waitFor(() => expect(writes()).toMatchObject([{ path: "payment-holds", body: { partyId: "s1", reason: "Dispute" } }]));
});

it("shows no button without its key on any payment page", async () => {
  open("/payments?company=c1", [k.viewPayments]); expect(await screen.findByText("PAY000001")).toBeTruthy(); expect(screen.queryByRole("link", { name: "New payments" })).toBeNull(); cleanup();
  open("/bank-accounts?company=c1", [k.viewBankAccounts]); await screen.findByText("Main account"); expect(screen.queryByRole("button", { name: "New bank account" })).toBeNull(); cleanup();
  open("/bank-details?company=c1", [k.viewBankDetails]); await screen.findByText("Example Chemicals"); expect(screen.queryByRole("button", { name: "New bank details" })).toBeNull(); expect(screen.queryByRole("button", { name: /^Actions for Example/ })).toBeNull(); cleanup();
  open("/payments/p1?company=c1", [k.viewPayments]); await screen.findByText("Example Chemicals"); for (const name of ["Approve", "Reject"]) expect(screen.queryByRole("button", { name })).toBeNull();
});
