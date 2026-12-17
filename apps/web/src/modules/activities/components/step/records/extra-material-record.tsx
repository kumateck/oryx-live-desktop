import { PackagePlus } from "lucide-react";
import { ApprovalAssignee } from "@/shared/approvals/approval-assignee";
import { RejectionNotice } from "@/shared/approvals/rejection-notice";
import { batchTaskPermissions } from "../../../lib/activity-access";
import { extraMaterialTone, recordedBoolean, recordPerson, recordQuantity } from "../../../lib/step-record-details";
import { extraMaterialStatus, extraMaterialStatusLabel } from "../../../lib/step-status";
import type { ExtraMaterialRecord as Extra } from "../../../schemas/step-records-schema";
import { ActionRecord, RecordFacts, RecordFigures, RecordTimeline } from "./record-layout";

export function ExtraMaterialRecord({ record }: { record: Extra }) {
  const status = record.status === null || record.status === undefined ? null : extraMaterialStatusLabel(record.status);
  return <ActionRecord icon={PackagePlus} title="Extra material request" code={record.material?.code} status={status} tone={extraMaterialTone(record.status)}
    statusDetail={record.status === extraMaterialStatus.pending && !record.approvalRejectedAt
      ? <ApprovalAssignee modelType="ProductionExtraPacking" modelId={record.id} /> : null}
    recorded={{ at: record.createdAt, by: recordPerson(record.createdBy) }} batchScoped>
    <RecordFigures figures={[["Material", record.material?.name], ["Quantity", recordQuantity(record.quantity, record.unit?.name)]]} />
    <RecordFacts facts={[["Approval complete", recordedBoolean(record.approved)]]} />
    {record.approvalRejectedAt ? <RejectionNotice modelType="ProductionExtraPacking" modelId={record.id} label="extra material request" require={batchTaskPermissions.extraMaterial} /> : null}
    <RecordTimeline events={[{ label: "Requested", at: record.createdAt, by: recordPerson(record.createdBy) },
      { label: "Issued", at: record.issuedAt, by: recordPerson(record.issuedBy) }]} />
  </ActionRecord>;
}
