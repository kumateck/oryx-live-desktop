import { useState } from "react";
import type { Series } from "../lib/api";
import { amount } from "../lib/values";

const width = 560, height = 240, left = 56, right = 64, top = 16, bottom = 36;
/** Evenly spaced round numbers that cover the range. */
function ticks(low: number, high: number): number[] {
  const rough = (high - low) / 4, power = 10 ** Math.floor(Math.log10(rough)), step = [1, 2, 5, 10].map((part) => part * power).find((value) => value >= rough) ?? rough;
  const first = Math.floor(low / step), last = Math.ceil(high / step);
  return Array.from({ length: last - first + 1 }, (_, index) => Number(((first + index) * step).toPrecision(12)));
}

/** One test at one condition over time, with its limits. Every value is also in the table beside it. */
export function TrendPlot({ series }: { series: Series }) {
  const [active, setActive] = useState<number | null>(null);
  const points = (series.points ?? []).flatMap((point) => typeof point.value === "number" ? [{ month: point.months ?? 0, value: point.value, passed: point.passed }] : []);
  if (points.length < 2) return null;
  const limits = [["Lower limit", series.lowerLimit], ["Upper limit", series.upperLimit]].flatMap(([label, value]) => typeof value === "number" ? [{ label: String(label), value }] : []);
  const values = [...points.map((point) => point.value), ...limits.map((limit) => limit.value)], low = Math.min(...values), high = Math.max(...values), room = (high - low || Math.abs(high) || 1) * 0.08;
  const scale = ticks(low - room, high + room), from = scale[0] ?? low, to = scale[scale.length - 1] ?? high, months = Math.max(...points.map((point) => point.month), 1);
  const x = (month: number) => left + month / months * (width - left - right), y = (value: number) => top + (to - value) / (to - from) * (height - top - bottom);
  const shown = active === null ? null : points[active] ?? null, title = `${series.testName ?? "Result"} over ${months} months`;
  return <figure className="min-w-0"><figcaption className="text-sm">{series.testName}{series.unit ? `, ${series.unit}` : ""} <span role="status" className="text-muted-foreground">{shown ? `Month ${shown.month}: ${amount(shown.value, series.unit) ?? ""}` : "by month"}</span></figcaption>
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title} className="h-auto w-full max-w-2xl" onMouseLeave={() => setActive(null)}>
      {scale.map((tick) => <g key={tick}><line x1={left} x2={width - right} y1={y(tick)} y2={y(tick)} className="stroke-border" strokeWidth={1} /><text x={left - 8} y={y(tick) + 4} textAnchor="end" className="fill-muted-foreground text-[11px]">{amount(tick)}</text></g>)}
      {[...new Set(points.map((point) => point.month))].map((month) => <text key={month} x={x(month)} y={height - 14} textAnchor="middle" className="fill-muted-foreground text-[11px]">{month}</text>)}
      {limits.map((limit) => <g key={limit.label}><line x1={left} x2={width - right} y1={y(limit.value)} y2={y(limit.value)} className="stroke-foreground" strokeWidth={1} strokeDasharray="5 4" /><text x={width - right + 4} y={y(limit.value) + 4} className="fill-foreground text-[11px]">{limit.label.split(" ")[0]}</text></g>)}
      <polyline points={points.map((point) => `${x(point.month)},${y(point.value)}`).join(" ")} fill="none" className="stroke-primary" strokeWidth={2} strokeLinejoin="round" />
      {shown ? <line x1={x(shown.month)} x2={x(shown.month)} y1={top} y2={height - bottom} className="stroke-muted-foreground" strokeWidth={1} /> : null}
      {points.map((point, index) => <g key={point.month} onMouseEnter={() => setActive(index)}><circle cx={x(point.month)} cy={y(point.value)} r={14} fill="transparent" /><circle cx={x(point.month)} cy={y(point.value)} r={4.5} className="fill-primary stroke-card" strokeWidth={2} /><title>{`Month ${point.month}: ${amount(point.value, series.unit) ?? ""}${point.passed === false ? ", outside its limit" : ""}`}</title></g>)}
    </svg></figure>;
}
