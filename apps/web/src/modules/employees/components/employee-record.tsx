import type { Employee } from "../api/employee-api";
import { AttachmentList } from "@/shared/attachments/attachment-list";
import { EmployeePersonalDetails } from "./employee-personal-details";
import { EmployeeEmploymentDetails } from "./employee-employment-details";
import { EmployeeFamilyDetails } from "./employee-family-details";
import { EmployeeHistoryDetails } from "./employee-history-details";
import { PrivateDetailsNote } from "./private-details-note";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { useAccess } from "@/shared/auth/use-access";
import { shownGroups } from "../lib/private-details";
export function EmployeeRecord({ employee }: { employee: Employee }) {
  // People see their own private details without the permission; the server decides that and sends them.
  const shown = shownGroups(employee, useAccess().has);
  return (
    <div className="space-y-5">
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <EmployeePersonalDetails employee={employee} showPrivate={shown.personal} />
        <EmployeeEmploymentDetails employee={employee} />
        {shown.personal ? <EmployeeFamilyDetails employee={employee} /> : null}
        {shown.bank ? (
          <DetailGroup title="Payment information">
            <DetailItem label="Abii National account number" value={employee.bankAccountNumber} />
          </DetailGroup>
        ) : null}
        {shown.identity ? (
          <DetailGroup title="Identity numbers">
            <DetailItem label="SSNIT number" value={employee.ssnitNumber} />
            <DetailItem label="Ghana card number" value={employee.ghanaCardNumber} />
          </DetailGroup>
        ) : null}
      </div>
      <PrivateDetailsNote action="shown" groups={shown} />
      <EmployeeHistoryDetails employee={employee} showPrivate={shown.personal} />
      <AttachmentList
        title="Attachments"
        files={(employee.attachments ?? []).flatMap((file) => (file.id && file.name ? [{ id: file.id, name: file.name, link: file.link ?? null }] : []))}
      />
    </div>
  );
}
