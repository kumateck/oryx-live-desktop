import { useMemo } from "react";
import { z } from "zod";
import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { MadeAndExpires, Packs } from "@/modules/finished-goods-notes/components/note-columns";
import { noteRowsSchema, useGetApiV1ProductionScheduleApprovedProductsByProductIdQuery, type TransferNote } from "@/modules/finished-goods-notes/notes";
import { productsApi } from "@/shared/api/generated/products";
import { warehouseApi } from "@/shared/api/generated/warehouse";
import { ClientDataTable, ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { Tabs, useTabParam, type TabItem } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate, formatMonthYear } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { RichTextView } from "@/shared/rich-text/rich-text-view";
import { usePageSearch } from "@/shared/search/page-search";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { toLargestUnit } from "@/shared/units/quantity";
import { approvedProductsPath, audit } from "../approved-products";

const { useGetApiV1ProductByProductIdQuery } = productsApi;
const { useGetApiV1WarehouseBincardinformationByProductIdProductQuery } = warehouseApi;
const text = z.string().nullish().transform((value) => value?.trim() || null);
const amount = z.number().nullish().transform((value) => typeof value === "number" && Number.isFinite(value) ? value : 0);
const show = (value: number, unit: string | null) => toLargestUnit(value, unit, "calculated")?.text ?? value.toLocaleString();
const productSchema = z.object({ name: text, code: text });

const batch = dataTableColumns<TransferNote>();
const pack = (id: "total" | "received" | "physical" | "reserved" | "available", header: string) => batch.accessor(id, { header, size: 150, cell: ({ row }) => <Packs value={row.original[id]} note={row.original} /> });
const batchColumns = batch.columns([
  batch.accessor((row) => row.batchNumber ?? "", { id: "batch", header: "Batch Number", size: 140, cell: ({ row }) => <span className="font-medium">{row.original.batchNumber ?? "–"}</span> }),
  batch.display({ id: "dates", header: "Mfg & Exp Date", size: 130, cell: ({ row }) => <MadeAndExpires note={row.original} /> }),
  batch.display({ id: "packing", header: "Packing Style", size: 150, cell: ({ row }) => <div><div>{row.original.packing ?? "–"}</div><div className="text-xs text-muted-foreground">{row.original.perShipper ? `${row.original.perShipper} per shipper` : "No shipper size"}</div></div> }),
  pack("total", "Transferred"), pack("received", "Received"), pack("physical", "Onsite"), pack("reserved", "Reserved"), pack("available", "Available"),
]);

const binRows = z.array(z.object({ id: z.string().nullish(), createdAt: z.string().nullish(), description: text, wayBill: text, arNumber: text, quantityReceived: amount, quantityIssued: amount, balanceQuantity: amount, uoM: z.object({ symbol: text }).nullish(),
  batch: z.object({ batchNumber: text, manufacturingDate: z.string().nullish(), expiryDate: z.string().nullish() }).nullish() })).nullish().transform((value) => (value ?? []).map((entry, index) => ({ ...entry, id: entry.id ?? `entry-${index}`, unit: entry.uoM?.symbol ?? null })));
type BinEntry = z.infer<typeof binRows>[number];
const bin = dataTableColumns<BinEntry>();
const binColumns = bin.columns([
  bin.accessor((row) => row.createdAt ?? "", { id: "date", header: "Date", size: 130, cell: ({ row }) => formatDate(row.original.createdAt) ?? "–" }),
  bin.accessor((row) => row.description ?? "", { id: "description", header: "Description", cell: ({ row }) => row.original.description ? <RichTextView html={row.original.description} className="text-sm" /> : "–" }),
  bin.display({ id: "batch", header: "Batch", size: 190, cell: ({ row }) => <div><div className="font-medium">{row.original.batch?.batchNumber ?? "–"}</div><div className="text-xs text-muted-foreground">Mfg {formatMonthYear(row.original.batch?.manufacturingDate) ?? "–"} · Exp {formatMonthYear(row.original.batch?.expiryDate) ?? "–"}</div></div> }),
  bin.display({ id: "reference", header: "Reference", size: 190, cell: ({ row }) => <div><div>Waybill {row.original.wayBill ?? "–"}</div><div className="text-xs text-muted-foreground">AR {row.original.arNumber ?? "–"}</div></div> }),
  bin.display({ id: "movement", header: "Received and issued", size: 210, cell: ({ row }) => <div><div>In {show(row.original.quantityReceived, row.original.unit)}</div><div className="text-xs text-muted-foreground">Out {show(row.original.quantityIssued, row.original.unit)}</div></div> }),
  bin.accessor("balanceQuantity", { header: "Balance", size: 140, cell: ({ row }) => <span className="font-medium">{show(row.original.balanceQuantity, row.original.unit)}</span> }),
]);

