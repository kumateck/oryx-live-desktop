import type { ComponentProps } from "react";
import { ServerDataTable, dataTableColumns } from "@/shared/datatable";
import { behind } from "../lib/records";
import type { ActionLine } from "../schemas/action-schema";
import { ActionStatusBadge, DueDate } from "./action-badges";

const column = dataTableColumns<ActionLine>();
const first = [
  column.accessor("number", { header: "Number", size: 130, cell: ({ row }) => <span className="font-medium">{row.original.number}</span> }),
  column.accessor("title", { header: "What must be done", cell: ({ row }) => <span className="break-words">{row.original.title}</span> }),
];
const responsible = column.accessor((row) => row.responsible ?? "", { id: "responsible", header: "Responsible", size: 150, cell: ({ row }) => row.original.responsible ?? "–" });
const last = [
  column.accessor("dueDate", { header: "Due", size: 150, cell: ({ row }) => <DueDate {...row.original} /> }),
  column.accessor("status", { header: "Status", size: 160, cell: ({ row }) => <ActionStatusBadge status={row.original.status} /> }),
  column.accessor((row) => behind(row)?.number ?? "", { id: "record", header: "Record", size: 130, cell: ({ row }) => behind(row.original)?.number ?? "–" }),
  column.accessor((row) => row.site ?? "", { id: "site", header: "Site", size: 110, cell: ({ row }) => row.original.site ?? "–" }),
];
const all = column.columns([...first, responsible, ...last]), own = column.columns([...first, ...last]);

type Rest = Omit<ComponentProps<typeof ServerDataTable<ActionLine>>, "columns" | "getRowId">;
/** Actions of everybody, or with `mine` those of the person who looks. */
export function ActionsTable({ mine = false, ...rest }: Rest & { mine?: boolean }) {
  return <ServerDataTable {...rest} columns={mine ? own : all} getRowId={(row) => row.id} />;
}
