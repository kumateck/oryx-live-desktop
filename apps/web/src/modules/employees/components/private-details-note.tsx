/** Says why part of a record is missing, so it is not mistaken for unrecorded information. */
export function PrivateDetailsNote({ action }: { action: "shown" | "changed" }) {
  return (
    <p role="note" className="text-muted-foreground text-sm">
      Bank, identity, birth, address, religion and family details can only be {action} by people with permission to view them.
      {action === "changed" ? " Saving keeps them as they are." : null}
    </p>
  );
}
