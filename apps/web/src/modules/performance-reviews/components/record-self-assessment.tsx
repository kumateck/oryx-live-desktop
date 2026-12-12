import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { performanceApi } from "@/shared/performance/api";
import type { Review } from "@/shared/performance/contracts";
import { AssessmentForm, recordRequirement } from "./assessment-form";

function Form({ review }: { review: Review }) {
  const goals = performanceApi.usePerformanceGoalsQuery({ employeeId: review.employeeId, cycleId: review.cycleId, page: 1, pageSize: 100 });
  if (goals.isLoading) return <p role="status" className="text-sm text-muted-foreground">Loading the goals to rate…</p>;
  if (goals.error || !goals.currentData) return <p role="alert" className="text-sm">{apiErrorMessage(goals.error)} <Button size="sm" variant="outline" onClick={() => void goals.refetch()}>Retry goals</Button></p>;
  return <AssessmentForm review={review} part="behalf" goals={goals.currentData.data.filter((g) => g.employeeId === review.employeeId && g.cycleId === review.cycleId)} />;
}

/** Lets HR enter the self-assessment for an employee, with or without an account. */
export function RecordSelfAssessment({ review }: { review: Review }) {
  const [open, setOpen] = useState(false);
  return <PermissionGuard require={recordRequirement}>
    {open ? <Form review={review} /> : <Button variant="outline" onClick={() => setOpen(true)}>Enter self-assessment for the employee</Button>}
  </PermissionGuard>;
}
