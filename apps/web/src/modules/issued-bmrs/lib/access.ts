export const issuedBmrPath = "/qa/issued-bmrs";
export const issuedBmrAudit = { module: "Quality Assurance", subModule: "Issued BMR Records" } as const;
export const issuedBmrPermissions = {
  view: "CanViewIssuedBmrRecords", viewAcrossDepartments: "CanViewIssuedBmrRecordsAcrossDepartments", correct: "CanCorrectIssuedBmrBatchNumber",
  revise: "CanRequestIssuedBmrRevision", approve: "CanApproveIssuedBmrRevision", print: "CanPrintIssuedBmrRecords",
} as const;
export const issuedBmrAction = (permission: string) => ({ kind: "all", permissions: [issuedBmrPermissions.view, permission] } as const);
