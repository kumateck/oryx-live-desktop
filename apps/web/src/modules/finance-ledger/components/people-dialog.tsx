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
import { useLazyLedgerPeopleQuery, useLedgerPeopleQuery, useSetLedgerPeopleMutation } from "../api/ledger-api";
import { ledgerAudit, ledgerKeys, personSchema, type LedgerCompany } from "../lib/ledger";
import { ProblemNote } from "./ledger-frame";

/** Most people the server lists at once. Saving a longer list from here would drop the ones it left out. */
const mostListed = 200;

/** Who may open this company's books. What each person may do there comes from their own permissions. */
export function PeopleDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.assignPeople);
  const me = useCurrentUser();
  const query = useLedgerPeopleQuery({ ...ledgerAudit.companies, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const [load] = useLazyLedgerPeopleQuery();
  const [save, saving] = useSetLedgerPeopleMutation();
  const [edited, setEdited] = useState<readonly SelectOption[] | null>(null);
  const [message, setMessage] = useState("");
  const parsed = useMemo(() => query.currentData ? personSchema.array().safeParse(query.currentData) : null, [query.currentData]);
  const members = useMemo(() => (parsed?.success ? parsed.data : []).filter((person) => person.isMember).map((person) => ({ value: person.userId, label: person.name })), [parsed]);
  const value = edited ?? members;
  const people = useMemo<SelectLoader>(() => async (search) => {
    const found = personSchema.array().parse(await load({ ...ledgerAudit.companies, companyId: company.id, ...(search ? { searchQuery: search } : {}) }).unwrap());
    const words = search.trim().toLowerCase();
    return { options: found.filter((person) => person.name.toLowerCase().includes(words)).map((person) => ({ value: person.userId, label: person.name })), hasNext: false, hasPrevious: false };
  }, [company.id, load]);
  const ready = parsed?.success === true && !query.isFetching && members.length < mostListed;
  const submit = async () => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await save({ ...ledgerAudit.companies, companyId: company.id, domainEntitiesFinanceLedgerSetFinanceMembersRequest: { userIds: value.map((person) => person.value) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Access saved"); onClose();
  };
  const problem = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The people could not be read." : members.length >= mostListed ? "This company has too many people to change here." : null;
  return <Dialog open onOpenChange={(open) => { if (!open && !saving.isLoading) onClose(); }}>
    <DialogContent className="sm:max-w-xl">
      <DialogHeader><DialogTitle>People with access</DialogTitle><DialogDescription>Only these people can open the books of {company.legalName}. What they may do there comes from their role.</DialogDescription></DialogHeader>
      <DialogBody className="space-y-3">
        <SearchableSelect multiple label="People with access" placeholder={query.isLoading ? "Loading…" : "Choose people"} searchPlaceholder="Search by name" disabled={!ready} clearable={false} value={value} onChange={setEdited} loadOptions={people} />
        {me && ready && !value.some((person) => person.value === me.id) ? <p className="text-sm text-destructive">You cannot remove your own access. Another person who assigns access must do it.</p> : null}
        {problem ? <ProblemNote message={problem} onRetry={() => void query.refetch()} /> : null}
        {message ? <ProblemNote message={message} /> : null}
      </DialogBody>
      <DialogFooter><Button type="button" variant="outline" disabled={saving.isLoading} onClick={onClose}>Cancel</Button>
        <Button type="button" disabled={!ready || !edited || saving.isLoading || !permission.allowed} onClick={() => void submit()}>{saving.isLoading ? <><Spinner />Saving…</> : "Save access"}</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}
