import type { ComponentProps } from "react";
import { ServerDataTable, dataTableColumns } from "@/shared/datatable";
import { licenceStatusLabels, siteNames } from "../lib/compliance";
import type { LicenceLine } from "../schemas/compliance-schema";
import { LicenceStatusBadge, lastDayOf } from "./compliance-badges";

const column = dataTableColumns<LicenceLine>();
const columns = column.columns([
  column.accessor("name", { header: "Name", size: 165, cell: ({ row }) => <span className="break-words font-medium">{row.original.name}</span> }),
  column.accessor((row) => row.documentNumber ?? "", { id: "document", header: "Document", size: 115, cell: ({ row }) => <span className="break-words">{row.original.documentNumber ?? "–"}</span> }),
  column.accessor((row) => row.issuedBy?.name ?? "", { id: "issuedBy", header: "Issued by", size: 125, cell: ({ row }) => <span className="break-words">{row.original.issuedBy?.name ?? "–"}</span> }),
  column.accessor((row) => siteNames(row.sites), { id: "sites", header: "Sites", size: 100, cell: ({ row }) => <span className="break-words">{siteNames(row.original.sites)}</span> }),
  column.accessor((row) => row.responsible ?? "", { id: "responsible", header: "Looked after by", size: 115, cell: ({ row }) => row.original.responsible ?? "–" }),
  column.accessor((row) => row.endsOn ?? "", { id: "endsOn", header: "Last day", size: 110, cell: ({ row }) => lastDayOf(row.original) }),
  column.accessor((row) => licenceStatusLabels[row.status], { id: "status", header: "Status", size: 155, cell: ({ row }) => <LicenceStatusBadge licence={row.original} /> }),
]);

/** Licences and permits, the one that ends first at the top as the server sends them. */
export function LicencesTable(rest: Omit<ComponentProps<typeof ServerDataTable<LicenceLine>>, "columns" | "getRowId">) {
  return <ServerDataTable {...rest} columns={columns} getRowId={(row) => row.id} />;
}
