import { useMemo, useState } from "react";
import { Check, Pencil, Printer } from "lucide-react";
import { Link, useParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StockQualityActions } from "@/modules/fg-dispatch/public";
import { useAccess } from "@/shared/auth/use-access";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate, formatDateTime, formatMonthYear } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { formatCount } from "@/shared/packing/packs";
import { RichTextView } from "@/shared/rich-text/rich-text-view";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { audit, notePermissions, noteSchema, notesPath, useGetApiV1ProductionScheduleFinishedGoodsTransferNoteByIdQuery, type TransferNote } from "../notes";
import { packsOf, type ReceiptMode } from "../lib/receipt";
import { Packs } from "./note-columns";
import { NotePrint } from "./note-print";
import { ReceiptDialog } from "./receipt-dialog";

const packLabel = (value: number, layout: TransferNote["layout"]) => { const count = packsOf(value, layout); return count === null ? "–" : `${formatCount(count)} packs`; };

function Detail({ note }: { note: TransferNote }) {
  const { has } = useAccess();
  const [open, setOpen] = useState<ReceiptMode | "print" | null>(null);
  const pack = (value: number) => packLabel(value, note.layout);
  const actions = <div className="flex gap-2">
    {!note.approved && !note.refused && has(notePermissions.approve) ? <Button type="button" size="sm" onClick={() => setOpen("approve")}><Check />Approve</Button> : null}
    {note.approved && has(notePermissions.adjust) ? <Button type="button" size="sm" variant="outline" onClick={() => setOpen("adjust")}><Pencil />Adjust</Button> : null}
    <Button type="button" size="sm" variant="outline" onClick={() => setOpen("print")}><Printer />Print</Button></div>;
  return <article className="min-w-0 space-y-4">
    <PageHeader title={note.number ?? note.productName} crumbs={[{ label: "Finished Goods Transfer Notes", to: notesPath }, { label: note.number ?? note.batchNumber ?? "Transfer note" }]} actions={actions} />
    <div className="flex flex-wrap items-center gap-2"><Badge variant={note.approved ? "default" : note.refused ? "destructive" : "secondary"}>{note.approved ? "Approved" : note.refused ? "Rejected" : "Pending"}</Badge>
      <span className="text-sm text-muted-foreground">{[`Created ${formatDate(note.createdAt) ?? "on an unrecorded date"}`, note.createdBy ? `by ${note.createdBy}` : null].filter(Boolean).join(" ")}</span></div>
    <div className="grid gap-3 lg:grid-cols-2">
      <DetailGroup title="Product and batch">
        <DetailItem label="Department" value={note.department ?? note.from} /><DetailItem label="Product" value={note.productName} /><DetailItem label="Batch Number" value={note.batchNumber} />
        <DetailItem label="Mfg Date" value={formatMonthYear(note.made)} /><DetailItem label="Exp Date" value={formatMonthYear(note.expires)} />
        <DetailItem label="Packing Style" value={note.packing} /><DetailItem label="Pack per Shipper" value={note.perShipper ? note.perShipper.toLocaleString() : null} />
      </DetailGroup>
      <DetailGroup title="Receipt">
        <DetailItem label="Total Packs Transferred" value={<Packs value={note.total} note={note} />} />
        <DetailItem label="Physical Count" value={note.approved ? pack(note.physicalCount) : null} />
        <DetailItem label="Total Packs Received" value={note.approved ? <Packs value={note.received} note={note} /> : null} />
        <DetailItem label="Quarantine" value={note.approved ? pack(note.quarantined) : null} /><DetailItem label="Damaged" value={note.approved ? pack(note.damaged) : null} /><DetailItem label="Rejected" value={note.approved ? pack(note.rejected) : null} />
        <DetailItem label="Receiving Supervisor" value={note.receivedBy} /><DetailItem label="Received" value={formatDateTime(note.receivedAt)} />
      </DetailGroup>
    </div>
    <section className="space-y-1 rounded-lg border bg-card p-4"><h2 className="text-sm font-semibold">Notes</h2>
      {note.notes ? <RichTextView html={note.notes} className="text-sm" /> : <p className="text-sm text-muted-foreground">No receipt or discrepancy notes.</p>}</section>
    <StockQualityActions id={note.id} received={note.approved} needsReconciliation={note.needsReconciliation} held={note.held}
      unitsPerPack={note.layout.baseUnitsPerPack ?? 0} packsPerShipper={note.perShipper} packingName={note.packing ?? ""} />
    {open === "print" ? <NotePrint note={note} onClose={() => setOpen(null)} /> : open ? <ReceiptDialog note={note} mode={open} onClose={() => setOpen(null)} /> : null}
  </article>;
}

export function NoteDetailPage() {
  const { id = "" } = useParams();
  const query = useGetApiV1ProductionScheduleFinishedGoodsTransferNoteByIdQuery({ ...audit, id }, { skip: !id });
  const note = useMemo(() => { const parsed = noteSchema.safeParse(query.data ?? null); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading transfer note" groups={3} />;
  if (!note) return <div role="alert" className="mx-auto max-w-md space-y-3 py-12 text-center">
    <h1 className="text-lg font-semibold">Transfer note unavailable</h1><p className="text-sm text-muted-foreground">{query.error ? apiErrorMessage(query.error) : "The server returned a transfer note the app could not read."}</p>
    <div className="flex justify-center gap-2"><Button size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button><Button asChild size="sm"><Link to={notesPath}>Transfer notes</Link></Button></div></div>;
  return <Detail note={note} />;
}
