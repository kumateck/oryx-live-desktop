/** The numbers are the server's. It works the status out each time a record is read. */
export const regulationMet = 0, regulationPartly = 1, regulationNotMet = 2;
export type CheckResult = typeof regulationMet | typeof regulationPartly | typeof regulationNotMet;
export const checkResultLabels: Record<CheckResult, string> = { 0: "Meets it", 1: "Partly", 2: "Does not meet it" };
export type RegulationStatus = 0 | 1 | 2 | 3 | 4;
export const regulationStatusLabels: Record<RegulationStatus, string> = { 0: "Not checked", 1: "Compliant", 2: "Partly", 3: "Not compliant", 4: "Not compliant: licence expired" };
export const licenceEndsSoon = 2, licenceExpired = 3, licenceStartsLater = 4;
export type LicenceStatus = 0 | 1 | typeof licenceEndsSoon | typeof licenceExpired | typeof licenceStartsLater;
export const licenceStatusLabels: Record<LicenceStatus, string> = { 0: "No term", 1: "Valid", 2: "Ends soon", 3: "Expired", 4: "Not valid yet" };

/** One key for each task, as the server checks them. */
export const regulationKeys = { view: "CanViewEhsRegulations", create: "CanCreateEhsRegulation", edit: "CanEditEhsRegulation", remove: "CanDeleteEhsRegulation", check: "CanAssessEhsRegulation" } as const;
export const licenceKeys = { view: "CanViewEhsLicences", create: "CanCreateEhsLicence", edit: "CanEditEhsLicence", remove: "CanDeleteEhsLicence", renew: "CanRenewEhsLicence", withdraw: "CanWithdrawEhsLicenceTerm" } as const;

export const regulationsPath = "/ehs/regulations", regulationPath = (id: string) => `${regulationsPath}/${id}` as const;
export const licencesPath = "/ehs/licences", licencePath = (id: string) => `${licencesPath}/${id}` as const;

/** Both lists show what still counts, unless somebody asks for what ended. */
export const endedChoices = [{ value: "false", label: "In force" }, { value: "true", label: "Ended" }, { value: "all", label: "In force and ended" }];
export const endedOf = (value: string | undefined) => value === "all" ? {} : { ended: value === "true" };
export const siteNames = (sites: readonly { name: string }[]) => sites.map((site) => site.name).join(", ") || "All sites";
