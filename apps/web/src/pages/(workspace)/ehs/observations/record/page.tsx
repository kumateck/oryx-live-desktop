import { NewRecordPage } from "@/modules/ehs/components/new-record-page";
import { observation } from "@/modules/ehs/lib/reports";

export default function RecordObservationRoute() {
  return <NewRecordPage kind={observation} />;
}
