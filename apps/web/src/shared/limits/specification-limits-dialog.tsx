import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { analyticalApi } from "@/shared/api/generated/analytical";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { LimitBox } from "./limit-box";
import { checkable, type LimitDraft } from "./limit-draft";
import { limitChanges, ownLimits, printedLimits, specificationLimitsSchema, startOwnLimits, type LimitedTest, type OwnLimits } from "./specification-limits";

const audit = { module: "Quality Control", subModule: "Acceptance limits" } as const;

/** One test: the limit in force and where it comes from, and its own limit while the user may change it. */
function TestLimits({ test, own, canEdit, onChange }: { test: LimitedTest; own: readonly LimitDraft[]; canEdit: boolean; onChange: (limits: LimitDraft[]) => void }) {
  const template = printedLimits(test.templateLimits);
  const mine = own.length > 0;
  return <li className="space-y-3 p-3">
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-sm font-medium"><span className="break-words">{test.name}</span>
          {mine ? <Badge>Own limit</Badge> : template ? <Badge variant="secondary">From template</Badge> : test.microbialLimits.length ? <Badge variant="secondary">Microbial limit</Badge>
          : <Badge variant="outline" className="text-muted-foreground">No limit set</Badge>}</p>
        {!mine && template ? <p className="break-words text-sm">{template}</p> : null}
        {mine && !canEdit ? <p className="break-words text-sm">{printedLimits(test.limits)}</p> : null}
        {mine ? <p className="break-words text-xs text-muted-foreground">Template: {template || "no limit"}</p> : null}
        {test.microbialLimits.length ? <p className="break-words text-xs text-muted-foreground">Set under Microbial limits: {test.microbialLimits.join("; ")}</p> : null}
        {test.savedAt ? <p className="break-words text-xs text-muted-foreground">Last changed {formatDateTime(test.savedAt) ?? ""}{test.savedBy ? ` by ${test.savedBy}` : ""}{test.reason ? `: ${test.reason}` : ""}</p> : null}
      </div>
      {!canEdit ? null : mine ? <Button type="button" size="sm" variant="outline" aria-label={`${template ? "Use the template's limit" : "Remove the limit"} for ${test.name}`} onClick={() => onChange([])}>{template ? "Use the template's limit" : "Remove the limit"}</Button>
        : test.questions.some(checkable) ? <Button type="button" size="sm" variant="outline" aria-label={`${template ? "Change" : "Set limit"} for ${test.name}`} onClick={() => onChange(startOwnLimits(test))}>{template ? "Change" : "Set limit"}</Button> : null}
    </div>
    {mine && canEdit ? <LimitBox section={{ questions: test.questions, limits: own }} mode="edit" note="Used for this specification instead of the template's, and printed on its certificates." onChange={onChange} /> : null}
  </li>;
}

/**
 * The acceptance limits of one specification, test by test. A test uses the template's limits until the specification sets its own.
 * Saving needs a reason, applies to every item sharing the specification number, and sends the specification for approval again.
 */
export function SpecificationLimitsDialog({ subject, specificationId, keys, onClose, onSaved }: {
  subject: "material" | "product"; specificationId: string; keys: { view: string; edit: string }; onClose: () => void; onSaved: () => void;
}) {
  const { has } = useAccess();
  const permission = usePermissionAction(keys.edit);
  const request = { ...audit, id: specificationId };
  const material = analyticalApi.useGetMaterialSpecificationAcceptanceLimitsQuery(request, { skip: subject !== "material" || !has(keys.view), refetchOnMountOrArgChange: true });
  const product = analyticalApi.useGetProductSpecificationAcceptanceLimitsQuery(request, { skip: subject !== "product" || !has(keys.view), refetchOnMountOrArgChange: true });
  const query = subject === "material" ? material : product;
  const [saveMaterial] = analyticalApi.useSaveMaterialSpecificationAcceptanceLimitsMutation();
  const [saveProduct] = analyticalApi.useSaveProductSpecificationAcceptanceLimitsMutation();
  const parsed = useMemo(() => query.currentData ? specificationLimitsSchema.safeParse(query.currentData) : null, [query.currentData]);
  const tests = parsed?.success ? parsed.data.tests : null;
  const saved = useMemo(() => tests ? ownLimits(tests) : {}, [tests]);
  const [edited, setEdited] = useState<OwnLimits>({});
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const own = { ...saved, ...edited };
  const changes = limitChanges(tests ?? [], own);
  const changed = "problem" in changes || changes.sections.length > 0;
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The acceptance limits could not be read." : null;
  const save = async () => {
    if ("problem" in changes) { setMessage(changes.problem); return; }
    if (reason.trim().length < 10) { setMessage("State the reason for changing the limits in at least 10 characters."); return; }
    const denied = permission.check();
    if (denied) { setMessage(denied); return; }
    setSaving(true); setMessage("");
    const body = { ...request, domainEntitiesFormsSaveSpecificationLimitsRequest: { reason: reason.trim(), sections: changes.sections } };
    const result = subject === "material" ? await saveMaterial(body) : await saveProduct(body);
    setSaving(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Acceptance limits saved. Approve the specification again before issuing certificates.");
    onSaved(); onClose();
  };
  return <Dialog open onOpenChange={(open) => { if (open || saving) return; if (changed) setMessage("Save your changes, or choose Cancel to discard them."); else onClose(); }}>
    <DialogContent className="sm:max-w-4xl">
      <DialogHeader><DialogTitle>Acceptance limits</DialogTitle>
        <DialogDescription>When each test complies. A test uses the template's limit until this specification sets its own.</DialogDescription></DialogHeader>
      <DialogBody className="space-y-3">
        {error ? <div role="alert" className="space-y-2 text-sm"><p className="text-destructive">{error}</p><Button size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button></div>
          : !tests ? <div aria-label="Loading limits" className="space-y-2"><Skeleton className="h-14 w-full" /><Skeleton className="h-14 w-full" /><Skeleton className="h-14 w-full" /></div>
          : tests.length === 0 ? <p className="rounded-lg border bg-card p-4 text-sm text-muted-foreground">The template has no tests.</p>
          : <ul className="divide-y rounded-lg border bg-card">{tests.map((test) => <TestLimits key={test.formSectionId} test={test} own={own[test.formSectionId] ?? []} canEdit={permission.allowed && !saving}
              onChange={(limits) => { setMessage(""); setEdited((current) => ({ ...current, [test.formSectionId]: limits })); }} />)}</ul>}
      </DialogBody>
      {changed ? <div className="space-y-1"><Label htmlFor="acceptance-limits-reason">Reason for the change</Label>
        <Textarea id="acceptance-limits-reason" rows={2} maxLength={1000} disabled={saving} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="e.g. Tighter assay limit from the registered dossier" />
        <p className="text-xs text-muted-foreground">Saving sends this specification for approval again. Other specifications that use the template are not affected.</p></div> : null}
      {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      <DialogFooter>
        <Button type="button" variant="outline" disabled={saving} onClick={onClose}>{changed ? "Cancel" : "Close"}</Button>
        {changed ? <Button type="button" disabled={saving} onClick={() => void save()}>{saving ? <><Spinner />Saving…</> : "Save limits"}</Button> : null}
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}
