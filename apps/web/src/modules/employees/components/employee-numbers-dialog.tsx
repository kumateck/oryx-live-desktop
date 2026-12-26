import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormSectionSkeleton, SkeletonRegion } from "@/shared/skeleton/skeleton";
import { employeeApi, employeeNumbersApi, type Employee } from "../api/employee-api";
import { employeeAudit, employeePermissions as p } from "../lib/access";
import { bankFields, identityFields } from "../lib/employee-fields";
import { employeeSchema } from "../schemas/employee-schema";

export type NumbersKind = "bank" | "identity";
interface Props { employee: Employee; onClose: () => void }
const bankSchema = z.object({ bankAccountNumber: employeeSchema.shape.bankAccountNumber });
const identitySchema = z.object({ ssnitNumber: employeeSchema.shape.ssnitNumber, ghanaCardNumber: employeeSchema.shape.ghanaCardNumber });
type BankValues = z.infer<typeof bankSchema>;
type IdentityValues = z.infer<typeof identitySchema>;
const nameOf = (employee: Employee) => `${employee.firstName ?? ""} ${employee.lastName ?? ""}`.trim() || "this employee";

function BankForm({ employee, onClose }: Props) {
  const [save, saving] = employeeNumbersApi.useSaveEmployeeBankDetailsMutation();
  const gate = usePermissionAction(p.editBank);
  const form = useForm<BankValues>({ resolver: zodResolver(bankSchema), defaultValues: { bankAccountNumber: employee.bankAccountNumber ?? "" } });
  const submit = useSave<BankValues>((values) => save({ id: employee.id ?? "", bankAccountNumber: values.bankAccountNumber || null }), "Bank details saved", onClose, gate.check);
  return <SettingsFormDialog title="Change bank details" description={`For ${nameOf(employee)}. Salaries are paid to the account on the compensation record, which is changed there.`} form={form} fields={bankFields}
    saving={saving.isLoading} submitDisabled={!gate.allowed} message={submit.message} submitLabel="Save bank details" onClose={onClose} onSubmit={submit.submit} />;
}
function IdentityForm({ employee, onClose }: Props) {
  const [save, saving] = employeeNumbersApi.useSaveEmployeeIdentityNumbersMutation();
  const gate = usePermissionAction(p.editIdentity);
  const form = useForm<IdentityValues>({ resolver: zodResolver(identitySchema), defaultValues: { ssnitNumber: employee.ssnitNumber ?? "", ghanaCardNumber: employee.ghanaCardNumber ?? "" } });
  const submit = useSave<IdentityValues>((values) => save({ id: employee.id ?? "", ssnitNumber: values.ssnitNumber || null, ghanaCardNumber: values.ghanaCardNumber || null }), "Identity numbers saved", onClose, gate.check);
  return <SettingsFormDialog title="Change identity numbers" description={`For ${nameOf(employee)}. Payroll filings use these numbers.`} form={form} fields={identityFields}
    saving={saving.isLoading} submitDisabled={!gate.allowed} message={submit.message} submitLabel="Save identity numbers" onClose={onClose} onSubmit={submit.submit} />;
}

/** Changes one group of private details. Lists never carry them, so the current record is read first. */
export function EmployeeNumbersDialog({ id, kind, onClose }: { id: string; kind: NumbersKind; onClose: () => void }) {
  const query = employeeApi.useGetApiV1EmployeeByIdQuery({ ...employeeAudit, id }, { refetchOnMountOrArgChange: true });
  if (query.currentData && !query.isFetching && !query.error) return kind === "bank" ? <BankForm employee={query.currentData} onClose={onClose} /> : <IdentityForm employee={query.currentData} onClose={onClose} />;
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent>
    <DialogHeader><DialogTitle>{kind === "bank" ? "Change bank details" : "Change identity numbers"}</DialogTitle><DialogDescription>Reading the current record.</DialogDescription></DialogHeader>
    <DialogBody>{query.error ? <p role="alert" className="text-destructive">{apiErrorMessage(query.error)}</p> : <SkeletonRegion label="Loading employee"><FormSectionSkeleton fields={2} /></SkeletonRegion>}</DialogBody>
    <DialogFooter><Button type="button" variant="outline" onClick={onClose}>Close</Button>{query.error ? <Button type="button" onClick={() => { void query.refetch(); }}>Retry</Button> : null}</DialogFooter>
  </DialogContent></Dialog>;
}
