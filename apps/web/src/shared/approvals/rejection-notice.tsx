import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { PermissionRequirement } from "@/shared/auth/access";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { ReviewActionDialog } from "@/shared/reviews/review-action-dialog";
import type { ReviewCorrection } from "@/shared/reviews/review-panel";
import { RichTextView } from "@/shared/rich-text/rich-text-view";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { rejectionArgs, rejectionSchema, useRejectionQuery, useResubmitMutation } from "./rejection-api";

/** The server keeps 1,000 characters for a comment and adds its own words to this one. */
const noteLimit = 900;

/**
 * On a rejected document's page: who rejected it, when and why, and the way to correct it and submit it again.
 * Show it only while the record is marked rejected. `require` is the key of the people who prepare this document.
 */
export function RejectionNotice({ modelType, modelId, label, require, correction, hint, onChanged }: {
  modelType: string; modelId: string; label: string; require: PermissionRequirement;
  /** Opens a form that corrects the record, when this page has one. */
  correction?: ReviewCorrection | undefined;
  /** How to correct the record, when that is done somewhere else on the page. */
  hint?: string | undefined;
  /** Called after it is sent again, for pages whose data is not refreshed by cache tags. */
  onChanged?: (() => void) | undefined;
}) {
  const { allows } = useAccess();
  const query = useRejectionQuery(rejectionArgs(modelType, modelId));
  const rejection = useMemo(() => { const parsed = rejectionSchema.safeParse(query.data ?? null); return parsed.success ? parsed.data : null; }, [query.data]);
  const [resubmit] = useResubmitMutation();
  const [acting, setActing] = useState<"correct" | "resubmit" | null>(null);
  if (query.isLoading) return <Skeleton className="h-20 w-full" />;
  const maySend = rejection?.canResubmit === true && allows(require);
  const mayCorrect = correction !== undefined && allows(correction.require);
  const facts = [rejection?.by ? `By ${rejection.by}` : null, formatDateTime(rejection?.at)].filter(Boolean).join(" · ");
  return <section aria-label="Rejected" className="space-y-2 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm">
    <h2 className="font-semibold">This {label} was rejected</h2>
    {query.error ? <p role="alert">Why it was rejected could not be loaded: {apiErrorMessage(query.error)} <Button type="button" size="sm" variant="link" onClick={() => void query.refetch()}>Retry</Button></p> : <>
      {facts ? <p className="text-muted-foreground">{facts}</p> : null}
      {rejection?.reason ? <RichTextView html={rejection.reason} className="break-words" /> : <p>No reason was recorded.</p>}
    </>}
    {hint && maySend ? <p className="text-muted-foreground">{hint}</p> : null}
    {maySend || mayCorrect ? <div className="flex flex-wrap gap-2">
      {mayCorrect && correction ? <Button type="button" size="sm" variant="outline" onClick={() => setActing("correct")}>{correction.label}</Button> : null}
      {maySend ? <Button type="button" size="sm" onClick={() => setActing("resubmit")}>Submit again</Button> : null}
    </div> : null}
    {acting === "correct" && correction ? correction.dialog(() => setActing(null)) : null}
    {acting === "resubmit" ? <ReviewActionDialog title={`Submit this ${label} again`} commentRequired={false} maxLength={noteLimit} require={require} onClose={() => setActing(null)}
      description={`The ${label} goes through its approval again from the first approver. Correct it first if something was wrong; you can also say what you changed.`}
      actLabel="Submit again" busyLabel="Submitting…" onAct={async (comments) => {
        const result = await resubmit({ ...rejectionArgs(modelType, modelId), domainEntitiesApprovalsResubmitForApprovalRequest: { comments } });
        if ("error" in result) return apiErrorMessage(result.error);
        toast.success("Submitted for approval again");
        onChanged?.();
        return null;
      }} /> : null}
  </section>;
}
