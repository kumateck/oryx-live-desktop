import { expect, it } from "vitest";
import { movementText } from "./stock-movement";

it.each([
  ["FG receipt FGTN-1; sent 5230.0000; counted 5230.0000; saleable 4980.0000; damaged 200.0000; no label 50.0000. Damaged at the corner", "Received from production", "FGTN-1", "Damaged at the corner"],
  ["FG receipt FGTN-1; sent 5; counted 5; saleable 5. ", "Received from production", "FGTN-1", null],
  ["FG receipt FGTN-1 adjusted: saleable -180.5. Recounted. Short", "Receipt corrected", "FGTN-1", "Recounted. Short"],
  ["FG receipt FGTN-1 adjusted: quarantine +5. Moved", "Quarantined quantity corrected", "FGTN-1", "Moved"],
  ["Dispatch WB-1; loading LR-4", "Sent to customer", "WB-1", "Loading LR-4"],
  ["Dispatch WB-1; exit GATE-8", "Sent to customer", "WB-1", "Gate exit GATE-8"],
  ["Damaged while loading LR-4; sent back for repackaging RP-1", "Damaged while loading", "LR-4", "Sent back for repackaging RP-1"],
  ["Stock adjustment SA-12: Found", "Stock adjusted", "SA-12", "Found"],
  ["Recall RC-1: quarantined recovery. From the depot", "Returned by a recall", "RC-1", "From the depot"],
  ["Before received=5; adjustment=0.5; units/pack=1. Count=4.0000. Evidence: Sheet 3", "Stock count confirmed", null, "Sheet 3"],
])("says what happened in plain words: %s", (description, title, reference, note) => {
  expect(movementText(description, 1, 0)).toEqual({ title, reference, note });
});

it("keeps the full text of any other entry", () => {
  expect(movementText("Certificate 14", 0, 5)).toEqual({ title: "Stock removed", reference: null, note: "Certificate 14" });
});
