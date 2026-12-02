import { DateRevisionDialog, NumberCorrectionDialog } from "./correction-dialogs";
import { BmrHistoryDialog } from "./history-dialog";
import type { IssuedBmrAction } from "./issued-bmr-columns";

export function IssuedBmrActionDialog({ action, writeDepartment, onClose }: {
  action: IssuedBmrAction; writeDepartment: string | null; onClose: () => void;
}) {
  switch (action.kind) {
    case "number": return <NumberCorrectionDialog row={action.row} onClose={onClose} onDone={onClose} />;
    case "dates": return <DateRevisionDialog row={action.row} onClose={onClose} onDone={onClose} />;
    case "history":
    case "review": return <BmrHistoryDialog row={action.row} pendingOnly={action.kind === "review"}
      allowReview={!writeDepartment || action.row.departmentName === writeDepartment} onClose={onClose} />;
  }
}
