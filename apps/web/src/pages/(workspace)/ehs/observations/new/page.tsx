import { ReportPage } from "@/modules/ehs/components/report-page";
import { observation } from "@/modules/ehs/lib/reports";

export default function ReportObservationRoute() {
  return <ReportPage kind={observation} />;
}
