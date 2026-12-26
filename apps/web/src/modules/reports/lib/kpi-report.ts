import { formatDate, formatDateTime } from "@/shared/format/dates";
import type { ReportBook, ReportCell } from "@/shared/reports/report-data";
import { kpiBetter, kpiUnit, type Kpi, type KpiReportData } from "../schemas/kpi-report";

export type KpiReportKind = "financial" | "ehs" | "global";
export const kpiTitles: Record<KpiReportKind, string> = { financial: "Financial KPIs", ehs: "EHS KPIs", global: "Global KPI report" };

const plain = (value: number, most = 2) => value.toLocaleString("en-GB", { maximumFractionDigits: most });
const money = (value: number) => value.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** The unit in words, for a column of its own. */
export function unitName(kpi: Kpi, currency: string | null): string {
  switch (kpi.unit) {
    case kpiUnit.percent: return "%";
    case kpiUnit.days: return "days";
    case kpiUnit.times: return "times";
    case kpiUnit.money: return currency ?? "";
    case kpiUnit.hours: return "hours";
    default: return "";
  }
}
/** A missing figure is never shown as zero. */
export function kpiText(kpi: Kpi, value: number | null, currency: string | null): string {
  if (value === null) return "N/A";
  const unit = unitName(kpi, currency);
  if (kpi.unit === kpiUnit.percent) return `${plain(value)}%`;
  if (kpi.unit === kpiUnit.money) return unit ? `${unit} ${money(value)}` : money(value);
  return unit ? `${plain(value)} ${unit === "days" && value === 1 ? "day" : unit}` : plain(value);
}

/** How the figure moved since the earlier period. It says better or worse only where the KPI has a good direction. */
export function kpiChange(kpi: Kpi): string | null {
  if (kpi.value === null || kpi.previous === null) return null;
  const difference = kpi.value - kpi.previous;
  if (Math.abs(difference) < 0.005) return "no change";
  const size = kpi.unit === kpiUnit.percent ? `${plain(Math.abs(difference))} points`
    : kpi.unit === kpiUnit.money && kpi.previous > 0 ? `${plain((Math.abs(difference) / kpi.previous) * 100, 1)}%` : kpiText(kpi, Math.abs(difference), null);
  const verdict = kpi.better === kpiBetter.neither ? "" : (difference > 0) === (kpi.better === kpiBetter.higher) ? ", better" : ", worse";
  return `${difference > 0 ? "up" : "down"} ${size}${verdict}`;
}

/** The two figures the KPI was worked out from, each with its name. */
export function kpiInputs(kpi: Kpi): { label: string; value: string }[] {
  const inputs = [[kpi.topLabel, kpi.top], [kpi.bottomLabel, kpi.bottom]] as const;
  return inputs.flatMap(([label, value]) => label && value !== null ? [{ label, value: plain(value) }] : []);
}

const day = (value: string) => formatDate(value) ?? value;
export const kpiPeriods = (report: KpiReportData) => ({ now: `${day(report.from)} – ${day(report.to)}`, before: `${day(report.compareFrom)} – ${day(report.compareTo)}` });

/** The same snapshot for the spreadsheet. Values stay numbers, with their unit beside them. */
export function kpiBook(kind: KpiReportKind, report: KpiReportData): ReportBook {
  const periods = kpiPeriods(report);
  const columns = ["KPI", "Value", "Unit", "Before", "First figure", "First figure is", "Second figure", "Second figure is", "How it is worked out", "Follows", "Remarks"];
  const cells = (kpi: Kpi): ReportCell[] => [kpi.name, kpi.value, unitName(kpi, report.currency) || null, kpi.previous, kpi.top, kpi.topLabel, kpi.bottom, kpi.bottomLabel, kpi.formula, kpi.standard, [kpi.missing, kpi.note].filter(Boolean).join(" ") || null];
  return {
    title: kpiTitles[kind], generatedAt: report.generatedAt,
    filters: [{ label: "About", value: report.scope ?? "–" }, { label: "Period", value: periods.now }, { label: "Compared with", value: periods.before }, ...(report.currency ? [{ label: "Currency", value: report.currency }] : [])],
    warnings: [...report.warnings, ...report.groups.flatMap((group) => group.missing ? [`${group.name}: ${group.missing}`] : [])],
    sheets: [
      ...report.groups.filter((group) => group.kpis.length).map((group) => ({ name: group.name, columns, rows: group.kpis.map((kpi) => ({ id: kpi.code, cells: cells(kpi) })) })),
      ...(report.gaps.length ? [{ name: "Not recorded yet", columns: ["KPI", "Asked for by", "What is needed first"], rows: report.gaps.map((gap) => ({ id: gap.name, cells: [gap.name, gap.standard, gap.needs] })) }] : []),
    ],
  };
}
export const generatedText = (report: KpiReportData) => formatDateTime(report.generatedAt) ?? report.generatedAt;
