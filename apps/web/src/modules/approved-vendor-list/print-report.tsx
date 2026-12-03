import { useState } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { procurementApi } from "@/shared/api/generated/procurement";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { VendorListPrint } from "./components/avl-print";
import { detailSchema } from "./lib/avl";
import { avlAudit, avlKeys } from "./lib/keys";

export function CurrentVendorListPrint() {
  const permission = usePermissionAction(avlKeys.print);
  const [open, setOpen] = useState(false);
  const [denied, setDenied] = useState<string | null>(null);
  const query = procurementApi.useGetCurrentApprovedVendorListPrintQuery(avlAudit,
    { skip: !open, refetchOnMountOrArgChange: true });
  const parsed = query.data ? detailSchema.safeParse(query.data) : null;
  const error = query.error ? "status" in query.error && query.error.status === 404
    ? "There is no approved vendor list to print." : apiErrorMessage(query.error)
    : parsed && !parsed.success ? "The server returned a list the app could not read." : null;

  return <div className="space-y-3">
    <Button disabled={query.isFetching} onClick={() => {
      const problem = permission.check();
      setDenied(problem);
      if (problem) return;
      if (open) void query.refetch();
      else setOpen(true);
    }}><Printer />{query.isFetching ? "Loading approved list…" : "Print preview"}</Button>
    {denied || error ? <p role="alert" className="text-sm text-destructive">{denied ?? error}</p> : null}
    {open && !denied && !error && !query.isFetching && parsed?.success
      ? <VendorListPrint list={parsed.data} onClose={() => setOpen(false)} /> : null}
  </div>;
}
