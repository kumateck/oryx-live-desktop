import type { ComponentProps } from "react";
import { ServerDataTable, dataTableColumns } from "@/shared/datatable";
import { formatDateTime } from "@/shared/format/dates";
import { incident, reportKinds, type ReportKind } from "../lib/reports";
import type { ReportLine } from "../schemas/report-schema";
import { ReportStatusBadge, ReportWarnings } from "./report-badges";

const column = dataTableColumns<ReportLine>();
const status = column.accessor("status", { header: "Status", size: 130, cell: ({ row }) => <ReportStatusBadge status={row.original.status} /> });
// The status comes early, so that it is in sight on a small screen as well.
const base = [
  column.accessor("number", { header: "Number", size: 140, cell: ({ row }) => <span className="font-medium">{row.original.number}</span> }),
  column.accessor("title", { header: "What happened", cell: ({ row }) => <span className="flex min-w-0 flex-wrap items-center gap-1.5"><span className="break-words">{row.original.title}</span><ReportWarnings {...row.original} /></span> }),
  status,
  column.accessor("happenedAt", { header: "Happened", size: 180, cell: ({ row }) => formatDateTime(row.original.happenedAt) ?? "–" }),
  column.accessor((row) => [row.site, ...row.otherSites].filter(Boolean).join(", "), { id: "site", header: "Site", size: 150, cell: ({ getValue }) => <span className="break-words">{getValue() || "–"}</span> }),
];
const types = column.accessor((row) => row.types.join(", "), { id: "types", header: "Types", size: 170, cell: ({ row }) => <span className="break-words">{row.original.types.join(", ") || "–"}</span> });
const severity = column.accessor((row) => row.severity ?? "", { id: "severity", header: "Severity", size: 120, cell: ({ row }) => row.original.severity ?? "–" });
const by = column.accessor((row) => row.reportedBy ?? "", { id: "reportedBy", header: "Reported by", size: 170, cell: ({ row }) => row.original.reportedBy ?? "–" });
const kind = column.accessor("kind", { header: "Kind", size: 130, cell: ({ row }) => row.original.kind === incident ? "Incident" : "Observation" });
const ofKind = { 0: column.columns([...base, types, severity, by]), 1: column.columns([...base, types, by]) };
const own = column.columns([...base, kind]);

type Rest = Omit<ComponentProps<typeof ServerDataTable<ReportLine>>, "columns" | "getRowId" | "label">;
/** The reports of one kind, or with "own" the person's own of both kinds. */
export function ReportsTable({ of, ...rest }: Rest & { of: ReportKind | "own" }) {
  return <ServerDataTable {...rest} label={of === "own" ? "My reports" : reportKinds[of].title} columns={of === "own" ? own : ofKind[of]} getRowId={(row) => row.id} />;
}
