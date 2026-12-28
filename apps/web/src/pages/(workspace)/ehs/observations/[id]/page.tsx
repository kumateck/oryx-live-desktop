import { RecordPage } from "@/modules/ehs/components/record-page";
import { observation } from "@/modules/ehs/lib/reports";

export default function EhsObservationRoute() {
  return <RecordPage kind={observation} />;
}
