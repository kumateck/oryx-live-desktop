# CRM

The CRM menu follows the Final Finished Goods Processes document. It has three pages.

| Menu | Path | Key |
| --- | --- | --- |
| Customer Management | `/crm/customers` | as before |
| Customer Orders | `/crm/production-order` | `ViewCustomerQuotations` |
| Production Orders | `/crm/department-orders` | `CanViewOrder` |

The code lives in `apps/web/src/modules/customer-quotations`.

## Customer Quotations & Orders

The list has these columns:

- Quotation Number;
- Customer (not shown on a customer's own tab);
- Quotation Date and Required Delivery Date;
- No of Products and Total Packs;
- Status: Draft, Submitted (PO generated), Hold, Partial Fulfillment or Fully Fulfillment.

Customer Management's **Quotations** tab shows the same list for one customer. Its Create Quotation has the customer already chosen.

The row menu holds these actions:

| Action | When | Key |
| --- | --- | --- |
| View | always | `ViewCustomerQuotations` |
| Edit Quotation | not held and not fully fulfilled | `CreateCustomerQuotation` for a draft; `CanAmendCustomerQuotation` once submitted |
| Copy / Duplicate to draft | not held | `CreateCustomerQuotation` |
| Hold, with a note | not held and not fully fulfilled | `CanHoldCustomerQuotation` |
| Release, with a note | held | `CanHoldCustomerQuotation` |
| Delete | draft | `CanDeleteCustomerQuotation` |

## Create Quotation and Edit Quotation

The form has:

- Customer, Quotation Date and Required Delivery Date;
- Product Lines: Product, then Packing Style (chosen from the product's styles), Pack per Shipper (preloaded from the style), Shippers and Loose packs;
- Order Notes.

The buttons are Cancel, Save as Draft and Submit & generate production orders. Submitting also needs `ConvertCustomerQuotation`.

Submitting creates one production order per department, `CPO-001` and up. A submitted quotation shows Save changes instead. Saving changes its production orders, but a quantity cannot go below what is already on packing lists.

## Production Orders

CRM sees the whole company. Its tabs are All departments, then one tab per department. The All departments tab adds a Department column.

Production Planning → Production Orders (`/production/orders`) shows only the signed-in user's department and has no tabs.

Both show these columns:

- Product;
- Customers: each customer's request, largest first, with its quotation, its packs, a bar for its share of the demand, and Hold when the quotation is held;
- Demand (total requested packs);
- Std Yield / Batch;
- Suggested Batches: full batches, plus a half batch when half is enough.

## Removed

The following are gone:

- generating department orders from approved quotations (`/crm/department-orders/new`);
- amending an ordered quotation (`/crm/quotations/:id/amend`);
- the old quotation form with prices, discount and valid-until, and the old customer-order list.

A customer order made by submitting a quotation keeps its page at `/crm/production-order/:id`. Packing lists, invoices and waybills link to it.
