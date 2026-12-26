import { useMemo, useState } from "react";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { certificateAudit, useOwnCertificatesQuery } from "../api/certificate-api";
import { certificateStateLabels } from "../lib/certificates";
import { ownCertificatesSchema, type OwnCertificate } from "../schemas/certificate-schema";
import { CertificateDocument, CertificateFiles, CertificateStateBadge, lastDay } from "./certificate-parts";

const column = dataTableColumns<OwnCertificate>(), none: OwnCertificate[] = [];

/** The safety certificates of the person who looks, what ends soon first. HR or the EHS team records them. */
export function OwnCertificates() {
  const query = useOwnCertificatesQuery(certificateAudit);
  const parsed = useMemo(() => query.data ? ownCertificatesSchema.safeParse(query.data) : null, [query.data]);
  const [shown, setShown] = useState<OwnCertificate | null>(null);
  const columns = useMemo(() => column.columns([
    column.accessor("certificate", { header: "Certificate", cell: ({ row }) => <span className="break-words font-medium">{row.original.certificate}</span> }),
    column.accessor("completedOn", { header: "Given on", size: 130, cell: ({ row }) => formatDate(row.original.completedOn) ?? "–" }),
    column.accessor((row) => row.expiresOn ?? "9999", { id: "expiresOn", header: "Last valid day", size: 140, cell: ({ row }) => lastDay(row.original) }),
    column.accessor((row) => [row.documentNumber, row.issuedBy].filter(Boolean).join(" · "), { id: "document", header: "Number and issuer", cell: ({ row }) => <CertificateDocument row={row.original} label={`Files of ${row.original.certificate}`} onOpen={() => setShown(row.original)} /> }),
    column.accessor((row) => certificateStateLabels[row.state], { id: "state", header: "Status", size: 190, cell: ({ row }) => <CertificateStateBadge state={row.original.state} /> }),
  ]), []);
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned certificates this app could not read." : null;
  return <><ClientDataTable label="My certificates" columns={columns} rows={parsed?.success ? parsed.data : none} getRowId={(row) => row.id} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={error} onRetry={() => void query.refetch()}
    emptyTitle="No certificates" emptyDescription="Safety certificates recorded for you appear here. Ask HR or the EHS team when one is missing." />
    {shown ? <CertificateFiles row={shown} title={shown.certificate} onClose={() => setShown(null)} /> : null}</>;
}
