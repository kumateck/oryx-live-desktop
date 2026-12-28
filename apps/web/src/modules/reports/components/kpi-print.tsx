import { PrintFacts, PrintHeader, PrintTable } from "@/shared/print/print-sheet";
import { generatedText, kpiBook, kpiChange, kpiInputs, kpiText, kpiTitles, type KpiReportKind } from "../lib/kpi-report";
import type { KpiReportData } from "../schemas/kpi-report";

/** The report on paper: every KPI with what it was worked out from, then what is not recorded yet. */
export function KpiPrint({ kind, report }: { kind: KpiReportKind; report: KpiReportData }) {
  const book = kpiBook(kind, report);
  return <><PrintHeader title={kpiTitles[kind]} aside={<p>Generated {generatedText(report)}</p>} />
    <PrintFacts facts={book.filters} />
    {book.warnings.length ? <ul className="mt-2 list-disc pl-5">{book.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul> : null}
    {report.groups.filter((group) => group.kpis.length).map((group) => <section key={group.name} className="mt-4"><h2 className="mb-1 font-semibold">{group.name}</h2>
      <PrintTable rows={group.kpis} rowKey={(kpi) => kpi.code} empty="No KPIs" columns={[
        { id: "name", header: "KPI", width: "22%", cell: (kpi) => <strong>{kpi.name}</strong> },
        { id: "value", header: "Value", width: "15%", cell: (kpi) => kpiText(kpi, kpi.value, report.currency) },
        { id: "before", header: "Before", width: "18%", cell: (kpi) => <>{kpiText(kpi, kpi.previous, report.currency)}<div>{kpiChange(kpi)}</div></> },
        { id: "from", header: "Worked out from", width: "20%", cell: (kpi) => <>{kpiInputs(kpi).map((input) => <div key={input.label}>{input.label}: {input.value}</div>)}{kpi.missing ? <div>{kpi.missing}</div> : null}{kpi.note ? <div>{kpi.note}</div> : null}</> },
        { id: "how", header: "Definition", cell: (kpi) => <>{kpi.formula}{kpi.standard ? <div>Follows: {kpi.standard}</div> : null}</> },
      ]} /></section>)}
    {report.gaps.length ? <section className="mt-4"><h2 className="mb-1 font-semibold">Not recorded yet</h2>
      <PrintTable rows={report.gaps} rowKey={(gap) => gap.name} empty="Nothing" columns={[{ id: "name", header: "KPI", cell: (gap) => gap.name }, { id: "standard", header: "Asked for by", cell: (gap) => gap.standard }, { id: "needs", header: "What is needed first", cell: (gap) => gap.needs }]} /></section> : null}
  </>;
}