function BinCard({ productId }: { productId: string }) {
  const search = usePageSearch("the bin card");
  const table = useServerTable({ pageSize: 50, resetKey: search });
  const query = useGetApiV1WarehouseBincardinformationByProductIdProductQuery({ ...audit, productId, page: table.page, pageSize: table.pageSize, searchQuery: search });
  const parsed = useMemo(() => query.data ? binRows.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = parsed?.success ? parsed.data : [];
  const meta = pageMeta(query.data, table, rows.length);
  return <ServerDataTable label="Bin card" columns={binColumns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} fill={false}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned entries the app could not read." : null}
    emptyTitle="No bin card entries" emptyDescription="Receipts and issues of this product appear here." />;
}

type TabId = "batches" | "bin";
const tabs: TabItem<TabId>[] = [{ id: "batches", label: "Batch-wise" }, { id: "bin", label: "Bin card" }];

/** View Details of an approved product: its stock batch by batch, and its bin card. */
export function ApprovedProductPage() {
  const { id = "" } = useParams();
  const productQuery = useGetApiV1ProductByProductIdQuery({ ...audit, productId: id }, { skip: !id });
  const stockQuery = useGetApiV1ProductionScheduleApprovedProductsByProductIdQuery({ ...audit, productId: id }, { skip: !id });
  const product = useMemo(() => { const parsed = productSchema.safeParse(productQuery.data ?? null); return parsed.success ? parsed.data : null; }, [productQuery.data]);
  const stock = useMemo(() => { const parsed = noteRowsSchema.safeParse(stockQuery.data ?? []); return parsed.success ? parsed.data : []; }, [stockQuery.data]);
  const [active, select] = useTabParam(tabs, "batches");
  if (productQuery.isLoading) return <DetailPageSkeleton label="Loading product" groups={2} />;
  if (!product) return <div role="alert" className="mx-auto max-w-md space-y-3 py-12 text-center">
    <h1 className="text-lg font-semibold">Product unavailable</h1><p className="text-sm text-muted-foreground">{productQuery.error ? apiErrorMessage(productQuery.error) : "The server returned a product the app could not read."}</p>
    <div className="flex justify-center gap-2"><Button size="sm" variant="outline" onClick={() => void productQuery.refetch()}>Retry</Button><Button asChild size="sm"><Link to={approvedProductsPath}>Approved Products</Link></Button></div></div>;
  const name = product.name ?? "Product";
  return <article className="min-w-0 space-y-4">
    <PageHeader title={name} crumbs={[{ label: "Approved Products", to: approvedProductsPath }, { label: name }]} />
    <p className="text-sm text-muted-foreground">{product.code ?? "No code"}</p>
    <Tabs label="Product stock" tabs={tabs} active={active} onSelect={select}>
      {active === "batches" ? <ClientDataTable label="Batch-wise stock" columns={batchColumns} rows={stock} getRowId={(row) => row.id} fill={false} loading={stockQuery.isLoading} onRetry={() => void stockQuery.refetch()} error={stockQuery.error ? apiErrorMessage(stockQuery.error) : null}
        emptyTitle="No received batches" emptyDescription="Batches appear here once the store confirms their receipt." /> : <BinCard productId={id} />}
    </Tabs>
  </article>;
}
