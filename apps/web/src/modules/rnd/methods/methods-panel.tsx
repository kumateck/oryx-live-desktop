import { useState } from "react";
import { Eye, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { rndApi } from "@/shared/api/generated/rnd";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useServerTable } from "@/shared/datatable";
import { formatDate } from "@/shared/format/dates";
import { Panel, Status } from "../components/record";
import { PagedList, Two, cols } from "../components/tables";
import { keys } from "../lib/access";
import { audit, type Method } from "../lib/api";
import { MethodStatus, methodStatuses, word } from "../lib/labels";
import { paths } from "../lib/paths";
import { MethodDialog } from "./method-dialog";

const columns = (projectId: string) => cols<Method>([
  { id: "name", header: "Method", text: (row) => row.methodName, cell: (row) => <Two main={row.methodName} sub={row.technique} /> }, { id: "subject", header: "Tests", text: (row) => row.product?.name ?? row.material?.name },
  { id: "validated", header: "Validated", size: 140, text: (row) => formatDate(row.validatedAt) }, { id: "status", header: "Status", size: 160, text: (row) => word(methodStatuses, row.status), cell: (row) => <Status words={methodStatuses} value={row.status} tone={(row.status ?? 0) >= MethodStatus.validated ? "default" : "secondary"} /> },
], (row) => ({ label: row.methodName ?? "this method", items: [{ id: "open", label: "Open", icon: Eye, to: paths.method(projectId, row.id), require: keys.viewMethods }] }));

export function MethodsPanel({ projectId, canAdd }: { projectId: string; canAdd: boolean }) {
  const [adding, setAdding] = useState(false), table = useServerTable();
  const query = rndApi.useGetApiV1RndProjectsByRndProjectIdAnalyticalMethodsQuery({ ...audit, rndProjectId: projectId, page: table.page, pageSize: table.pageSize });
  return <Panel title="Analytical methods" aside={canAdd ? <PermissionGuard require={keys.createMethod}><Button type="button" size="sm" onClick={() => setAdding(true)}><Plus />New method</Button></PermissionGuard> : null}>
    <PagedList label="Analytical methods" query={query} table={table} columns={columns(projectId)} to={(row) => paths.method(projectId, row.id)} fill={false} emptyTitle="No methods" emptyDescription="Develop and validate the tests this product needs." />
    {adding ? <MethodDialog projectId={projectId} onClose={() => setAdding(false)} /> : null}</Panel>;
}
