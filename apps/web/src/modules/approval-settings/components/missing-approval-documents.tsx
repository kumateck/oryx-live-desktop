import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { isTestResult, requiredApprovalLabels, setUpApproval, testResultDocument, useMissingApprovals, type MissingApproval } from "@/shared/approvals/required-approvals";
import { PermissionGuard } from "@/shared/auth/permission-guard";

const testResultTypes = Object.keys(requiredApprovalLabels).filter(isTestResult).length;
/** One row for each document to set up. With no test result document at all, the shared one covers every kind. */
function rows(missing: readonly MissingApproval[]) {
  const tests = missing.filter((item) => isTestResult(item.type));
  const shared = tests.length === testResultTypes && tests.every((item) => !item.approvalId);
  return [
    ...missing.filter((item) => !shared || !isTestResult(item.type)).map((item) => ({ label: requiredApprovalLabels[item.type], ...setUpApproval(item.type, item.approvalId) })),
    ...(shared ? [{ label: "test results", ...setUpApproval(testResultDocument, null) }] : []),
  ];
}

/** In Settings: the documents the system never approves that still have nobody to approve them. */
export function MissingApprovalDocuments() {
  const needed = rows(useMissingApprovals());
  if (needed.length === 0) return null;
  return <section role="note" aria-label="Approval documents needed" className="space-y-2 rounded-md border border-amber-500/50 bg-amber-500/10 p-3 text-sm">
    <h2 className="font-semibold">Set up an approval document for these</h2>
    <p>The system does not approve them by itself, so nobody can approve them until each has a document with at least one required approver.</p>
    <ul className="flex flex-wrap gap-2">{needed.map((row) => <li key={row.to}>
      <PermissionGuard require={row.require} fallback={<span className="font-medium first-letter:uppercase">{row.label}</span>}>
        <Button asChild size="sm" variant="outline"><Link to={row.to}>Set up {row.label}</Link></Button>
      </PermissionGuard></li>)}</ul>
  </section>;
}
