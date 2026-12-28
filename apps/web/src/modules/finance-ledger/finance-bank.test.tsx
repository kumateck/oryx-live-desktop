// @vitest-environment jsdom
import { cleanup, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { forgetSession, testUserId } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import { agreement, all, candidate, click, line, open, preview, report, suggestions, without } from "./finance-bank.fixture";
import { ledgerKeys as k } from "./lib/ledger";
import { sumOf } from "./lib/bank";

vi.setConfig({ testTimeout: 20_000 });
afterEach(() => { cleanup(); forgetSession(); });
const bank = [k.viewBankAccounts, k.viewBank];
const upload = async (name: string) => userEvent.upload(await screen.findByLabelText(/^Statement from the bank/), new File(["Date,Text,Amount,Balance\n2026-12-02,MONTHLY FEE,-5,995\n"], name, { type: "text/csv" }));

it("records money received, and sends it back with a day and a reason", async () => {
  const user = userEvent.setup(); const { writes } = open("/receipts?company=c1", [k.viewReceipts, k.viewBankAccounts, k.recordReceipt, k.returnReceipt, k.viewParties]);
  expect(await screen.findByText("Example Hospital")).toBeTruthy(); await click("Money received"); const dialog = within(await screen.findByRole("dialog"));
  await user.click(dialog.getByRole("button", { name: "Record" })); expect(await dialog.findByText("Choose the customer")).toBeTruthy(); expect(writes()).toEqual([]);
  await user.click(await dialog.findByRole("combobox", { name: /Customer/ })); await user.click(await screen.findByRole("option", { name: "Example Hospital" })); await user.click(await dialog.findByRole("combobox", { name: /Bank account/ })); await user.click(await screen.findByRole("option", { name: /Main account/ }));
  await user.type(dialog.getByRole("spinbutton", { name: /Amount/ }), "75.5"); await user.type(dialog.getByRole("textbox", { name: /Reference/ }), "TT-9"); await user.click(dialog.getByRole("button", { name: "Record" }));
  await waitFor(() => expect(writes()).toMatchObject([{ path: "receipts", body: { bankAccountId: "a1", partyId: "u1", amount: 75.5, reference: "TT-9", method: 0, statementLineId: null } }]));
  await chooseAction(/^Actions for the money from Example Hospital/, "The money went back"); await user.type(await screen.findByRole("textbox", { name: /What happened/ }), "No cover"); await click("Record the return"); await waitFor(() => expect(writes()[1]).toMatchObject({ path: "receipts/r1/return", body: { reason: "No cover" } })); cleanup();
  open("/receipts?company=c1", [k.viewReceipts]); await screen.findByText("Example Hospital"); expect(screen.queryByRole("button", { name: "Money received" })).toBeNull(); expect(screen.queryByRole("button", { name: /^Actions for the money/ })).toBeNull();
});

it("records a transfer only between two different accounts", async () => {
  const user = userEvent.setup(); const { writes } = open("/bank-transfers?company=c1", [k.viewTransfers, k.viewBankAccounts, k.recordTransfer]); expect(await screen.findByText("Savings")).toBeTruthy(); await click("New transfer");
  for (const name of [/^From/, /^To/]) { await user.click(await screen.findByRole("combobox", { name })); await user.click(await screen.findByRole("option", { name: /Main account/ })); }
  await user.type(screen.getByRole("spinbutton", { name: /What left/ }), "10"); await user.type(screen.getByRole("spinbutton", { name: /What arrived/ }), "10"); await click("Record"); expect(await screen.findByText("Choose another account")).toBeTruthy(); expect(writes()).toEqual([]); cleanup();
  open("/bank-transfers?company=c1", without(k.recordTransfer)); await screen.findByText("Savings"); expect(screen.queryByRole("button", { name: "New transfer" })).toBeNull();
});

it("suggests and never matches by itself; a person accepts one or all the sure ones", async () => {
  const { writes } = open("/reconciliation?company=c1", [...bank, k.matchBankLine]); await screen.findByText("TRANSFER EXAMPLE CHEMICALS"); expect(writes()).toEqual([]);
  await click(/^Accept Entry 11/); await click("Match"); await waitFor(() => expect(writes()).toMatchObject([{ path: "bank-accounts/a1/matches", body: { statementLineIds: ["n1"], entryLineIds: ["g1"] } }]));
  await click("Accept the 1 sure match on this page"); await waitFor(() => expect(writes()[1]).toMatchObject({ path: "bank-accounts/a1/matches/accept", body: { statementLineIds: ["n1"] } })); cleanup();
  open("/reconciliation?company=c1", without(k.matchBankLine)); await screen.findByText("TRANSFER EXAMPLE CHEMICALS"); expect(screen.queryByRole("button", { name: /^Accept/ })).toBeNull();
});

it("records a payment from the bank line that shows it, with the key of payments", async () => {
  const paid = [{ line, candidates: [{ ...candidate, kind: 1, ids: ["y1"], description: "Payment PAY000001-01 to Example Chemicals" }], isCertain: true }];
  const { writes } = open("/reconciliation?company=c1", [...bank, k.confirmPayment], { suggestions: paid }); await click(/^Accept Payment PAY/); await click("Record as paid"); await waitFor(() => expect(writes()).toMatchObject([{ path: "payments/confirm", body: { paymentIds: ["y1"], statementLineId: "n1", date: "2026-12-02" } }])); cleanup();
  open("/reconciliation?company=c1", without(k.confirmPayment), { suggestions: paid }); await screen.findByText(/^Payment PAY000001-01/); expect(screen.queryByRole("button", { name: /^Accept/ })).toBeNull();
});

it("offers for a bank line only what fits its direction, each with its own key", async () => {
  open("/reconciliation?company=c1", all); await openMenu(/^Actions for DEPOSIT/); expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Find in the books", "Money from a customer", "Post as interest received", "Explain the difference"]); cleanup();
  const { writes } = open("/reconciliation?company=c1", [...bank, k.postBankCost]); await openMenu(/^Actions for MONTHLY FEE/); expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Post as a bank charge", "Post as interest paid"]);
  await userEvent.click(screen.getByRole("menuitem", { name: "Post as a bank charge" })); await click("Post"); await waitFor(() => expect(writes()).toMatchObject([{ path: "bank-lines/n3/cost", body: { kind: 0 } }])); cleanup();
  open("/reconciliation?company=c1", bank); await screen.findByText("DEPOSIT"); expect(screen.queryByRole("button", { name: /^Actions for/ })).toBeNull();
});

it("matches several entries only when they add up to the bank line", async () => {
  expect(sumOf([{ amount: 0.1 }, { amount: 0.2 }])).toBe(0.3); const user = userEvent.setup();
  const { writes } = open("/reconciliation?company=c1", [...bank, k.matchBankLine], { suggestions: suggestions.slice(1, 2) }); await chooseAction(/^Actions for DEPOSIT/, "Find in the books"); const dialog = within(await screen.findByRole("dialog"));
  const boxes = await waitFor(() => { const rows = dialog.getAllByRole("row").filter((row) => /Deposit (one|two)/.test(row.textContent)); expect(rows).toHaveLength(2); return rows.map((row) => within(row).getByRole("checkbox")); });
  const [one, two] = boxes; if (!one || !two) throw new Error("Two entries expected."); await user.click(one); expect(dialog.getByRole("button", { name: "Match" }).hasAttribute("disabled")).toBe(true); expect(dialog.getByText(/\$ 60.00 to go/)).toBeTruthy();
  await user.click(two); await user.click(dialog.getByRole("button", { name: "Match" })); await waitFor(() => expect(writes()).toMatchObject([{ path: "bank-accounts/a1/matches", body: { statementLineIds: ["n2"], entryLineIds: ["g2", "g3"] } }]));
});

it("shows what a statement says before it is imported, and reads it again after a change", async () => {
  const { writes } = open("/reconciliation?company=c1", [...bank, k.importStatement]); await click("Import a statement"); await upload("december.csv"); await click("Read the file");
  expect(await screen.findByText("1 new line")).toBeTruthy(); expect(screen.getByText(/2 already here/)).toBeTruthy(); expect(writes()).toMatchObject([{ path: "bank-accounts/a1/statements/preview", body: { fileName: "december.csv" } }]); expect(writes()[0]?.body).not.toHaveProperty("columns");
  await userEvent.click(await screen.findByRole("checkbox", { name: /Decimals after a comma/ })); expect(screen.queryByRole("button", { name: "Import 1 new line" })).toBeNull(); await click("Read the file");
  await click("Import 1 new line"); await waitFor(() => expect(writes()[2]).toMatchObject({ path: "bank-accounts/a1/statements", body: { columns: { date: 1, amount: 3, balance: 4, decimalComma: true } } })); cleanup();
  open("/reconciliation?company=c1", [...bank, k.importStatement], { preview: { ...preview, problem: "The balance does not follow in row 3." } }); await click("Import a statement"); await upload("bad.csv"); await click("Read the file"); expect(await screen.findByText("The balance does not follow in row 3.")).toBeTruthy(); expect(screen.queryByRole("button", { name: /^Import 1/ })).toBeNull(); cleanup();
  open("/reconciliation?company=c1", without(k.importStatement)); await screen.findByText("DEPOSIT"); expect(screen.queryByRole("button", { name: "Import a statement" })).toBeNull();
});

it("undoes a match only with its key and a reason", async () => {
  const { writes } = open("/reconciliation?company=c1&view=matches", [...bank, k.undoBankMatch]); await chooseAction(/^Actions for the match of/, "Undo the match"); expect((await screen.findByRole("button", { name: "Undo" })).hasAttribute("disabled")).toBe(true); expect(writes()).toEqual([]);
  await userEvent.type(screen.getByRole("textbox"), "Wrong month"); await click("Undo"); await waitFor(() => expect(writes()).toMatchObject([{ path: "bank-matches/m1/undo", body: { reason: "Wrong month" } }])); cleanup();
  open("/reconciliation?company=c1&view=matches", without(k.undoBankMatch)); await screen.findByText(/^TRANSFER EXAMPLE/); expect(screen.queryByRole("button", { name: /^Actions for the match/ })).toBeNull();
});

it("agrees with the bank through two people, and not while a line is unexplained", async () => {
  const address = "/reconciliation?company=c1&view=agree"; open(address, all, { report: { ...report, blocked: "1 line of the bank must still be matched, posted or explained." } }); expect(await screen.findByText(/must still be matched/)).toBeTruthy(); expect(screen.queryByRole("button", { name: "Send for approval" })).toBeNull(); cleanup();
  const { writes } = open(address, [...bank, k.prepareBank, k.approveBank]); await click("Send for approval"); await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Send for approval" })); await waitFor(() => expect(writes()).toMatchObject([{ path: "bank-accounts/a1/reconciliations" }]));
  await chooseAction(/^Actions for .*awaiting approval/, "Approve"); await click("Approve"); await waitFor(() => expect(writes()[1]).toMatchObject({ path: "bank-reconciliations/k1/approve" })); cleanup();
  open(address, all, { agreements: [{ ...agreement, createdById: testUserId }] }); await openMenu(/^Actions for .*awaiting approval/); expect(screen.queryByRole("menuitem", { name: "Approve" })).toBeNull(); expect(screen.getByRole("menuitem", { name: "Reject" })).toBeTruthy(); cleanup();
  open(address, all, { agreements: [{ ...agreement, status: 1 }, { ...agreement, id: "k0", asOf: "2026-10-31", status: 1 }] }); await openMenu(/^Actions for .*30.*agreed|^Actions for .*Nov.*agreed/); expect(screen.getByRole("menuitem", { name: "Open again" })).toBeTruthy();
});

it("shows the cash of each account and where a week goes below zero", async () => {
  open("/cash?company=c1", [k.viewCash]); const accounts = within(await screen.findByRole("table", { name: "Bank accounts" })); expect(accounts.getByRole("row", { name: /^Main account/ }).textContent).toContain("$ 400.00");
  const weeks = within(screen.getByRole("table", { name: "Weeks in US Dollar ($)" })); expect(weeks.getByText("(40.00)").className).toContain("destructive"); expect(screen.getByText(/\$ 50.00 from customers is late/).textContent).toContain("Money not matched yet is left out: $ 25.00");
});
