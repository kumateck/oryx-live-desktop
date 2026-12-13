import { useState } from "react";
import { CircleCheck, Eye, Settings2, Undo2 } from "lucide-react";
import { Link, useParams } from "react-router";
import { rndApi } from "@/shared/api/generated/rnd";
import { DropdownButton } from "@/shared/actions";
import { useAccess } from "@/shared/auth/use-access";
import { useServerTable } from "@/shared/datatable";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { PrintButton } from "@/shared/print/print-button";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { PrintFacts, PrintHeader } from "@/shared/print/print-sheet";
import { usePageSearch } from "@/shared/search/page-search";
import { SignDialog } from "../components/action-form";
import { PrintMode } from "../components/print-mode";
import { Facts, History, Loaded, Panel, Status, type Tone } from "../components/record";
import { useOpenDialog } from "../components/steps";
import { PagedList, PrintRows, PrintSigned, RowList, Two, cols } from "../components/tables";
import { WordFilter } from "../components/word-filter";
import { DocumentEditor } from "../documents/editors";
import { DocumentKind, keys } from "../lib/access";
import { audit, type BomLine, type DraftRow, type ProductionDraft } from "../lib/api";
import { DraftStatus, draftKinds, draftStatuses, word, type ChoiceNumber } from "../lib/labels";
import { paths } from "../lib/paths";
import { textOrNull } from "../lib/values";
import { who } from "../tests/test-columns";
import { bomChanges, bomDefs, inBom } from "./bom";

const tone = (status: number | undefined): Tone => status === DraftStatus.released ? "default" : status === DraftStatus.rejected ? "destructive" : "secondary";
const columns = cols<DraftRow>([
  { id: "product", header: "Product", text: (row) => row.productName, cell: (row) => <Two main={row.productName} sub={row.productCode} /> }, { id: "kind", header: "Draft", size: 170, text: (row) => word(draftKinds, row.kind) }, { id: "transfer", header: "Transfer", size: 160, text: (row) => row.transferCode }, { id: "created", header: "Received", size: 130, text: (row) => formatDate(row.createdAt) },
  { id: "status", header: "Status", size: 190, text: (row) => word(draftStatuses, row.status), cell: (row) => <Status words={draftStatuses} value={row.status} tone={tone(row.status)} /> },
], (row) => ({ label: `${word(draftKinds, row.kind).toLowerCase()} for ${row.productName ?? "this product"}`, items: [{ id: "open", label: "Open", icon: Eye, to: paths.draft(row.id), require: keys.viewDrafts }] }));
export function DraftsPage() {
  const search = usePageSearch("production drafts"), [status, setStatus] = useState<ChoiceNumber<typeof draftStatuses>>(), table = useServerTable({ resetKey: `${search}|${status ?? ""}` });
  const query = rndApi.useGetApiV1RndProductionDraftsQuery({ ...audit, page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}), ...(status === undefined ? {} : { status }) });
  return <section className="page-fill"><PageHeader title="Drafts from R&D" crumbs={[]} actions={<WordFilter label="Status" all="Every status" words={draftStatuses} value={status} onChange={setStatus} />} />
    <PagedList label="Drafts from R&D" query={query} table={table} columns={columns} to={(row) => paths.draft(row.id)} emptyTitle="No drafts" emptyDescription="A finished technology transfer sends its bill of materials and procedure here." /></section>;
}

const lineId = (row: BomLine) => `${row.materialId ?? ""}-${row.order ?? 0}`;
function DraftPrint({ draft, onClose }: { draft: ProductionDraft; onClose: () => void }) {
  const released = draft.status === DraftStatus.released;
  return <PrintPreviewDialog title={`${word(draftKinds, draft.kind)} from ${draft.transferCode ?? ""}`} landscape note={released ? null : "This draft is not released. It is not for use."} onClose={onClose}>
    <PrintHeader title={word(draftKinds, draft.kind)} reference={draft.transferCode} aside={<p>{released ? "Released" : `${word(draftStatuses, draft.status)}: not for use`}</p>} /><PrintFacts facts={[{ label: "Product", value: [draft.productCode, draft.productName].filter(Boolean).join(" · ") }, { label: "Project", value: draft.projectTitle }]} />
    {draft.procedure ? <PrintMode value><DocumentEditor kind={DocumentKind.procedure} content={{ procedure: draft.procedure }} projectId="" /></PrintMode> : <><PrintRows title="Materials" rows={(draft.billOfMaterials ?? []).filter(inBom)} defs={bomDefs} empty="No materials." /><PrintRows title="Packaging, set on the product" rows={(draft.billOfMaterials ?? []).filter((line) => !inBom(line))} defs={bomDefs} empty="None." /></>}<PrintSigned signatures={draft.signatures} /></PrintPreviewDialog>;
}

