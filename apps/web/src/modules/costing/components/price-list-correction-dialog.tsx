import { useNavigate } from "react-router";
import { ConfirmActionDialog } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useCorrectPriceListMutation } from "../api/price-list-api";
import { priceListAudit, priceListDetailPath, priceListKeys, type PriceListDetail } from "../lib/price-lists";

export function PriceListCorrectionDialog({ revision, onClose }: { revision: PriceListDetail; onClose: () => void }) {
  const permission = usePermissionAction(priceListKeys.correct);
  const [correct] = useCorrectPriceListMutation();
  const navigate = useNavigate();

  return <ConfirmActionDialog require={priceListKeys.correct}
    title={`Correct revision ${revision.revisionNumber}?`}
    description="Prepare changes to the header and pack prices under the same revision number. Approved prices stay in use until the correction passes review and approval."
    confirmLabel="Prepare correction" busyLabel="Preparing…" destructive={false} onClose={onClose}
    onConfirm={async () => {
      const denied = permission.check();
      if (denied) return denied;
      const result = await correct({ ...priceListAudit, id: revision.id, version: revision.version });
      if ("error" in result) return apiErrorMessage(result.error);
      if (typeof result.data !== "string") return "The correction could not be opened. Reload the revision.";
      void navigate(priceListDetailPath(result.data));
      return null;
    }} />;
}
