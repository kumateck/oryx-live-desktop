import { useSearchParams } from "react-router";
import { AllocationListPage } from "@/modules/fg-dispatch/components/allocation-pages";
import { PackingListsPage } from "@/modules/fg-dispatch/components/packing-lists-page";

/** Packing Lists by default; ?type=1 keeps the approved allocations on their way to the customer. */
export default function AllocationsRoute() {
  const [params] = useSearchParams();
  return params.get("type") === "1" ? <AllocationListPage /> : <PackingListsPage />;
}
