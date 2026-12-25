import { RecordPage } from "@/modules/ehs/components/record-page";
import { incident } from "@/modules/ehs/lib/reports";

export default function EhsIncidentRoute() {
  return <RecordPage kind={incident} />;
}
