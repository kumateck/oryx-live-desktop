import { toast } from "sonner";
import { ConfirmActionDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useDeletePriceListMutation } from "../api/price-list-api";
import { listStatus, priceListAudit, priceListKeys, type PriceListSummary } from "../lib/price-lists";

export function PriceListDeleteDialog({ revision, onClose, onDeleted }: {
  revision: PriceListSummary;
  onClose: () => void;
  onDeleted?: () => void;
}) {
  const permission = usePermissionAction(priceListKeys.delete);
  const [remove] = useDeletePriceListMutation();
  const description = revision.status === listStatus.approved
    ? "This removes the revision from use and keeps its audit history. If it is current, pricing uses the previous effective revision or falls back to legacy prices when none remains."
    : "This removes the revision and any open review or approval tasks from use and keeps its audit history.";

  return <ConfirmActionDialog require={priceListKeys.delete}
    title={`Delete revision ${revision.revisionNumber}?`} description={description}
    confirmLabel="Delete revision" busyLabel="Deleting…" onClose={onClose}
    onConfirm={async () => {
      const denied = permission.check();
      if (denied) return denied;
      const result = await remove({ ...priceListAudit, id: revision.id, version: revision.version });
      if ("error" in result) return apiErrorMessage(result.error);
      toast.success(`Revision ${revision.revisionNumber} deleted`);
      onDeleted?.();
      return null;
    }} />;
}
