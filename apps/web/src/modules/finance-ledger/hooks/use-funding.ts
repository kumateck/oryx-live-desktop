import { useMemo } from "react";
import type { DomainEntitiesFinanceLedgerCloseFinanceFundingRequest as CloseBody, DomainEntitiesFinanceLedgerCreateFinanceFundingRequest as CreateBody, DomainEntitiesFinanceLedgerFinanceFundingProgressRequest as ProgressBody, DomainEntitiesFinanceLedgerFinanceFundingStatus as Status, DomainEntitiesFinanceLedgerFinanceFundingTermsRequest as TermsBody } from "@/shared/api/generated/finance-ledger";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import * as api from "../api/ledger-api";
import { fundingOptionsSchema, registers, type FundingOptions, type Register } from "../lib/funding";
import { amountOf, picked, type BankStep, type BankStepValues } from "../lib/funding-forms";
import { ledgerAudit } from "../lib/ledger";

// The three registers have the same steps at addresses of their own. Every hook is called; only the chosen register asks the server.
interface ListArgs { companyId: string; page: number; pageSize: number; searchQuery: string; status?: Status }
export function useFundingList(register: Register, args: ListArgs) {
  const own = { ...args, ...register.audit }; const option = (item: Register) => ({ skip: register !== item, refetchOnMountOrArgChange: true });
  const loans = api.useLoansQuery(own, option(registers.loans)); const credits = api.useTradeCreditsQuery(own, option(registers.credits)); const guarantees = api.useGuaranteesQuery(own, option(registers.guarantees));
  return register === registers.loans ? loans : register === registers.credits ? credits : guarantees;
}

export function useFunding(register: Register, args: { companyId: string; id: string }) {
  const own = { ...args, ...register.audit }; const option = (item: Register) => ({ skip: register !== item, refetchOnMountOrArgChange: true });
  const loan = api.useLoanQuery(own, option(registers.loans)); const credit = api.useTradeCreditQuery(own, option(registers.credits)); const guarantee = api.useGuaranteeQuery(own, option(registers.guarantees));
  return register === registers.loans ? loan : register === registers.credits ? credit : guarantee;
}

