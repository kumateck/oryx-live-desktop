import type { ComponentProps } from "react";
import { Badge } from "@/components/ui/badge";
import { ServerDataTable, dataTableColumns } from "@/shared/datatable";
import { auditTypeLabels } from "../lib/audits";
import type { AuditLine } from "../schemas/audit-schema";
import { plannedDays } from "./answer-heading";
import { InspectionStatusBadge } from "./inspection-badges";

const column = dataTableColumns<AuditLine>();
const first = [
  column.accessor("number", { header: "Number", size: 122, cell: ({ row }) => <span className="font-medium">{row.original.number}</span> }),
  column.accessor("title", { header: "Title", size: 175, cell: ({ row }) => <span className="break-words">{row.original.title}</span> }),
  column.accessor((row) => auditTypeLabels[row.type], { id: "type", header: "Type", size: 105, cell: ({ row }) => <span className="break-words">{auditTypeLabels[row.original.type]}</span> }),
];
const lead = column.accessor((row) => row.inspector ?? "", { id: "lead", header: "Lead auditor", size: 115, cell: ({ row }) => row.original.inspector ?? "–" });
const role = column.accessor((row) => row.isLead ? "Lead auditor" : "Team", { id: "role", header: "You are", size: 120 });
const last = [
  column.accessor((row) => row.sites.map((site) => site.name).join(", "), { id: "sites", header: "Sites", size: 102, cell: ({ row }) => <span className="break-words">{row.original.sites.map((site) => site.name).join(", ") || "–"}</span> }),
  column.accessor("dueDate", { header: "Planned", size: 138, cell: ({ row }) => <span className="inline-flex flex-wrap items-center gap-1.5">{plannedDays(row.original)}{row.original.overdue ? <Badge variant="destructive">Overdue</Badge> : null}</span> }),
  column.accessor("status", { header: "Status", size: 126, cell: ({ row }) => <InspectionStatusBadge status={row.original.status} /> }),
];
const all = column.columns([...first, lead, ...last]), own = column.columns([...first, role, ...last]);

type Rest = Omit<ComponentProps<typeof ServerDataTable<AuditLine>>, "columns" | "getRowId">;
/** Audits of everybody, or with `mine` those the person who looks leads or helps with. */
export function AuditsTable({ mine = false, ...rest }: Rest & { mine?: boolean }) {
  return <ServerDataTable {...rest} columns={mine ? own : all} getRowId={(row) => row.id} />;
}
