import { describe, expect, it } from "vitest";
import type { DomainEntitiesFormsCertificateAcceptanceDto as Acceptance, DomainEntitiesFormsCertificateTestDecisionDto as TestDecision } from "@/shared/api/generated/forms";
import { certificateOwnLimits, judgeByLimits, withOwnLimits } from "./certificate-limits";
import { decided, recheckCompliance, undecidedTests, type CoaComplianceItem } from "./coa-compliance";

const decision = (formSectionId: string, verdict: 0 | 1 | 2 | 3 | 4, origin: 0 | 1 = 0): TestDecision => ({ formSectionId, origin, verdict, revision: 1, complies: verdict === 0 ? true : verdict === 1 ? false : null,
  limits: [{ formFieldId: "f", text: "98% to 102%", printed: true, verdict, reason: "Checked against the limit.", results: ["98.5"] }] });
const acceptance = (...tests: TestDecision[]): Acceptance => ({ specificationId: "s", tests });
const read: CoaComplianceItem[] = [{ formSectionId: "assay", complies: false, requiresReview: false }, { formSectionId: "water", complies: true, requiresReview: false }, { formSectionId: "look", complies: true, requiresReview: false }];

describe("a certificate judged by typed limits", () => {
  it("takes the server's verdict where a limit decides, and keeps the usual check where there is none", () => {
    const items = judgeByLimits(read, acceptance(decision("assay", 0), decision("water", 1, 1)));
    expect(items.map((item) => [item.complies, item.requiresReview, decided(item)])).toEqual([[true, false, true], [false, false, true], [true, false, false]]);
    expect(items.map((item) => item.limit?.own)).toEqual([true, false, undefined]);
  });
  it.each([2, 3, 4] as const)("leaves a test to a person when its limit cannot decide (%i), even if the specification text reads as complying", (verdict) => {
    const items = judgeByLimits(read, acceptance(decision("water", verdict)));
    expect(items[1]).toMatchObject({ complies: false, requiresReview: true, limit: { fixed: false, reason: "Checked against the limit." } });
    expect(undecidedTests(items)).toBe(1);
  });
  it("keeps the saved decisions of a submitted certificate and an assay reporting failure", () => {
    expect(judgeByLimits(read, { ...acceptance(decision("water", 1)), recordedAt: "2026-12-26T10:00:00Z" })[1]).toMatchObject({ complies: true, requiresReview: false });
    expect(judgeByLimits([{ formSectionId: "assay", complies: false, reportingLocked: true }], acceptance(decision("assay", 0)))[0]).toMatchObject({ complies: false });
  });
  it("changes nothing for a certificate without typed limits", () => {
    expect(judgeByLimits(read, null)).toEqual(read);
  });
  it("re-checks a pending certificate against the current limits, not those it was submitted with", () => {
    const saved = judgeByLimits(read, { ...acceptance(decision("water", 0)), recordedAt: "2026-12-26T10:00:00Z" });
    const now = judgeByLimits(read, acceptance(decision("water", 1)));
    expect(recheckCompliance(saved, now)[1]).toMatchObject({ complies: false, saved: true, limit: { fixed: true } });
    expect(decided(recheckCompliance(saved, read)[1])).toBe(false);
  });
  it("prints the specification's own limit in place of the template's wording, and only that", () => {
    const sections = [{ id: "assay", description: "<p>95 to 105</p>" }, { id: "water", description: "NMT 5%" }, { id: "look", description: "White" }];
    const own = certificateOwnLimits(acceptance(decision("assay", 0), decision("water", 0, 1), { ...decision("look", 2), limits: [{ text: "As described", printed: false, verdict: 2 }] }));
    expect(withOwnLimits(sections, own).map((section) => section.description)).toEqual(["98% to 102%", "NMT 5%", "White"]);
    expect(withOwnLimits(sections, [{ formSectionId: "assay", text: "<b> & c" }])[0]?.description).toBe("&lt;b&gt; &amp; c");
  });
});
