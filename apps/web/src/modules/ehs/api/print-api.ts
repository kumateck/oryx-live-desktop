import { ehsApi } from "@/shared/api/generated/ehs";
import type { PrintedKind } from "../lib/prints";
import { change, reportAudit } from "./report-api";

// Printing is a step: it adds a line to the history, so it refreshes like every other change. It does not change the version of the record.
const prints = ehsApi.enhanceEndpoints({ endpoints: { postApiV1EhsIncidentsByIdPrint: change, postApiV1EhsObservationsByIdPrint: change, postApiV1EhsInspectionsByIdPrint: change, postApiV1EhsAuditsByIdPrint: change } });

/** Gives what the sheet of this kind of record shows. Every call is recorded, so it is made once, when the person asks for the sheet. */
export function usePrintRecord(on: PrintedKind) {
  const [incident] = prints.usePostApiV1EhsIncidentsByIdPrintMutation(), [observation] = prints.usePostApiV1EhsObservationsByIdPrintMutation();
  const [inspection] = prints.usePostApiV1EhsInspectionsByIdPrintMutation(), [audit] = prints.usePostApiV1EhsAuditsByIdPrintMutation();
  const send = { incident, observation, inspection, audit }[on];
  return (id: string, withInjuryDetails: boolean, withCosts: boolean) => send({ ...reportAudit, id, domainEntitiesEhsPrintEhsRequest: { withInjuryDetails, ...(withCosts ? { withCosts } : {}) } });
}
