import { addTags } from "@/shared/api/add-tags";
import { warehouseApi } from "@/shared/api/generated/warehouse";

const refreshDisposals = ["MaterialDisposal"] as const;
const refreshStock = ["MaterialDisposal", "StockOnShelves", "MaterialList"] as const;

export const disposalApi = warehouseApi.enhanceEndpoints({
  addTagTypes: ["MaterialDisposal"],
  endpoints: {
    listRawMaterialDisposals: (endpoint) => { endpoint.providesTags = addTags(endpoint.providesTags, refreshDisposals); },
    listPackagingMaterialDisposals: (endpoint) => { endpoint.providesTags = addTags(endpoint.providesTags, refreshDisposals); },
    requestRawMaterialDisposal: (endpoint) => { endpoint.invalidatesTags = addTags(endpoint.invalidatesTags, refreshDisposals); },
    requestPackagingMaterialDisposal: (endpoint) => { endpoint.invalidatesTags = addTags(endpoint.invalidatesTags, refreshDisposals); },
    approveRawMaterialDisposal: (endpoint) => { endpoint.invalidatesTags = addTags(endpoint.invalidatesTags, refreshDisposals); },
    approvePackagingMaterialDisposal: (endpoint) => { endpoint.invalidatesTags = addTags(endpoint.invalidatesTags, refreshDisposals); },
    rejectRawMaterialDisposal: (endpoint) => { endpoint.invalidatesTags = addTags(endpoint.invalidatesTags, refreshDisposals); },
    rejectPackagingMaterialDisposal: (endpoint) => { endpoint.invalidatesTags = addTags(endpoint.invalidatesTags, refreshDisposals); },
    completeRawMaterialDisposal: (endpoint) => { endpoint.invalidatesTags = addTags(endpoint.invalidatesTags, refreshStock); },
    completePackagingMaterialDisposal: (endpoint) => { endpoint.invalidatesTags = addTags(endpoint.invalidatesTags, refreshStock); },
  },
});
