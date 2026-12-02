export const disposalPath = "/warehouse/expired-materials/disposals";
export const disposalPermissions = {
  0: { view: "CanViewRawMaterialDisposal", request: "CanRequestRawMaterialDisposal", approve: "CanApproveRawMaterialDisposal",
    reject: "CanRejectRawMaterialDisposal", complete: "CanCompleteRawMaterialDisposal" },
  1: { view: "CanViewPackagingMaterialDisposal", request: "CanRequestPackagingMaterialDisposal", approve: "CanApprovePackagingMaterialDisposal",
    reject: "CanRejectPackagingMaterialDisposal", complete: "CanCompletePackagingMaterialDisposal" },
} as const;
export const disposalRegisterAccess = { kind: "some", permissions: [disposalPermissions[0].view, disposalPermissions[1].view] } as const;
export const disposalAudit = { module: "Warehouse", subModule: "Expired Material Disposal" } as const;