/** Banks, currencies, facilities and credits to choose from. */
export function useFundingOptions(register: Register, companyId: string): { options: FundingOptions | null; message: string } {
  const own = { ...register.audit, companyId }; const option = (item: Register) => ({ skip: register !== item, refetchOnMountOrArgChange: true });
  const loans = api.useLoanOptionsQuery(own, option(registers.loans)); const credits = api.useTradeCreditOptionsQuery(own, option(registers.credits)); const guarantees = api.useGuaranteeOptionsQuery(own, option(registers.guarantees));
  const query = register === registers.loans ? loans : register === registers.credits ? credits : guarantees;
  const parsed = useMemo(() => query.data === undefined ? null : fundingOptionsSchema.safeParse(query.data), [query.data]);
  return { options: parsed?.success ? parsed.data : null, message: query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The lists could not be read. Close this and try again." : "" };
}

const notForLoans = { error: { status: 400, data: "A loan has no such step" } } as const;

/** Everything done to a record itself: its approval, its terms and where it stands with the bank. */
export function useFundingWrites(register: Register, companyId: string) {
  const [createLoan, a1] = api.useCreateLoanMutation(); const [createCredit, a2] = api.useCreateTradeCreditMutation(); const [createGuarantee, a3] = api.useCreateGuaranteeMutation();
  const [approveLoan, b1] = api.useApproveLoanMutation(); const [approveCredit, b2] = api.useApproveTradeCreditMutation(); const [approveGuarantee, b3] = api.useApproveGuaranteeMutation();
  const [rejectLoan, c1] = api.useRejectLoanMutation(); const [rejectCredit, c2] = api.useRejectTradeCreditMutation(); const [rejectGuarantee, c3] = api.useRejectGuaranteeMutation();
  const [changeLoan, d1] = api.useChangeLoanTermsMutation(); const [changeCredit, d2] = api.useChangeTradeCreditTermsMutation(); const [changeGuarantee, d3] = api.useChangeGuaranteeTermsMutation();
  const [approveLoanTerms, e1] = api.useApproveLoanTermsMutation(); const [approveCreditTerms, e2] = api.useApproveTradeCreditTermsMutation(); const [approveGuaranteeTerms, e3] = api.useApproveGuaranteeTermsMutation();
  const [rejectLoanTerms, f1] = api.useRejectLoanTermsMutation(); const [rejectCreditTerms, f2] = api.useRejectTradeCreditTermsMutation(); const [rejectGuaranteeTerms, f3] = api.useRejectGuaranteeTermsMutation();
  const [closeLoan, g1] = api.useCloseLoanMutation(); const [closeCredit, g2] = api.useCloseTradeCreditMutation(); const [closeGuarantee, g3] = api.useCloseGuaranteeMutation();
  const [confirmCredit, h2] = api.useConfirmTradeCreditTermsMutation(); const [confirmGuarantee, h3] = api.useConfirmGuaranteeTermsMutation();
  const [applyCredit, i2] = api.useApplyTradeCreditMutation(); const [applyGuarantee, i3] = api.useApplyGuaranteeMutation(); const [issueCredit, j2] = api.useIssueTradeCreditMutation(); const [issueGuarantee, j3] = api.useIssueGuaranteeMutation();
  const loans = register === registers.loans; const credits = register === registers.credits; const base = { ...register.audit, companyId };
  const pick = <A, R>(arg: A, loan: (arg: A) => R, credit: (arg: A) => R, guarantee: (arg: A) => R) => loans ? loan(arg) : credits ? credit(arg) : guarantee(arg);
  /** Steps with the bank that only credits and guarantees have. */
  const withBank = async <A, R>(arg: A, credit: (arg: A) => R, guarantee: (arg: A) => R) => loans ? notForLoans : await (credits ? credit(arg) : guarantee(arg));
  return {
    create: (body: CreateBody) => pick({ ...base, domainEntitiesFinanceLedgerCreateFinanceFundingRequest: body }, createLoan, createCredit, createGuarantee),
    approve: (id: string) => pick({ ...base, id }, approveLoan, approveCredit, approveGuarantee),
    reject: (id: string, reason: string) => pick({ ...base, id, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }, rejectLoan, rejectCredit, rejectGuarantee),
    changeTerms: (id: string, body: TermsBody) => pick({ ...base, id, domainEntitiesFinanceLedgerFinanceFundingTermsRequest: body }, changeLoan, changeCredit, changeGuarantee),
    approveTerms: (id: string, termsId: string) => pick({ ...base, id, termsId }, approveLoanTerms, approveCreditTerms, approveGuaranteeTerms),
    rejectTerms: (id: string, termsId: string, reason: string) => pick({ ...base, id, termsId, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }, rejectLoanTerms, rejectCreditTerms, rejectGuaranteeTerms),
    close: (id: string, body: CloseBody) => pick({ ...base, id, domainEntitiesFinanceLedgerCloseFinanceFundingRequest: body }, closeLoan, closeCredit, closeGuarantee),
    confirmTerms: (id: string, termsId: string, body: ProgressBody) => withBank({ ...base, id, termsId, domainEntitiesFinanceLedgerFinanceFundingProgressRequest: body }, confirmCredit, confirmGuarantee),
    apply: (id: string, body: ProgressBody) => withBank({ ...base, id, domainEntitiesFinanceLedgerFinanceFundingProgressRequest: body }, applyCredit, applyGuarantee),
    issue: (id: string, body: ProgressBody) => withBank({ ...base, id, domainEntitiesFinanceLedgerFinanceFundingProgressRequest: body }, issueCredit, issueGuarantee),
    busy: [a1, a2, a3, b1, b2, b3, c1, c2, c3, d1, d2, d3, e1, e2, e3, f1, f2, f3, g1, g2, g3, h2, h3, i2, i3, j2, j3].some((item) => item.isLoading),
  };
}

export type StepTarget = { fundingId: string; papersId?: string } | { facilityId: string };
/** What every advice of a bank tells. */
export interface BankAdvice { requestId: string; date: string; reference: string; note: string | null; bankCurrencyId: string | null; bankAmount: number | null; confirmRate: boolean }

/** Sends one step of the bank to the address of what it belongs to. */
export function useBankSteps(companyId: string, target: StepTarget, register: Register | null) {
  const [draw, a] = api.useDrawLoanMutation(); const [repay, b] = api.useRepayLoanMutation(); const [payPapers, c] = api.usePayPapersMutation(); const [call, d] = api.useCallGuaranteeMutation();
  const [loanFee, e] = api.usePostLoanFeeMutation(); const [creditFee, f] = api.usePostTradeCreditFeeMutation(); const [guaranteeFee, g] = api.usePostGuaranteeFeeMutation(); const [facilityFee, h] = api.usePostFacilityFeeMutation();
  const [payCredit, i] = api.usePayCreditDepositMutation(); const [payGuarantee, j] = api.usePayGuaranteeDepositMutation(); const [returnCredit, l] = api.useReturnCreditDepositMutation(); const [returnGuarantee, m] = api.useReturnGuaranteeDepositMutation();
  const send = (step: BankStep, advice: BankAdvice, values: BankStepValues, confirmInterest: boolean) => {
    const amount = amountOf(values.amount); const fromMargin = amountOf(values.fromMargin);
    const fee = { ...advice, amount, use: picked(values.use?.value, [0, 1, 2], 0) };
    if ("facilityId" in target) return facilityFee({ ...ledgerAudit.facilities, companyId, id: target.facilityId, domainEntitiesFinanceLedgerFinanceBankFeeRequest: fee });
    const credits = register === registers.credits; const base = { ...(register ?? registers.loans).audit, companyId, id: target.fundingId };
    switch (step) {
      case "draw": return draw({ ...base, domainEntitiesFinanceLedgerDrawFinanceLoanRequest: { ...advice, amount, feeKept: amountOf(values.feeKept), spreadFee: values.spreadFee, supplierId: values.supplier?.value ?? null } });
      case "repay": return repay({ ...base, domainEntitiesFinanceLedgerRepayFinanceLoanRequest: { ...advice, principal: amount, interest: amountOf(values.interest), charge: amountOf(values.charge), early: values.early, closes: values.closes, confirmInterest } });
      case "fee": { const arg = { ...base, domainEntitiesFinanceLedgerFinanceBankFeeRequest: fee }; return credits ? creditFee(arg) : register === registers.guarantees ? guaranteeFee(arg) : loanFee(arg); }
      case "margin": { const arg = { ...base, domainEntitiesFinanceLedgerFinanceMarginRequest: { ...advice, amount } }; return credits ? payCredit(arg) : payGuarantee(arg); }
      case "margin-return": { const arg = { ...base, domainEntitiesFinanceLedgerFinanceMarginRequest: { ...advice, amount } }; return credits ? returnCredit(arg) : returnGuarantee(arg); }
      case "papers": return payPapers({ ...base, documentsId: target.papersId ?? "", domainEntitiesFinanceLedgerPayFinanceDocumentsRequest: { ...advice, fromMargin, loanId: values.loan?.value ?? null, fromLoan: values.loan ? amountOf(values.fromLoan) : 0 } });
      case "call": return call({ ...base, domainEntitiesFinanceLedgerFinanceGuaranteeCallRequest: { ...advice, amount, fromMargin } });
    }
  };
  return { send, busy: [a, b, c, d, e, f, g, h, i, j, l, m].some((item) => item.isLoading) };
}
