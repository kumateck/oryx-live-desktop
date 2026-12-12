import { settingsApi, type DomainEntitiesAlertsCreateAlertRequest } from "@/shared/api/generated/settings";
import type { EventType } from "@/shared/notifications/event-catalog";
import { addTags } from "@/shared/api/add-tags";
const list = { type: "SettingsAlert" as const, id: "list" };
export const alertAudit = { module: "Settings", subModule: "Alerts" };
/** The generated request does not know the newest events yet, so saving is declared here. */
export type AlertBody = Omit<DomainEntitiesAlertsCreateAlertRequest, "notificationType"> & { notificationType: EventType };
const configured = settingsApi.enhanceEndpoints({ addTagTypes: ["SettingsAlert"], endpoints: {
  getApiV1Alert: (definition) => { definition.providesTags = addTags(definition.providesTags, [list]); },
  getApiV1AlertByAlertId: (definition) => { definition.providesTags = addTags(definition.providesTags, (_data, _error, arg) => [{ type: "SettingsAlert", id: arg.alertId }]); },
  putApiV1AlertByAlertIdRecipients: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_data, error, arg) => error ? [] : [list, { type: "SettingsAlert", id: arg.alertId }]); },
  deleteApiV1AlertById: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_data, error, arg) => error ? [] : [list, { type: "SettingsAlert", id: arg.id }]); },
  putApiV1AlertByIdToggleDisable: (definition) => { definition.invalidatesTags = addTags(definition.invalidatesTags, (_data, error, arg) => error ? [] : [list, { type: "SettingsAlert", id: arg.id }]); },
} });
export const alertApi = configured.injectEndpoints({ endpoints: (build) => ({
  saveAlert: build.mutation<void, { id?: string; body: AlertBody }>({
    query: ({ id, body }) => ({ url: id ? `/api/v1/alert/${encodeURIComponent(id)}` : "/api/v1/alert", method: id ? "PUT" : "POST", body, headers: { Module: alertAudit.module, SubModule: alertAudit.subModule } }),
    transformResponse: () => undefined,
    invalidatesTags: (_data, error, arg) => error ? [] : [list, { type: "alert", id: "LIST" }, ...(arg.id ? [{ type: "SettingsAlert" as const, id: arg.id }, { type: "alert" as const, id: arg.id }] : [])],
  }),
}) });
