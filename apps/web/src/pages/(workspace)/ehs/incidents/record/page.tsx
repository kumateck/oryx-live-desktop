import { NewRecordPage } from "@/modules/ehs/components/new-record-page";
import { incident } from "@/modules/ehs/lib/reports";

export default function RecordIncidentRoute() {
  return <NewRecordPage kind={incident} />;
}
