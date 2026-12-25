import type { ComponentProps } from "react";
import { ServerDataTable, dataTableColumns } from "@/shared/datatable";
import type { ActionLine } from "../schemas/action-schema";
import { ActionStatusBadge, DueDate } from "./action-badges";

const column = dataTableColumns<ActionLine>();
const first = [
  column.accessor("number", { header: "Number", size: 140, cell: ({ row }) => <span className="font-medium">{row.original.number}</span> }),
  column.accessor("title", { header: "What must be done", cell: ({ row }) => <span className="break-words">{row.original.title}</span> }),
];
const responsible = column.accessor((row) => row.responsible ?? "", { id: "responsible", header: "Responsible", size: 170, cell: ({ row }) => row.original.responsible ?? "–" });
const last = [
  column.accessor("dueDate", { header: "Due", size: 190, cell: ({ row }) => <DueDate {...row.original} /> }),
  column.accessor((row) => row.reportNumber ?? "", { id: "record", header: "Record", size: 150, cell: ({ row }) => row.original.reportNumber ?? "–" }),
  column.accessor((row) => row.site ?? "", { id: "site", header: "Site", size: 150, cell: ({ row }) => row.original.site ?? "–" }),
  column.accessor("status", { header: "Status", size: 170, cell: ({ row }) => <ActionStatusBadge status={row.original.status} /> }),
];
const all = column.columns([...first, responsible, ...last]), own = column.columns([...first, ...last]);

type Rest = Omit<ComponentProps<typeof ServerDataTable<ActionLine>>, "columns" | "getRowId">;
/** Actions of everybody, or with `mine` those of the person who looks. */
export function ActionsTable({ mine = false, ...rest }: Rest & { mine?: boolean }) {
  return <ServerDataTable {...rest} columns={mine ? own : all} getRowId={(row) => row.id} />;
}
