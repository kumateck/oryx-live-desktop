import { DropdownButton } from "@/shared/actions";
import { AnalysisKind } from "./coa-reporting";

/** Opens the chemical or microbial "tests on the COA" settings of a specification. Microbial appears only with a microbial template. */
export function CoaTestsMenu({ require, microbial, onOpen }: { require: string; microbial: boolean; onOpen: (kind: AnalysisKind) => void }) {
  return <DropdownButton label="Tests on COA" variant="outline" size="default" items={[
    { id: "chemical", label: "Chemical tests", require, onSelect: () => onOpen(AnalysisKind.Chemical) },
    microbial && { id: "microbial", label: "Microbial tests", require, onSelect: () => onOpen(AnalysisKind.Microbial) },
  ]} />;
}
