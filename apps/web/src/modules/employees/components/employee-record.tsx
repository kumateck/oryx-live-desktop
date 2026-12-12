import type { Employee } from "../api/employee-api";
import { AttachmentList } from "@/shared/attachments/attachment-list";
import { EmployeePersonalDetails } from "./employee-personal-details";
import { EmployeeEmploymentDetails } from "./employee-employment-details";
import { EmployeeFamilyDetails } from "./employee-family-details";
import { EmployeeHistoryDetails } from "./employee-history-details";
import { PrivateDetailsNote } from "./private-details-note";
import { useAccess } from "@/shared/auth/use-access";
import { employeePermissions } from "../lib/access";
import { sentPrivateDetails } from "../lib/private-details";
export function EmployeeRecord({ employee }: { employee: Employee }) {
  // People see their own private details without the permission; the server decides that and sends them.
  const showPrivate = useAccess().has(employeePermissions.privateDetails) || sentPrivateDetails(employee);
  return (
    <div className="space-y-5">
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <EmployeePersonalDetails employee={employee} showPrivate={showPrivate} />
        <EmployeeEmploymentDetails employee={employee} />
        {showPrivate ? <EmployeeFamilyDetails employee={employee} /> : null}
      </div>
      {showPrivate ? null : <PrivateDetailsNote action="shown" />}
      <EmployeeHistoryDetails employee={employee} showPrivate={showPrivate} />
      <AttachmentList
        title="Attachments"
        files={(employee.attachments ?? []).flatMap((file) => (file.id && file.name ? [{ id: file.id, name: file.name, link: file.link ?? null }] : []))}
      />
    </div>
  );
}
