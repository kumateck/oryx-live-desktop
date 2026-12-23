import { Navigate } from "react-router";
import { PriceListRevisionsPage } from "@/modules/costing/components/price-list-revisions-page";
import { commercialKeys, pendingPath } from "@/modules/costing/lib/commercial-transactions";
import { agreementsPath, costingPermissions } from "@/modules/costing/lib/costing";
import { creditNoteKeys, creditNotesPath } from "@/modules/costing/lib/credit-notes";
import { batchCostsPath, landedCostKeys, landedCostsPath } from "@/modules/costing/lib/landed-costs";
import { materialSchedulePath } from "@/modules/costing/lib/material-schedule";
import { productSchedulePath } from "@/modules/costing/lib/product-schedule";
import { priceListKeys } from "@/modules/costing/lib/price-lists";
import { useAccess } from "@/shared/auth/use-access";

const otherPages = [[commercialKeys.view, pendingPath], [creditNoteKeys.view, creditNotesPath], [landedCostKeys.view, landedCostsPath], [landedCostKeys.viewBatches, batchCostsPath],
  [landedCostKeys.viewSchedule, materialSchedulePath], [landedCostKeys.viewProductSchedule, productSchedulePath], [costingPermissions.manage, agreementsPath]] as const;

/** Price lists. Saved links to Costing also land here, so anyone without price lists goes to the first Costing page they may open. */
export default function Page() {
  const { has } = useAccess();
  if (has(priceListKeys.view)) return <PriceListRevisionsPage />;
  return <Navigate to={otherPages.find(([permission]) => has(permission))?.[1] ?? agreementsPath} replace />;
}
