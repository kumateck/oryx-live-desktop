import { RecordingPage } from "@/modules/ehs/components/recording-page";
import { incident } from "@/modules/ehs/lib/reports";

export default function IncidentStepsRoute() {
  return <RecordingPage kind={incident} />;
}
