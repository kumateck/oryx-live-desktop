import { ReportPage } from "@/modules/ehs/components/report-page";
import { incident } from "@/modules/ehs/lib/reports";

export default function ReportIncidentRoute() {
  return <ReportPage kind={incident} />;
}