function DraftView({ draft }: { draft: ProductionDraft }) {
  const access = useAccess(), { open, show, close } = useOpenDialog<"approve" | "release" | "reject" | "rejectRelease">();
  const [approve] = rndApi.usePostApiV1RndProductionDraftsByIdApproveMutation(), [release] = rndApi.usePostApiV1RndProductionDraftsByIdReleaseMutation(), [reject] = rndApi.usePostApiV1RndProductionDraftsByIdRejectMutation(), [rejectRelease] = rndApi.usePostApiV1RndProductionDraftsByIdRejectReleaseMutation();
  const id = draft.id ?? "", kind = word(draftKinds, draft.kind), name = `${kind} for ${draft.productName ?? "product"}`, production = draft.status === DraftStatus.production, quality = draft.status === DraftStatus.quality, isBom = draft.kind === 0;
  const materials = (draft.billOfMaterials ?? []).filter(inBom), packaging = (draft.billOfMaterials ?? []).filter((line) => !inBom(line));
  const changes = isBom && draft.currentBillOfMaterials?.length ? bomChanges(draft.billOfMaterials ?? [], draft.currentBillOfMaterials) : null;
  return <section className="page-fill">
    <PageHeader title={name} crumbs={[{ label: "Drafts from R&D", to: paths.drafts }, { label: kind }]} actions={<><PrintButton preview={(done) => <DraftPrint draft={draft} onClose={done} />} /><DropdownButton label="Draft actions" icon={Settings2} items={[
      production && { id: "approve", label: "Approve for Production", icon: CircleCheck, require: keys.approveDraft, onSelect: () => show("approve") }, production && { id: "reject", label: "Reject", icon: Undo2, destructive: true, require: keys.approveDraft, onSelect: () => show("reject") },
      quality && { id: "release", label: "Release", icon: CircleCheck, require: keys.releaseDraft, onSelect: () => show("release") }, quality && { id: "reject-release", label: "Reject", icon: Undo2, destructive: true, require: keys.releaseDraft, onSelect: () => show("rejectRelease") }]} /></>} />
    <div><Status words={draftStatuses} value={draft.status} tone={tone(draft.status)} /></div>
    <Facts facts={[["Product", [draft.productCode, draft.productName].filter(Boolean).join(" · ")], ["Project", draft.projectTitle], ["Transfer", access.allows(keys.viewTransfers) ? <Link key="transfer" className="underline underline-offset-2" to={paths.transfer(draft.rndTechnologyTransferId)}>{draft.transferCode}</Link> : draft.transferCode], ["Approved for Production by", who(draft.productionApprovedBy, draft.productionApprovedAt)], ["Released by", who(draft.qualityApprovedBy, draft.qualityApprovedAt)],
      ...(draft.rejectedAt ? [["Rejected by", who(draft.rejectedBy, draft.rejectedAt)] as const, ["Why it was rejected", draft.rejectReason] as const] : [])]} />
    {isBom ? <>{draft.status !== DraftStatus.released ? <Panel title="What changes for this product">{!changes ? <p className="text-sm">The product has no bill of materials yet. This will be its first.</p> : changes.length ? <ul className="list-disc space-y-1 pl-5 text-sm">{changes.map((line) => <li key={line}>{line}</li>)}</ul> : <p className="text-sm">Materials and quantities stay the same.</p>}</Panel> : null}
      <Panel title="Materials"><p className="text-sm text-muted-foreground">Quantities include any overage in the formula. The full batch is worked out from the product&apos;s batch size.</p><RowList label="Materials" rows={materials} columns={cols<BomLine>(bomDefs)} rowId={lineId} empty="No materials." /></Panel>
      {packaging.length ? <Panel title="Packaging"><p className="text-sm">Releasing this draft does not change the product&apos;s packaging. Set these on the product.</p><RowList label="Packaging" rows={packaging} columns={cols<BomLine>(bomDefs)} rowId={lineId} empty="" /></Panel> : null}</>
      : <DocumentEditor kind={DocumentKind.procedure} content={{ procedure: draft.procedure ?? { stages: [] } }} projectId="" />}
    <History signatures={draft.signatures} />
    {open === "approve" ? <SignDialog require={keys.approveDraft} title={`Approve the ${kind.toLowerCase()} for Production`} description="Your signature means Production can make the product this way. QA releases it next. Someone who signed the transfer cannot approve it." submitLabel="Sign approval" done="Sent to QA for release" onClose={close} run={(values) => approve({ ...audit, id, domainEntitiesRndDocumentsSignRndRequest: { comment: textOrNull(values.comment), password: values.password } })} /> : null}
    {open === "release" ? <SignDialog require={keys.releaseDraft} title={`Release the ${kind.toLowerCase()}`} description={isBom ? "Your signature makes this the product's bill of materials from now on." : "Your signature makes this the product's approved procedure from now on."} submitLabel="Sign release" done={`${kind} released`} onClose={close} run={(values) => release({ ...audit, id, domainEntitiesRndDocumentsSignRndRequest: { comment: textOrNull(values.comment), password: values.password } })} /> : null}
    {open === "reject" || open === "rejectRelease" ? <SignDialog require={open === "reject" ? keys.approveDraft : keys.releaseDraft} title={`Reject the ${kind.toLowerCase()}`} description="R&D sees the reason. A corrected version needs a new transfer." commentLabel="Reason" commentRequired submitLabel="Sign rejection" done="Draft rejected" onClose={close}
      run={(values) => { const body = { ...audit, id, domainEntitiesRndTechnologyTransfersRejectRndProductionDraftRequest: { reason: values.comment, password: values.password } }; return open === "reject" ? reject(body) : rejectRelease(body); }} /> : null}
  </section>;
}
export function DraftPage() {
  const { id = "" } = useParams();
  return <Loaded query={rndApi.useGetApiV1RndProductionDraftsByIdQuery({ ...audit, id })} title="Production draft" list={{ label: "Drafts from R&D", to: paths.drafts }}>{(draft) => <DraftView key={draft.id} draft={draft} />}</Loaded>;
}
