import { useMemo, useState, type ReactNode } from "react";
import { GitBranchPlus, Pencil, Printer, Send, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { ApprovalAssignee } from "@/shared/approvals/approval-assignee";
import { ConfirmActionDialog, TableMenu, type ActionItem } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { ReviewPanel } from "@/shared/reviews/review-panel";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useSubmitVendorListDraftMutation, useVendorListPrintQuery, useVendorListQuery } from "../api/avl-api";
import { ListStatus, ReviewStatus, detailSchema, monthLabel, stageLabel, type ListDetail, type ListLine, type Signatory } from "../lib/avl";
import { avlAudit, avlKeys, avlModelType, avlRoot } from "../lib/keys";
import { avlActionPermissions } from "../manifest";
import { stageVariant } from "./avl-list-page";
import { VendorListPrint } from "./avl-print";
import { DeleteVendorListDialog } from "./avl-delete-dialog";

const column = dataTableColumns<ListLine>();

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return <div className="min-w-0"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="text-sm">{children}</dd></div>;
}
function Signed({ label, person }: { label: string; person: Signatory | null }) {
  return <Fact label={label}>{person ? <>{person.name}{person.designation ? <span className="block text-xs text-muted-foreground">{person.designation}</span> : null}
    <span className="block text-xs text-muted-foreground">{formatDate(person.signedAt) ?? ""}</span></> : "–"}</Fact>;
}

/** Fetches the list through the print endpoint (its own key) and shows the paper layout. */
function PrintFromServer({ id, onClose }: { id: string; onClose: () => void }) {
  const query = useVendorListPrintQuery({ ...avlAudit, id });
  const parsed = query.data ? detailSchema.safeParse(query.data) : null;
  if (!parsed?.success) return null;
  return <VendorListPrint list={parsed.data} onClose={onClose} />;
}

function useActions(list: ListDetail | null, onPrint: () => void, onDelete: () => void, onSubmit: () => void): ActionItem[] {
  const navigate = useNavigate();
  if (!list) return [];
  const inReview = list.status === ListStatus.Pending && (list.reviewStatus === ReviewStatus.AwaitingReview || list.reviewStatus === ReviewStatus.Returned);
  const canStart = list.status === ListStatus.Approved && !list.hasListInPreparation;
  const items: ActionItem[] = [{ id: "print", label: "Print", icon: Printer, require: avlKeys.print, onSelect: onPrint }];
  if (list.status === ListStatus.Draft) {
    items.push({ id: "edit-draft", label: "Edit draft", icon: Pencil, require: avlKeys.editDraft, onSelect: () => void navigate(`${avlRoot}/${list.id}/draft`) });
    items.push({ id: "submit", label: "Submit for review", icon: Send, require: avlKeys.submit,
      disabled: list.lines.length === 0 || list.draftVersion === undefined, onSelect: onSubmit });
  }
  if (inReview || canStart) items.push({ id: "correct", label: "Correct list", icon: Pencil, require: avlKeys.edit, onSelect: () => void navigate(`${avlRoot}/${list.id}/edit`) });
  if (canStart) items.push({ id: "revise", label: "New revision", icon: GitBranchPlus, require: avlKeys.revise, onSelect: () => void navigate(`${avlRoot}/revise`) });
  items.push({ id: "delete", label: "Delete revision", icon: Trash2, destructive: true, separated: true,
    require: avlActionPermissions.delete, onSelect: onDelete });
  return items;
}

function CorrectionHistory({ list }: { list: ListDetail }) {
  if (list.followUpCorrectionId) {
    return <Link className="text-sm text-primary underline underline-offset-2" to={`${avlRoot}/${list.followUpCorrectionId}/details`}>
      View submitted correction
    </Link>;
  }
  if (list.correctionOfId && list.status === ListStatus.Pending) {
    return <p className="text-sm text-muted-foreground">
      The <Link className="text-primary underline underline-offset-2" to={`${avlRoot}/${list.correctionOfId}/details`}>previously approved copy</Link> stays in use until this correction is approved.
    </p>;
  }
  if (list.status === ListStatus.Pending && list.approvedAt) {
    return <p className="text-sm text-muted-foreground">
      This revision has a correction in progress. Procurement uses its last approved details until the correction is approved.
    </p>;
  }
  return null;
}

function VendorListFacts({ list }: { list: ListDetail }) {
  return <section aria-label="List" className="space-y-3 rounded-lg border bg-card p-4">
    <div className="flex flex-wrap items-center gap-2"><Badge variant={stageVariant(list)}>{stageLabel(list.status, list.reviewStatus)}</Badge>
      {list.status === ListStatus.Pending ? <ApprovalAssignee modelType={avlModelType} modelId={list.id} /> : null}</div>
    <dl className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <Fact label="Annexure No.">{list.annexureNumber ?? "–"}</Fact><Fact label="Revision No.">{list.revisionNumber}</Fact>
      <Fact label="Supersedes">{list.supersedesRevision ?? "–"}</Fact>
      <Signed label="Prepared by" person={list.preparedBySignatory} /><Signed label="Checked by" person={list.checkedBy} /><Signed label="Approved by" person={list.approvedBy} />
    </dl>
    {list.status === ListStatus.Superseded ? <p className="text-sm text-muted-foreground">Superseded {formatDate(list.supersededAt) ?? ""}.</p> : null}
    <CorrectionHistory list={list} />
  </section>;
}

