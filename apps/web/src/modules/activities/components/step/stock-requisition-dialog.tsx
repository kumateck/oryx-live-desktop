import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useGetApiV1ProductionScheduleMaterialStockByProductionScheduleProductIdQuery, useGetApiV1ProductionSchedulePackageMaterialStockByProductionScheduleProductIdQuery,
} from "@/modules/schedules/api/schedule-api";
import { freeStock, materialCovered, materialShortfall } from "@/modules/schedules/lib/batch-materials";
import { batchMaterialsSchema, type BatchMaterial } from "@/modules/schedules/schemas/batch-schema";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { useGeneratedCode } from "@/shared/codes/use-generated-code";
import { ListDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { stockQuantityText } from "@/shared/stock/stock-quantity";
import { toLargestUnit } from "@/shared/units/quantity";
import { usePostApiV1RequisitionMutation } from "../../api/activity-api";
import { batchTask, batchTaskPermissions } from "../../lib/activity-access";
import { requisitionProblem, shortMaterials, stockRequisitionRequest } from "../../lib/stock-requisition";
import { stockRequisitionFormSchema, type StockRequisitionFormValues } from "../../schemas/stock-requisition-schema";

const column = dataTableColumns<BatchMaterial>();
const quantity = (value: number, unit: string | null) => toLargestUnit(value, unit, "calculated")?.text ?? String(value);
const audit = { module: "Production", subModule: "Stock Requisition" } as const;

/** "stock" is the stock requisition step's voucher; "packaging" is packaging requested later, when it was short at that step. */
export type RequisitionKind = "stock" | "packaging";

/**
 * Asks the warehouse to issue what the batch needs, on one voucher. At the stock requisition step that is every raw
 * material, plus every packaging material when all of it is available; when packaging is short it is left off and
 * requested later from the board, before final packing.
 */
export function StockRequisitionDialog({ kind, batchId, stepId, batchLabel, onClose }: { kind: RequisitionKind; batchId: string; stepId: string; batchLabel: string; onClose: () => void }) {
  const arg = { ...audit, productionScheduleProductId: batchId };
  const raw = useGetApiV1ProductionScheduleMaterialStockByProductionScheduleProductIdQuery(arg, { skip: kind !== "stock" });
  const packaging = useGetApiV1ProductionSchedulePackageMaterialStockByProductionScheduleProductIdQuery(arg);
  const [create, mutation] = usePostApiV1RequisitionMutation();
  const permission = usePermissionAction(batchTask(batchTaskPermissions.step));
  const code = useGeneratedCode("Requisition");
  const [message, setMessage] = useState("");
  const [today] = useState(() => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), now.getDate()); });
  const form = useForm<StockRequisitionFormValues>({ resolver: zodResolver(stockRequisitionFormSchema), defaultValues: { code: "", expectedDelivery: today, comments: "" } });

  const suggest = code.suggest;
  useEffect(() => {
    if (!code.ready) return;
    void suggest().then((next) => { if (next && !form.getFieldState("code").isDirty) form.setValue("code", next, { shouldValidate: true }); });
  }, [code.ready, suggest, form]);

  const { materials, rawRows, packagingRows, packagingDeferred } = useMemo(() => {
    const read = (data: object | undefined) => { const parsed = batchMaterialsSchema.safeParse(data ?? null); return parsed.success ? parsed.data : []; };
    const rawRows = kind === "stock" ? read(raw.data) : [];
    const packagingStock = read(packaging.data);
    const packagingDeferred = kind === "stock" && !packagingStock.every(materialCovered);
    const packagingRows = packagingDeferred ? [] : packagingStock;
    return { materials: [...rawRows, ...packagingRows], rawRows, packagingRows, packagingDeferred };
  }, [kind, raw.data, packaging.data]);
  const loading = (kind === "stock" && raw.isLoading) || packaging.isLoading;
  const failure = (kind === "stock" ? raw.error : undefined) ?? packaging.error;
  const wording = kind === "packaging"
    ? { title: "Request packaging material", description: "One voucher asks the warehouse for every packaging material the batch needs. After this, more packaging is an extra material request.", sent: "Packaging requisition sent to the warehouse" }
    : packagingDeferred
      ? { title: "Request stock", description: "Packaging material is short, so this voucher asks only for the raw materials. Request the packaging on the production board once it is available, before final packing.", sent: "Raw material requisition sent to the warehouse" }
      : { title: "Request stock", description: "One voucher asks the warehouse for every material the batch needs.", sent: "Stock requisition sent to the warehouse" };
  const problems = useMemo(() => materials.flatMap((material) => { const problem = requisitionProblem(material); return problem ? [`${material.name}: ${problem}`] : []; }), [materials]);

  // Packaging goes on one voucher, so it is only sent when the warehouse can issue all of it.
  const short = useMemo(() => kind === "packaging" ? shortMaterials(materials) : [], [kind, materials]);
  const shortIds = useMemo(() => new Set(short.map((material) => material.id)), [short]);

  const fields = useMemo(() => [
    { type: InputTypes.TEXT, name: "code", label: "Requisition code", required: true },
    { type: InputTypes.DATE, name: "expectedDelivery", label: "Needed by", required: true, minDate: today },
    { type: InputTypes.TEXTAREA, name: "comments", label: "Remarks", rows: 2, className: "md:col-span-2" },
  ] as const satisfies readonly WizardField<StockRequisitionFormValues>[], [today]);
  const columns = useMemo(() => column.columns([
    column.accessor("name", { header: "Material", cell: ({ row }) => <div className="min-w-0"><div className="break-words font-medium">{row.original.name}</div>
      <div className="text-xs text-muted-foreground">{row.original.code || "No code"}</div></div> }),
    column.accessor((item) => quantity(item.needed, item.unit), { id: "needed", header: "To request", size: 140 }),
    column.accessor((item) => stockQuantityText(freeStock(item) + item.reserved, item), { id: "stock", header: "Available to issue", size: 170,
      cell: ({ row, getValue }) => shortIds.has(row.original.id)
        ? <div className="text-destructive"><div>{getValue()}</div><div className="text-xs">Short by {quantity(materialShortfall(row.original), row.original.unit)}</div></div>
        : getValue() }),
  ]), [shortIds]);

  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await create({ ...audit, domainEntitiesRequisitionsRequestCreateRequisitionRequest: stockRequisitionRequest(values, materials, batchId, stepId) });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(wording.sent);
    onClose();
  });
  const blocked = loading || Boolean(failure) || materials.length === 0 || problems.length > 0 || short.length > 0;
  const materialTable = (rows: BatchMaterial[], emptyTitle: string) => (
    <ListDataTable label="Materials to request" columns={columns} rows={rows} getRowId={(item) => item.id} loading={loading}
      error={failure ? apiErrorMessage(failure) : null} onRetry={() => { if (kind === "stock") void raw.refetch(); void packaging.refetch(); }} emptyTitle={emptyTitle} />
  );
  const packagingEmpty = packagingDeferred ? "Packaging is short and will be requested separately" : "This batch needs no packaging materials";

  return <Dialog open onOpenChange={(open) => { if (!open && !mutation.isLoading) onClose(); }}>
    <DialogContent className="sm:max-w-3xl">
      <DialogHeader><DialogTitle>{wording.title} for {batchLabel}</DialogTitle>
        <DialogDescription>{wording.description}</DialogDescription></DialogHeader>
      <form noValidate onSubmit={(event) => { event.stopPropagation(); void submit(event); }} className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
        <DialogBody className="space-y-4">
          <FormWizard form={form} fields={fields} className="md:grid-cols-2" />
          {kind === "stock" ? (
            <Tabs defaultValue="all">
              <TabsList aria-label="Material type">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="raw">Raw</TabsTrigger>
                <TabsTrigger value="packaging">Packaging</TabsTrigger>
              </TabsList>
              <TabsContent value="all">{materialTable(materials, "This batch needs no materials")}</TabsContent>
              <TabsContent value="raw">{materialTable(rawRows, "This batch needs no raw materials")}</TabsContent>
              <TabsContent value="packaging">{materialTable(packagingRows, packagingEmpty)}</TabsContent>
            </Tabs>
          ) : materialTable(materials, packagingEmpty)}
          {problems.length ? <div role="alert" className="space-y-1 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm">
            <p className="font-medium text-destructive">The voucher cannot be sent until these are fixed:</p>
            <ul className="space-y-0.5">{problems.map((problem) => <li key={problem} className="break-words">{problem}</li>)}</ul></div> : null}
          {short.length ? <div role="alert" className="space-y-1 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm">
            <p className="font-medium text-destructive">Not enough stock to send this requisition</p>
            <p>The warehouse cannot issue {short.length === 1 ? "1 packaging material" : `${short.length} packaging materials`} in full: {short.map((material) => material.name).join(", ")}.
              Packaging is requested on one voucher, so it can be sent once all of it is in stock.</p></div> : null}
          {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="outline" disabled={mutation.isLoading} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={blocked || mutation.isLoading}>{mutation.isLoading ? <><Spinner />Sending…</> : short.length ? "Waiting for stock" : "Send requisition"}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
