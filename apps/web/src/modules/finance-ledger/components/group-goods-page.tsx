import { useMemo, useState } from "react";
import { Link2, Unlink } from "lucide-react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { ReasonDialog, TableMenu } from "@/shared/actions";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePageSearch } from "@/shared/search/page-search";
import { useGroupGoodsQuery, useUndoGroupGoodsLinkMutation } from "../api/group-api";
import { groupGoodsSchema, type GroupGoods, type GroupGoodsLink } from "../lib/group-goods";
import { ledgerAudit, ledgerKeys, rateText, type LedgerCompany } from "../lib/ledger";
import { LinkGroupGoodsDialog } from "./group-goods-link-dialog";
import { LedgerFrame } from "./ledger-frame";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";
import { ViewButtons } from "./view-buttons";

const views = [{ view: "open", label: "To link", open: true, empty: "Everything bought from the group is linked" }, { view: "all", label: "All", open: false, empty: "Nothing bought from the group yet" }] as const;
const column = dataTableColumns<GroupGoods>();
const amount = (value: number, unit: string) => rightCell(`${rateText(value)} ${unit}`);
const linkName = (link: GroupGoodsLink) => [link.batchNumber ?? "No number", link.grnNumber].filter(Boolean).join(", ");

function LinkLine({ link, unit }: { link: GroupGoodsLink; unit: string }) {
  if (link.undoneAt) return <li className="text-muted-foreground">{twoLines(<s>{linkName(link)}</s>, `Undone by ${link.undoneBy ?? "someone"}: ${link.undoReason ?? ""}`)}</li>;
  return <li>{twoLines(`${linkName(link)} · ${rateText(link.quantity)} ${unit}`, [link.createdBy ? `Linked by ${link.createdBy}` : null, link.note].filter(Boolean).join(": "))}</li>;
}

function Goods({ company }: { company: LedgerCompany }) {
  const [params] = useSearchParams(); const view = views.find((item) => item.view === params.get("view")) ?? views[0]; const search = usePageSearch("goods from the group");
  const [linking, setLinking] = useState<GroupGoods | null>(null); const [undoing, setUndoing] = useState<GroupGoodsLink | null>(null); const [undo] = useUndoGroupGoodsLinkMutation();
  const table = useServerTable({ pageSize: 20, resetKey: `${view.view}:${search}` });
  const query = useGroupGoodsQuery({ ...ledgerAudit.groupGoods, companyId: company.id, page: table.page, pageSize: table.pageSize, open: view.open, ...(search ? { searchQuery: search } : {}) }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => column.columns([
    column.accessor("number", { header: "Bought batch", size: 170, cell: ({ row: { original: item } }) => twoLines(<span className="font-medium">{item.number}</span>, item.itemName) }),
    column.accessor("seller", { header: "Bought from", size: 150, cell: ({ row }) => twoLines(row.original.seller ?? "–") }),
    column.accessor("bought", { header: rightHead("Bought"), size: 100, cell: ({ row: { original: item } }) => amount(item.bought, item.unit) }),
    column.accessor("linked", { header: rightHead("Linked"), size: 100, cell: ({ row: { original: item } }) => amount(item.linked, item.unit) }),
    column.accessor("inQuarantine", { header: rightHead("In quarantine"), size: 110, cell: ({ row: { original: item } }) => amount(item.inQuarantine, item.unit) }),
    column.display({ id: "links", header: "Received as", size: 230, cell: ({ row: { original: item } }) => item.links.length ? <ul className="space-y-1">{item.links.map((link) => <LinkLine key={link.id} link={link} unit={item.unit} />)}</ul> : <span className="text-muted-foreground">Not linked yet</span> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: item } }) => {
      const live = item.links.filter((link) => !link.undoneAt); if (item.bought <= item.linked && !live.length) return null;
      return <TableMenu label={`Actions for ${item.number}`} items={[
        ...(item.bought > item.linked ? [{ id: "link", label: "Link a received batch", icon: Link2, require: ledgerKeys.linkGroupGoods, onSelect: () => setLinking(item) }] : []),
        ...live.map((link) => ({ id: link.id, label: `Undo the link of ${linkName(link)}`, icon: Unlink, destructive: true, require: ledgerKeys.undoGroupGoodsLink, onSelect: () => setUndoing(link) })),
      ]} />;
    } }),
  ]), []);
  return <><ViewButtons label="Show" views={views} current={view.view} />
    <PagedTable label="Goods from the group" query={query} schema={groupGoodsSchema} table={table} columns={columns} unread="The goods could not be read." empty={view.empty} />
    {linking ? <LinkGroupGoodsDialog company={company} goods={linking} onClose={() => setLinking(null)} /> : null}
    {undoing ? <ReasonDialog title="Undo this link?" description={`Batch ${linkName(undoing)} no longer stands for these goods. Entries it already made must be reversed first.`} label="Reason" confirmLabel="Undo link" busyLabel="Undoing…" maxLength={500} require={ledgerKeys.undoGroupGoodsLink} onClose={() => setUndoing(null)} onConfirm={async (reason) => {
      const result = await undo({ ...ledgerAudit.groupGoods, companyId: company.id, id: undoing.id, domainEntitiesFinanceLedgerUndoFinanceGroupGoodsLinkRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Link undone"); return null;
    }} /> : null}</>;
}

/** Batches bought from other companies of the group, and the batches the store received them as. */
export function GroupGoodsPage() {
  return <LedgerFrame title="Goods from the group" description="A group dealing brings the seller's batch into these books. Link the batch your store received to it, so quality control and production move the same goods." keepView>{(company) => <Goods key={company.id} company={company} />}</LedgerFrame>;
}
