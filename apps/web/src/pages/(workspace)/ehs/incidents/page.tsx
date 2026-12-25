import { ReportsPage } from "@/modules/ehs/components/reports-page";
import { incident } from "@/modules/ehs/lib/reports";

export default function EhsIncidentsRoute() {
  return <ReportsPage kind={incident} />;
}
