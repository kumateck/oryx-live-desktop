import { lazy, Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/shared/navigation/page-header";
import { useAccess } from "@/shared/auth/use-access";
import { GradesTable, OvertimeTable, PensionTable } from "./config-tables";
import { TaxSchedules } from "./tax-schedules";
import type { ConfigKind } from "../schemas/contracts";
import { configLabels } from "../schemas/editor-schema";
const Grade = lazy(() => import("./grade-dialog").then((module) => ({ default: module.GradeDialog })));
const Band = lazy(() => import("./band-dialog").then((module) => ({ default: module.BandDialog })));
const Pension = lazy(() => import("./pension-dialog").then((module) => ({ default: module.PensionDialog })));
const Overtime = lazy(() => import("./overtime-dialog").then((module) => ({ default: module.OvertimeDialog })));
const Rules = lazy(() => import("./rules-form").then((module) => ({ default: module.RulesForm })));
const addLabels: Record<ConfigKind, string> = { grade: "pay grade", band: "tax bands", pension: "SSNIT rate", overtime: "overtime rate" };
export function PayrollConfigurationPage() {
  const [kind, setKind] = useState<ConfigKind | "rules">("band");
  const [adding, setAdding] = useState<ConfigKind | null>(null);
  const { has } = useAccess();
  return (
    <section className="page-fill">
      <PageHeader
        title="Payroll configuration"
        crumbs={[{ label: "Human resources" }, { label: "Payroll configuration" }]}
        actions={
          kind !== "rules" && has("CanManagePayrollConfiguration") ? (
            <Button onClick={() => setAdding(kind)}>Add {addLabels[kind]}</Button>
          ) : null
        }
      />
      <div role="group" aria-label="Payroll configuration section" className="flex flex-wrap gap-1">
        {(["band", "pension", "grade", "overtime", "rules"] as const).map((value) => (
          <Button key={value} variant={kind === value ? "secondary" : "ghost"} aria-pressed={kind === value} onClick={() => setKind(value)}>
            {value === "rules" ? "Rules" : configLabels[value]}
          </Button>
        ))}
      </div>
      {kind === "rules" ? (
        <Suspense fallback={<p role="status">Loading payroll rules…</p>}>
          <Rules />
        </Suspense>
      ) : kind === "band" ? <TaxSchedules /> : kind === "pension" ? <PensionTable /> : kind === "overtime" ? <OvertimeTable /> : <GradesTable />}
      {adding ? (
        <Suspense fallback={<p role="status">Loading configuration form…</p>}>
          {adding === "grade" ? (
            <Grade onClose={() => setAdding(null)} />
          ) : adding === "band" ? (
            <Band onClose={() => setAdding(null)} />
          ) : adding === "overtime" ? (
            <Overtime onClose={() => setAdding(null)} />
          ) : (
            <Pension onClose={() => setAdding(null)} />
          )}
        </Suspense>
      ) : null}
    </section>
  );
}
