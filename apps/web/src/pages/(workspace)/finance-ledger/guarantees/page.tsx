import { FundingListPage } from "@/modules/finance-ledger/components/funding-list-page";
import { registers } from "@/modules/finance-ledger/lib/funding";
export default function Page() { return <FundingListPage register={registers.guarantees} />; }
