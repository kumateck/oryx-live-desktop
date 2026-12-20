import { useMemo } from "react";
import { useParams } from "react-router";
import { CustomerQuotationCreatePage } from "@/modules/customer-quotations/public";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useGetCustomerProfileQuery } from "../api/customer-api";
import { customerPath } from "../lib/customers";
import { profileSchema } from "../schemas/customer-schema";

/** Create Quotation from the customer's workspace, with the customer already chosen. */
export function CustomerCreateQuotationPage() {
  const { id = "" } = useParams();
  const query = useGetCustomerProfileQuery(id, { skip: !id });
  const profile = useMemo(() => { const parsed = profileSchema.safeParse(query.data ?? null); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <FormPageSkeleton label="Loading customer" />;
  if (!profile) return <p role="alert" className="py-12 text-center text-sm text-destructive">{query.error ? apiErrorMessage(query.error) : "The customer could not be read."}</p>;
  return <CustomerQuotationCreatePage customerId={id} customerName={profile.name ?? "Customer"} customerPath={`${customerPath(id)}?tab=quotations`} />;
}
