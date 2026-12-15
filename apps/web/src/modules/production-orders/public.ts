// The production order module's contract for other modules: a customer order read, and its packing list dialog.
export { useGetApiV1ProductionOrdersByIdQuery } from "./api/order-api";
export { PackingListDialog } from "./components/packing-list-dialog";
export { audit as customerOrderAudit } from "./lib/orders";
export { orderSchema as customerOrderSchema, type ProductionOrder as CustomerOrder } from "./schemas/order-schema";
