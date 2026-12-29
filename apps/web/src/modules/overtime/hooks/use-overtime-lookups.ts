import { useMemo } from "react";
import { hrApi } from "@/shared/api/generated/hr";
import { useDepartmentOptions } from "@/modules/departments/use-department-options";
import { overtimeAudit } from "../lib/overtime";

export function useOvertimeLookups(departmentId?: string) {
  const departments = useDepartmentOptions(overtimeAudit);
  const members = hrApi.useGetApiV1EmployeeDepartmentsByIdQuery(
    { ...overtimeAudit, id: departmentId ?? "" },
    { skip: !departmentId, refetchOnMountOrArgChange: true },
  );
  const options = useMemo(() => (members.currentData ?? []).flatMap((row) => {
    if (!row.id || row.status !== 0) return [];
    const name = [row.firstName, row.lastName].filter(Boolean).join(" ");
    const label = [name, row.staffNumber].filter(Boolean).join(" · ");
    return label ? [{ value: row.id, label }] : [];
  }), [members.currentData]);
  return { departments, members, options };
}
