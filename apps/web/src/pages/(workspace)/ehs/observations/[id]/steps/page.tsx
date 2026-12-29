import { RecordingPage } from "@/modules/ehs/components/recording-page";
import { observation } from "@/modules/ehs/lib/reports";

export default function ObservationStepsRoute() {
  return <RecordingPage kind={observation} />;
}
