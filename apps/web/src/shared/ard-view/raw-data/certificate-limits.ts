import type { DomainEntitiesFormsCertificateAcceptanceDto as CertificateAcceptance, DomainEntitiesFormsCertificateTestDecisionDto as TestDecision } from "@/shared/api/generated/forms";
import type { CoaComplianceItem } from "./coa-compliance";

/** The typed limit that judged a test on the server. */
export interface CertificateLimit {
  /** The limit decided the test, so nobody can change the decision. */ fixed: boolean;
  own: boolean; text: string; reason: string; /** The specification must be approved before the certificate is submitted. */ unapproved: boolean;
}

const texts = (test: TestDecision) => (test.limits ?? []).flatMap((limit) => limit.printed && limit.text ? [limit.text] : []);
const limitOf = (test: TestDecision, acceptance: CertificateAcceptance): CertificateLimit => ({
  fixed: test.verdict === 0 || test.verdict === 1, own: test.origin === 0, text: texts(test).join("; "),
  reason: test.limits?.find((limit) => limit.verdict === test.verdict)?.reason ?? "", unapproved: acceptance.specificationUnapproved === true && !acceptance.recordedAt,
});

/**
 * Puts the server's verdicts on the certificate's tests. A test under a typed limit takes its verdict, or waits for a person when the
 * limit could not decide; the check that reads the specification text is only for tests without one. A submitted certificate keeps its saved decisions.
 */
export function judgeByLimits<T extends CoaComplianceItem>(items: readonly T[], acceptance: CertificateAcceptance | null | undefined): T[] {
  return items.map((item) => {
    const test = acceptance?.tests?.find((entry) => entry.formSectionId === item.formSectionId);
    if (!acceptance || !test) return item;
    const limit = limitOf(test, acceptance);
    if (acceptance.recordedAt || item.reportingLocked && item.complies === false) return { ...item, limit };
    return { ...item, limit, complies: test.verdict === 0, requiresReview: !limit.fixed };
  });
}

const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** The tests with a specification's own limit in place of the template's wording, which is not what judges or prints for them. */
export function withOwnLimits<S extends { id?: string | null | undefined; description?: string | null | undefined }>(sections: readonly S[], own: readonly { formSectionId?: string | undefined; text?: string | null | undefined }[] | null | undefined): S[] {
  return sections.map((section) => {
    const text = section.id ? own?.find((entry) => entry.formSectionId === section.id)?.text : null;
    return text ? { ...section, description: escapeHtml(text) } : section;
  });
}
/** The own limits a certificate used, for `withOwnLimits`. */
export const certificateOwnLimits = (acceptance: CertificateAcceptance | null | undefined) =>
  (acceptance?.tests ?? []).flatMap((test) => test.origin === 0 && test.formSectionId ? [{ formSectionId: test.formSectionId, text: texts(test).join("; ") }] : []);
