// The CRM quotation module's contract for other modules: the quotation list, the create page with a chosen customer, and the paths.
export { QuotationList } from "./components/quotation-list";
export { CustomerQuotationCreatePage } from "./components/quotation-pages";
export { customerQuotationCreatePath, quotationPath, quotationPermissions } from "./lib/quotations";
