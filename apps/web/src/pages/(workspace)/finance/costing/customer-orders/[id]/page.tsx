import { useParams } from "react-router";
import { CustomerOrderDocument } from "@/modules/costing/components/customer-order-document";
export default function Page() {
  const { id = "" } = useParams();
  return <CustomerOrderDocument key={id} id={id} />;
}
