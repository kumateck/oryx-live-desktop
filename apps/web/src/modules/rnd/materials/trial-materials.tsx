import { useState } from "react";
import { Check, ClipboardCheck, PackagePlus, Pencil, Scale, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { rndApi } from "@/shared/api/generated/rnd";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { formatDateTime } from "@/shared/format/dates";
import { SignDialog } from "../components/action-form";
import { Panel, Status } from "../components/record";
import { ReasonStep } from "../components/steps";
import { RowList, Two, cols } from "../components/tables";
import { keys } from "../lib/access";
import { audit, type Lot, type Trial, type Weighing } from "../lib/api";
import { LotStatus, lotStatuses, requisitionState, word } from "../lib/labels";
import { amount } from "../lib/values";
import { ReconcileDialog, WeighDialog, isCounted, lotName } from "./material-dialogs";
import { RequestMaterialDialog } from "./request-dialog";

interface Requisition { id: string; code: string; lots: readonly Lot[] }
type Open = { step: "cancel"; requisition: Requisition } | { step: "weigh" | "reconcile"; lot: Lot } | { step: "correct" | "check"; lot: Lot; weighing: Weighing } | { step: "request" };
interface WeighingLine { id: string; lot: Lot; weighing: Weighing }

/** The lots the store gives for one requisition, together. */
export const requisitionsOf = (lots: readonly Lot[] | null | undefined): Requisition[] => [...new Set((lots ?? []).map((lot) => lot.requisitionId ?? ""))].map((id) => {
  const own = (lots ?? []).filter((lot) => (lot.requisitionId ?? "") === id);
  return { id, code: own[0]?.requisitionCode ?? "No number", lots: own };
});
const requisitionColumns = (show: (open: Open) => void, canChange: boolean) => cols<Requisition>([
  { id: "code", header: "Requisition", size: 150, text: (row) => row.code }, { id: "kind", header: "Material", size: 110, text: (row) => row.lots[0] && isCounted(row.lots[0]) ? "Packaging" : "Raw material" },
  { id: "what", header: "Asked for", text: (row) => [...new Set(row.lots.map((lot) => lot.materialName))].join(", ") },
  { id: "asked", header: "Asked by", size: 190, text: (row) => [row.lots[0]?.requestedBy?.name, formatDateTime(row.lots[0]?.requestedAt)].filter(Boolean).join(", ") },
  { id: "state", header: "Where it is", size: 190, text: (row) => requisitionState(row.lots), cell: (row) => <span className="block">{requisitionState(row.lots)}{row.lots[0]?.refusalReason ? <span className="block text-xs text-muted-foreground">{row.lots[0].refusalReason}</span> : null}</span> },
], canChange ? (requisition) => ({ label: `requisition ${requisition.code}`, items: requisition.lots.some((lot) => lot.status === LotStatus.requested) ? [{ id: "cancel", label: "Cancel requisition", icon: X, destructive: true, require: keys.requestMaterial, onSelect: () => show({ step: "cancel", requisition }) }] : [] }) : undefined);

const restText = (row: Lot) => row.status === LotStatus.reconciled ? `${amount(row.returnedQuantity, row.unit) ?? "0"} returned, ${amount(row.destroyedQuantity, row.unit) ?? "0"} destroyed` : null;
const lotColumns = (show: (open: Open) => void, canChange: boolean) => cols<Lot>([
  { id: "material", header: "Material", size: 190, text: (row) => row.materialName, cell: (row) => <Two main={row.materialName} sub={`Lot ${row.lotNumber ?? "?"}, ${row.warehouseName ?? "store not recorded"}`} /> }, { id: "requisition", header: "Requisition", size: 120, text: (row) => row.requisitionCode }, { id: "quantity", header: "Quantity", size: 90, text: (row) => amount(row.quantity, row.unit) },
  { id: "weighed", header: "Used", size: 90, text: (row) => amount(row.weighed, row.unit) }, { id: "rest", header: "Accounted for", size: 150, text: restText, cell: (row) => row.status === LotStatus.reconciled ? <Two main={restText(row)} sub={row.variance ? `${amount(row.variance, row.unit) ?? ""} missing` : "Nothing missing"} /> : <span>–</span> },
  { id: "note", header: "Note", text: (row) => row.refusalReason ?? row.reconciliationNote },
  { id: "status", header: "Status", size: 140, text: (row) => word(lotStatuses, row.status), cell: (row) => <Status words={lotStatuses} value={row.status} tone={row.status === LotStatus.refused ? "destructive" : "secondary"} /> },
], canChange ? (lot) => ({ label: lotName(lot), items: [
  lot.status === LotStatus.issued && { id: "weigh", label: isCounted(lot) ? "Count" : "Weigh", icon: Scale, require: keys.weigh, onSelect: () => show({ step: "weigh", lot }) }, lot.status === LotStatus.issued && { id: "reconcile", label: "Account for the rest", icon: ClipboardCheck, require: keys.reconcile, onSelect: () => show({ step: "reconcile", lot }) }] }) : undefined);

const weighingColumns = (show: (open: Open) => void, canChange: boolean) => cols<WeighingLine>([
  { id: "lot", header: "Material", text: ({ lot }) => lot.materialName, cell: ({ lot }) => <Two main={lot.materialName} sub={`Lot ${lot.lotNumber ?? "?"}`} /> }, { id: "gross", header: "Gross", size: 90, text: ({ weighing, lot }) => amount(weighing.gross, lot.unit) }, { id: "tare", header: "Tare", size: 90, text: ({ weighing, lot }) => amount(weighing.tare, lot.unit) },
  { id: "net", header: "Net", size: 90, text: ({ weighing, lot }) => amount(weighing.net, lot.unit) }, { id: "balance", header: "Balance", size: 90, text: ({ weighing }) => weighing.balance }, { id: "by", header: "Weighed by", text: ({ weighing }) => [weighing.weighedByName, formatDateTime(weighing.weighedAt)].filter(Boolean).join(", ") },
  { id: "check", header: "Checked by", text: ({ weighing }) => weighing.isCorrected ? "Corrected" : [weighing.checkedByName, formatDateTime(weighing.checkedAt)].filter(Boolean).join(", ") || "Not checked" }, { id: "why", header: "Correction", text: ({ weighing }) => weighing.correctionReason },
], canChange ? ({ lot, weighing }) => ({ label: `the ${isCounted(lot) ? "count" : "weight"} of ${lotName(lot)}`, items: lot.status === LotStatus.issued && !weighing.isCorrected ? [
  !weighing.checkedAt && { id: "check", label: "Check and sign", icon: Check, require: keys.checkWeighing, onSelect: () => show({ step: "check", lot, weighing }) }, { id: "correct", label: "Correct", icon: Pencil, require: keys.weigh, onSelect: () => show({ step: "correct", lot, weighing }) }] : [] }) : undefined);

/** The lots a trial uses: asked for, issued, weighed, checked and accounted for. */
export function TrialMaterials({ trial, canRequest }: { trial: Trial; canRequest: boolean }) {
  const [open, setOpen] = useState<Open | null>(null);
  const [cancel] = rndApi.usePostApiV1RndTrialsByTrialIdRequisitionsAndRequisitionIdCancelMutation(), [check] = rndApi.usePostApiV1RndMaterialLotsByLotIdWeighingsAndWeighingIdCheckMutation();
  const close = () => setOpen(null), changeable = !trial.recordReviewedAt;
  const weighings = (trial.materials ?? []).flatMap((lot) => (lot.weighings ?? []).map((weighing): WeighingLine => ({ id: weighing.id ?? "", lot, weighing })));
  return <div className="min-w-0 space-y-5">
    <Panel title="Requisitions" aside={canRequest ? <PermissionGuard require={keys.requestMaterial}><Button type="button" size="sm" onClick={() => setOpen({ step: "request" })}><PackagePlus />Ask for material</Button></PermissionGuard> : null}>
      <RowList label="Requisitions" rows={requisitionsOf(trial.materials)} columns={requisitionColumns(setOpen, changeable)} rowId={(row) => row.id} empty={trial.startedAt ? "No material has been asked for." : "Material can be asked for once the trial has started."} /></Panel>
    <Panel title="Lots">
      <RowList label="Lots" rows={trial.materials} columns={lotColumns(setOpen, changeable)} rowId={(row) => row.id ?? ""} empty="The batches set aside for the trial appear here." /></Panel>
    <Panel title="Weights and counts"><RowList label="Weights and counts" rows={weighings} columns={weighingColumns(setOpen, changeable)} rowId={(row) => row.id} empty="Nothing has been weighed or counted." /></Panel>
    {open?.step === "request" ? <RequestMaterialDialog trial={trial} onClose={close} /> : null}{open?.step === "weigh" ? <WeighDialog lot={open.lot} onClose={close} /> : null}{open?.step === "correct" ? <WeighDialog lot={open.lot} correcting={open.weighing} onClose={close} /> : null}{open?.step === "reconcile" ? <ReconcileDialog lot={open.lot} onClose={close} /> : null}
    {open?.step === "cancel" ? <ReasonStep require={keys.requestMaterial} title={`Cancel requisition ${open.requisition.code}?`} description="The store will no longer see it, and the stock set aside is free again." confirmLabel="Cancel requisition" done="Requisition cancelled" onClose={close} run={(reason) => cancel({ ...audit, trialId: trial.id ?? "", requisitionId: open.requisition.id, domainEntitiesRndTrialBatchesRndTrialReasonRequest: { reason } })} /> : null}
    {open?.step === "check" ? <SignDialog require={keys.checkWeighing} title={`Check ${amount(open.weighing.net, open.lot.unit) ?? ""} of ${lotName(open.lot)}`} description={isCounted(open.lot) ? "Your signature means you saw this count and it is right. The person who counted cannot check it." : `Gross ${amount(open.weighing.gross, open.lot.unit) ?? ""}, tare ${amount(open.weighing.tare, open.lot.unit) ?? ""}, balance ${open.weighing.balance ?? ""}. Your signature means you saw this weight and it is right. The person who weighed it cannot check it.`} submitLabel="Sign check" done={isCounted(open.lot) ? "Count checked" : "Weight checked"} onClose={close}
      run={(values) => check({ ...audit, lotId: open.lot.id ?? "", weighingId: open.weighing.id ?? "", domainEntitiesRndDocumentsSignRndRequest: { comment: values.comment.trim() || null, password: values.password } })} /> : null}
  </div>;
}
