import { Navigate } from "react-router";
import { PriceListRevisionsPage } from "@/modules/costing/components/price-list-revisions-page";
import { commercialKeys, pendingPath } from "@/modules/costing/lib/commercial-transactions";
import { creditNoteKeys, creditNotesPath } from "@/modules/costing/lib/credit-notes";
import { batchCostsPath, landedCostKeys, landedCostsPath } from "@/modules/costing/lib/landed-costs";
import { materialSchedulePath } from "@/modules/costing/lib/material-schedule";
import { productSchedulePath } from "@/modules/costing/lib/product-schedule";
import { priceListKeys } from "@/modules/costing/lib/price-lists";
import { useAccess } from "@/shared/auth/use-access";

/** Opens the first Costing view the user may see. */
export default function Page() {
  const { has } = useAccess();
  if (has(priceListKeys.view)) return <PriceListRevisionsPage />;
  return <Navigate to={has(commercialKeys.view) ? pendingPath : has(creditNoteKeys.view) ? creditNotesPath : has(landedCostKeys.view) ? landedCostsPath : has(landedCostKeys.viewBatches) ? batchCostsPath : has(landedCostKeys.viewSchedule) ? materialSchedulePath : productSchedulePath} replace />;
}
