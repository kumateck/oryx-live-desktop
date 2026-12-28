import type { ComponentProps } from "react";
import { ServerDataTable, dataTableColumns } from "@/shared/datatable";
import type { InspectionLine } from "../schemas/inspection-schema";
import { DueDate } from "./action-badges";
import { InspectionStatusBadge } from "./inspection-badges";

const column = dataTableColumns<InspectionLine>();
const first = [
  column.accessor("number", { header: "Number", size: 130, cell: ({ row }) => <span className="font-medium">{row.original.number}</span> }),
  column.accessor("title", { header: "Title", cell: ({ row }) => <span className="break-words">{row.original.title}</span> }),
  column.accessor((row) => row.checklistName ?? "", { id: "checklist", header: "Checklist", size: 180, cell: ({ row }) => <span className="break-words">{row.original.checklistName ?? "–"}</span> }),
];
const inspector = column.accessor((row) => row.inspector ?? "", { id: "inspector", header: "Inspector", size: 150, cell: ({ row }) => row.original.inspector ?? "–" });
const last = [
  column.accessor((row) => row.sites.map((site) => site.name).join(", "), { id: "sites", header: "Sites", size: 150, cell: ({ row }) => <span className="break-words">{row.original.sites.map((site) => site.name).join(", ") || "–"}</span> }),
  column.accessor("dueDate", { header: "Due", size: 150, cell: ({ row }) => <DueDate {...row.original} /> }),
  column.accessor("status", { header: "Status", size: 160, cell: ({ row }) => <InspectionStatusBadge status={row.original.status} /> }),
];
const all = column.columns([...first, inspector, ...last]), own = column.columns([...first, ...last]);

type Rest = Omit<ComponentProps<typeof ServerDataTable<InspectionLine>>, "columns" | "getRowId">;
/** Inspections of everybody, or with `mine` those of the person who looks. */
export function InspectionsTable({ mine = false, ...rest }: Rest & { mine?: boolean }) {
  return <ServerDataTable {...rest} columns={mine ? own : all} getRowId={(row) => row.id} />;
}
