import { useNavigate, useSearchParams } from "react-router";
import { ApprovalEditor } from "@/modules/approval-settings/components/approval-editor";
export default function CreateApprovalPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  return <ApprovalEditor document={params.get("document")} onClose={() => { void navigate("/settings/approvals"); }} />;
}