/** One revision: its header, its lines (lapsed ones marked), its review and its signatures. */
export function VendorListDetailPage() {
  const { id = "" } = useParams();
  const query = useVendorListQuery({ ...avlAudit, id }, { skip: !id, refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.data ? detailSchema.safeParse(query.data) : null, [query.data]);
  const [printing, setPrinting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const list = parsed?.success ? parsed.data : null;
  const actions = useActions(list, () => setPrinting(true), () => setDeleting(true), () => setSubmitting(true));
  const columns = useMemo(() => column.columns([
    column.accessor((r) => r.materialCode ?? "", { id: "code", header: "Item code", size: 110 }),
    column.accessor((r) => r.materialName ?? "", { id: "material", header: "Material" }),
    column.accessor((r) => r.manufacturerName ?? "", { id: "manufacturer", header: "Manufacturer", cell: ({ row }) => <span className="break-words">{row.original.manufacturerName}
      {row.original.manufacturerAddress ? <span className="block text-xs text-muted-foreground">{row.original.manufacturerAddress}</span> : null}</span> }),
    column.accessor((r) => r.supplierName ?? "", { id: "supplier", header: "Supplier" }),
    column.accessor("quantityPerPack", { header: "Qty/Pack (kg)", size: 110 }),
    column.accessor("approvalDate", { header: "Approved", size: 130, cell: ({ row }) => monthLabel(row.original.approvalDate) }),
    column.accessor("validityDate", { header: "Valid until", size: 150, cell: ({ row }) => <span className="flex flex-wrap items-center gap-1">{monthLabel(row.original.validityDate)}
      {row.original.lapsed ? <Badge variant="destructive">Lapsed</Badge> : null}</span> }),
  ]), []);
  const crumbs = [{ label: "Approved vendor list", to: avlRoot }];
  if (query.isLoading) return <DetailPageSkeleton label="Loading approved vendor list" />;
  if (query.error || !list) return <article className="space-y-4"><PageHeader title="Approved vendor list" crumbs={crumbs} />
    <p role="alert" className="text-sm text-destructive">{query.error ? apiErrorMessage(query.error) : "The server returned a list the app could not read."}</p></article>;
  const title = `Revision ${list.revisionNumber}${list.correctionOfId ? " correction" : ""}`;
  return <article className="min-w-0 space-y-4">
    <PageHeader title={title} crumbs={[...crumbs, { label: title }]} actions={<TableMenu label={`Actions for ${title}`} items={actions} />} />
    <VendorListFacts list={list} />
    <ClientDataTable label="Materials" columns={columns} rows={list.lines} getRowId={(r) => r.id} fill={false} emptyTitle="No materials on this list" />
    {/* The "Checked by" step; Correct list edits it while it is in review. */}
    {list.status !== ListStatus.Draft ? <ReviewPanel record={{ modelType: avlModelType, modelId: list.id }} label="approved vendor list"
      keys={{ confirm: avlKeys.review, return: avlKeys.return, resubmit: avlKeys.edit }} onChanged={() => void query.refetch()} /> : null}
    {submitting && list.status === ListStatus.Draft ? <SubmitDraft list={list} onClose={() => setSubmitting(false)} /> : null}
    {printing ? <PrintFromServer id={list.id} onClose={() => setPrinting(false)} /> : null}
    {deleting ? <DeleteVendorListDialog list={list} onClose={() => setDeleting(false)} onDeleted={() => void navigate(avlRoot)} /> : null}
  </article>;
}

function SubmitDraft({ list, onClose }: { list: ListDetail; onClose: () => void }) {
  const [submit] = useSubmitVendorListDraftMutation();
  const permission = usePermissionAction(avlKeys.submit);
  return <ConfirmActionDialog require={avlKeys.submit} destructive={false} title="Submit draft for review?"
    description="The saved revision will go to the reviewer. New manufacturers and suppliers on the draft are created on submission."
    confirmLabel="Submit for review" busyLabel="Submitting…" onClose={onClose} onConfirm={async () => {
      const denied = permission.check();
      if (denied) return denied;
      const result = await submit({ ...avlAudit, id: list.id,
        domainEntitiesApprovedVendorListsSubmitApprovedVendorListRequest: { draftVersion: list.draftVersion ?? null } });
      if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Draft submitted for review");
      return null;
    }} />;
}
