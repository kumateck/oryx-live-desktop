import { ReportsPage } from "@/modules/ehs/components/reports-page";
import { observation } from "@/modules/ehs/lib/reports";

export default function EhsObservationsRoute() {
  return <ReportsPage kind={observation} />;
}
