import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { identityApi } from "@/shared/api/generated/identity";
import { SearchableFilterSelect } from "../forms/searchable-filter-select";

/** `Division` on the server: beta-lactam 0, non-beta-lactam 1. */
const nonBeta = 1;
const production = 0;
const audit = { module: "Settings", subModule: "Departments" } as const;

/**
 * The department chosen under a Non-Beta tab, kept in the address as `?department=`. Several departments make
 * non-beta-lactam products, so their lists can be narrowed to one; beta-lactam has a single department and no filter.
 */
export function useNonBetaDepartment(division: number | null) {
  const [params, setParams] = useSearchParams();
  const chosen = params.get("department") ?? undefined;
  const choose = (id: string | undefined) => setParams((current) => {
    const next = new URLSearchParams(current);
    if (id) next.set("department", id); else next.delete("department");
    return next;
  }, { replace: true });
  return [division === nonBeta ? chosen : undefined, choose] as const;
}

/** Chooses one of the non-beta-lactam production departments, or all of them. Shows nothing for another division. */
export function NonBetaDepartmentFilter({ division, value, onChange }: { division: number | null; value: string | undefined; onChange: (id: string | undefined) => void }) {
  const shown = division === nonBeta;
  const query = identityApi.useGetApiV1DepartmentQuery({ ...audit, type: production, page: 1, pageSize: 250 }, { skip: !shown });
  const options = useMemo(() => (query.data?.data ?? []).flatMap((item) => item.id && item.division === nonBeta ? [{ value: item.id, label: item.name?.trim() || "Unnamed department" }] : [])
    .sort((left, right) => left.label.localeCompare(right.label)), [query.data]);
  if (!shown) return null;
  return <SearchableFilterSelect label="Department" className="w-full sm:w-56" all="All departments" value={value} options={options} loading={query.isLoading} onChange={onChange} />;
}
