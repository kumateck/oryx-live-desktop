import { CostFormPage } from "@/modules/finance-ledger/components/cost-form-page";
import { expenseKind } from "@/modules/finance-ledger/lib/expenses";
export default function Page() { return <CostFormPage kind={expenseKind.voucher} />; }
