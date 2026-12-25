import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { SelectLoader, SelectOption } from "@/shared/forms/form-wizard-types";
import { SearchableSelect } from "@/shared/forms/searchable-select";
import { useGroupPeopleQuery, useLazyGroupPeopleQuery, useSetGroupPeopleMutation } from "../api/group-api";
import { useRead } from "../hooks/use-read";
import type { FinanceGroup } from "../lib/groups";
import { ledgerAudit, ledgerKeys, personSchema } from "../lib/ledger";
import { ProblemNote } from "./ledger-frame";

/** Most people the server lists at once. Saving a longer list from here would drop the ones it left out. */
const mostListed = 200;

/** Who sees the combined figures. It gives no access to any company. */
export function GroupPeopleDialog({ group, onClose }: { group: FinanceGroup; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.assignGroupPeople); const me = useCurrentUser(); const base = useMemo(() => ({ ...ledgerAudit.groups, groupId: group.id }), [group.id]);
  const query = useGroupPeopleQuery(base, { refetchOnMountOrArgChange: true }); const [load] = useLazyGroupPeopleQuery(); const [save, saving] = useSetGroupPeopleMutation();
  const [edited, setEdited] = useState<readonly SelectOption[] | null>(null); const [message, setMessage] = useState("");
  const { data, problem: unread } = useRead(query, personSchema.array(), "The people could not be read.");
  const members = useMemo(() => (data ?? []).filter((person) => person.isMember).map((person) => ({ value: person.userId, label: person.name })), [data]);
  const value = edited ?? members; const ready = data !== null && !query.isFetching && members.length < mostListed;
  const people = useMemo<SelectLoader>(() => async (search) => {
    const words = search.trim().toLowerCase(); const found = personSchema.array().parse(await load({ ...base, ...(search ? { searchQuery: search } : {}) }).unwrap());
    return { options: found.filter((person) => person.name.toLowerCase().includes(words)).map((person) => ({ value: person.userId, label: person.name })), hasNext: false, hasPrevious: false };
  }, [base, load]);
  const submit = async () => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await save({ ...base, domainEntitiesFinanceLedgerSetFinanceMembersRequest: { userIds: value.map((person) => person.value) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Access saved"); onClose();
  };
  const problem = unread ?? (members.length >= mostListed ? "This group has too many people to change here." : null);
  return <Dialog open onOpenChange={(open) => { if (!open && !saving.isLoading) onClose(); }}><DialogContent className="sm:max-w-xl">
    <DialogHeader><DialogTitle>People with access</DialogTitle><DialogDescription>These people see the combined figures of {group.name}. It opens no company: whoever may not open a company sees it only as part of a sum.</DialogDescription></DialogHeader>
    <DialogBody className="space-y-3">
      <SearchableSelect multiple label="People with access" placeholder={query.isLoading ? "Loading…" : "Choose people"} searchPlaceholder="Search by name" disabled={!ready} clearable={false} value={value} onChange={setEdited} loadOptions={people} />
      {me && ready && !value.some((person) => person.value === me.id) ? <p className="text-sm text-destructive">You cannot remove your own access. Another person who assigns access must do it.</p> : null}
      {problem ? <ProblemNote message={problem} onRetry={() => void query.refetch()} /> : null}{message ? <ProblemNote message={message} /> : null}
    </DialogBody>
    <DialogFooter><Button type="button" variant="outline" disabled={saving.isLoading} onClick={onClose}>Cancel</Button><Button type="button" disabled={!ready || !edited || saving.isLoading || !permission.allowed} onClick={() => void submit()}>{saving.isLoading ? <><Spinner />Saving…</> : "Save access"}</Button></DialogFooter>
  </DialogContent></Dialog>;
}
