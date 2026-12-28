import type { PrivateGroups } from "../lib/private-details";

const listed = new Intl.ListFormat("en-GB", { type: "conjunction" });
/** Says why part of a record is missing, so it is not mistaken for unrecorded information. */
export function PrivateDetailsNote({ action, groups }: { action: "shown" | "changed"; groups: PrivateGroups }) {
  const missing = [...(groups.personal ? [] : ["birth, address, religion and family details"]), ...(groups.bank ? [] : ["bank details"]), ...(groups.identity ? [] : ["identity numbers"])];
  if (!missing.length) return null;
  const names = listed.format(missing);
  return (
    <p role="note" className="text-muted-foreground text-sm">
      {names.charAt(0).toUpperCase() + names.slice(1)} can only be {action} by people with permission.
      {action === "changed" ? " Saving keeps them as they are." : null}
    </p>
  );
}
