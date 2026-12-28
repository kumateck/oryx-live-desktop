import { FundingDetailPage } from "@/modules/finance-ledger/components/funding-detail-page";
import { registers } from "@/modules/finance-ledger/lib/funding";
export default function Page() { return <FundingDetailPage register={registers.guarantees} />; }
