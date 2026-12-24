import type { DomainEntitiesFinanceLedgerApproveFinanceExpenseRequest as Approval, DomainEntitiesFinanceLedgerSaveFinanceExpenseRequest as Saved } from "@/shared/api/generated/finance-ledger";
import { useApproveAdvanceReturnMutation, useApproveExpenseClaimMutation, useApprovePettyCashCountMutation, useApprovePettyCashTransferMutation, useApprovePettyCashVoucherMutation, useApprovePrepaidEndMutation, useApproveProjectDecisionMutation, useApproveServiceBillMutation, useApproveStaffAdvanceMutation,
  useCreateAdvanceReturnMutation, useCreateExpenseClaimMutation, useCreatePettyCashBankingMutation, useCreatePettyCashCountMutation, useCreatePettyCashTopUpMutation, useCreatePettyCashVoucherMutation, useCreatePrepaidEndMutation, useCreateProjectCapitalisationMutation, useCreateProjectEndingMutation,
  useCreateServiceBillMutation, useCreateStaffAdvanceMutation, useRejectAdvanceReturnMutation, useRejectExpenseClaimMutation, useRejectPettyCashCountMutation, useRejectPettyCashTransferMutation, useRejectPettyCashVoucherMutation, useRejectPrepaidEndMutation, useRejectProjectDecisionMutation,
  useRejectServiceBillMutation, useRejectStaffAdvanceMutation } from "../api/ledger-api";
import { bookOf, expenseBooks } from "../lib/expense-books";
import { expenseKind, type ExpenseKind } from "../lib/expenses";
import type { LedgerCompany } from "../lib/ledger";

/** Prepares a document of any kind. Each kind has its own address on the server, with its own key. */
export function useCreateExpense(company: LedgerCompany) {
  const [claim] = useCreateExpenseClaimMutation(); const [advance] = useCreateStaffAdvanceMutation(); const [back] = useCreateAdvanceReturnMutation(); const [voucher] = useCreatePettyCashVoucherMutation(); const [topUp] = useCreatePettyCashTopUpMutation(); const [banking] = useCreatePettyCashBankingMutation();
  const [count] = useCreatePettyCashCountMutation(); const [bill] = useCreateServiceBillMutation(); const [end] = useCreatePrepaidEndMutation(); const [capitalise] = useCreateProjectCapitalisationMutation(); const [finish] = useCreateProjectEndingMutation();
  return (kind: ExpenseKind, body: Saved) => {
    const ask = { ...expenseBooks[bookOf(kind)].audit, companyId: company.id, domainEntitiesFinanceLedgerSaveFinanceExpenseRequest: body };
    switch (kind) {
      case expenseKind.claim: return claim(ask);
      case expenseKind.advance: return advance(ask);
      case expenseKind.advanceReturn: return back(ask);
      case expenseKind.voucher: return voucher(ask);
      case expenseKind.topUp: return topUp(ask);
      case expenseKind.banking: return banking(ask);
      case expenseKind.count: return count(ask);
      case expenseKind.bill: return bill(ask);
      case expenseKind.prepaidEnd: return end(ask);
      case expenseKind.capitalise: return capitalise(ask);
      case expenseKind.finish: return finish(ask);
    }
  };
}

/** Approves or rejects a document of any kind, at the address of its kind. */
export function useDecideExpense(company: LedgerCompany) {
  const [claimYes] = useApproveExpenseClaimMutation(); const [advanceYes] = useApproveStaffAdvanceMutation(); const [backYes] = useApproveAdvanceReturnMutation(); const [voucherYes] = useApprovePettyCashVoucherMutation(); const [transferYes] = useApprovePettyCashTransferMutation();
  const [countYes] = useApprovePettyCashCountMutation(); const [billYes] = useApproveServiceBillMutation(); const [endYes] = useApprovePrepaidEndMutation(); const [projectYes] = useApproveProjectDecisionMutation();
  const [claimNo] = useRejectExpenseClaimMutation(); const [advanceNo] = useRejectStaffAdvanceMutation(); const [backNo] = useRejectAdvanceReturnMutation(); const [voucherNo] = useRejectPettyCashVoucherMutation(); const [transferNo] = useRejectPettyCashTransferMutation();
  const [countNo] = useRejectPettyCashCountMutation(); const [billNo] = useRejectServiceBillMutation(); const [endNo] = useRejectPrepaidEndMutation(); const [projectNo] = useRejectProjectDecisionMutation();
  const base = (kind: ExpenseKind, id: string) => ({ ...expenseBooks[bookOf(kind)].audit, companyId: company.id, id });
  const approve = (kind: ExpenseKind, id: string, body: Approval) => {
    const ask = { ...base(kind, id), domainEntitiesFinanceLedgerApproveFinanceExpenseRequest: body };
    switch (kind) {
      case expenseKind.claim: return claimYes(ask);
      case expenseKind.advance: return advanceYes(ask);
      case expenseKind.advanceReturn: return backYes(ask);
      case expenseKind.voucher: return voucherYes(ask);
      case expenseKind.topUp: case expenseKind.banking: return transferYes(ask);
      case expenseKind.count: return countYes(ask);
      case expenseKind.bill: return billYes(ask);
      case expenseKind.prepaidEnd: return endYes(ask);
      case expenseKind.capitalise: case expenseKind.finish: return projectYes(ask);
    }
  };
  const reject = (kind: ExpenseKind, id: string, reason: string) => {
    const ask = { ...base(kind, id), domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } };
    switch (kind) {
      case expenseKind.claim: return claimNo(ask);
      case expenseKind.advance: return advanceNo(ask);
      case expenseKind.advanceReturn: return backNo(ask);
      case expenseKind.voucher: return voucherNo(ask);
      case expenseKind.topUp: case expenseKind.banking: return transferNo(ask);
      case expenseKind.count: return countNo(ask);
      case expenseKind.bill: return billNo(ask);
      case expenseKind.prepaidEnd: return endNo(ask);
      case expenseKind.capitalise: case expenseKind.finish: return projectNo(ask);
    }
  };
  return { approve, reject };
}
