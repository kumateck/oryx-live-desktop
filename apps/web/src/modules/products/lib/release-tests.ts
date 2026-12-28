import type { ReleaseTests } from "../schemas/release-tests-schema";
import { testStageLabel } from "./product-detail";

type Stages = Pick<ReleaseTests, "intermediate" | "bulk" | "finished">;

export function requiredStages(tests: Stages): string {
  return [tests.intermediate ? "Intermediate" : null, tests.bulk ? "Bulk" : null, tests.finished ? "Finished" : null].filter(Boolean).join(", ");
}

/** What to put right before a new batch can have the test, in the words of the page where it is done. */
export function gapMessage(gap: ReleaseTests["gaps"][number]): string {
  const stage = (testStageLabel(gap.stage) ?? "Required").toLowerCase();
  return gap.kind === 0
    ? `The ${stage} stage needs exactly one verified ${gap.analysisType === 1 ? "microbial" : "chemical"} analytical raw data document.`
    : `No critical step of the procedure asks for the ${stage} test. Add an analytical test request to one.`;
}
