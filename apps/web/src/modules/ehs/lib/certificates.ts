/** One key for each task, as the server checks them. Certificates are HR's training records of skills marked as safety certificates; HR has its own keys. */
export const certificateKeys = { view: "CanViewSafetyCertificates", record: "CanRecordSafetyCertificate", withdraw: "CanWithdrawSafetyCertificate" } as const;
export const canViewCertificates = { kind: "all", permissions: [certificateKeys.view] } as const;
export const certificatesPath = "/ehs/certificates";

/** The numbers are the server's: the state of a training record. */
export const current = 0, endingSoon = 1, expired = 2, withdrawn = 3, replaced = 4;
export type CertificateState = typeof current | typeof endingSoon | typeof expired | typeof withdrawn | typeof replaced;
export const certificateStateLabels: Record<CertificateState, string> = { 0: "Valid", 1: "Ends soon", 2: "Expired", 3: "Withdrawn", 4: "Replaced" };
/** Only these still count, so only these can be withdrawn. */
export const counts = (state: CertificateState) => state === current || state === endingSoon || state === expired;
