import { Navigate } from "react-router";
import { PriceListRevisionsPage } from "@/modules/costing/components/price-list-revisions-page";
import { pendingPath } from "@/modules/costing/lib/commercial-transactions";
import { priceListKeys } from "@/modules/costing/lib/price-lists";
import { useAccess } from "@/shared/auth/use-access";

export default function Page() {
  const { has } = useAccess();
  return has(priceListKeys.view) ? <PriceListRevisionsPage /> : <Navigate to={pendingPath} replace />;
}
