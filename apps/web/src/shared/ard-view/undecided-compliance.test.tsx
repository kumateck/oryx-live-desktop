// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { CertificatePreview } from "./certificate-preview";
import type { FormResponseDto, FormSectionDto } from "./dto";
import { buildCoaCompliancePayload, undecidedTests } from "./raw-data/coa-compliance";

afterEach(cleanup);
const facts = { batchNumber: "B-1", made: null, expires: null, arNumber: null, sampled: null, analysed: null, subject: "Example" };
const field = { id: "f", question: { type: 0 } };
const sections = [{ id: "s", name: "Total viable aerobic counts", description: "100 cfu/ml (Maximum Acceptable count = 200cfu/ml)", fields: [field] }] as FormSectionDto[];

function Screen({ result }: { result: string }) {
  const responses = [{ id: "r", value: result, formField: field }] as FormResponseDto[];
  const [items, setItems] = useState(() => buildCoaCompliancePayload(sections, responses));
  return <><CertificatePreview kind="Product" facts={facts} sections={sections} responses={responses} compliance={items}
    onCompliance={(id, complies) => setItems((list) => list.map((item) => item.formSectionId === id ? { ...item, complies, requiresReview: false } : item))} />
    <output>{undecidedTests(items)}</output></>;
}
const chosen = (name: string) => screen.getByRole("radio", { name }).getAttribute("aria-checked");

it("opens the reported count as complying", () => {
  render(<Screen result="<10cfu/ml" />);
  expect(chosen("Complies")).toBe("true");
  expect(screen.getByText("Product complies with In-House specification.")).toBeTruthy();
});

it("selects neither choice for a result it cannot decide, and lets a person record a failure", async () => {
  render(<Screen result="<250" />);
  expect([chosen("Complies"), chosen("Does not comply")]).toEqual(["false", "false"]);
  expect(screen.getByText("Choose whether 1 test complies before the certificate is generated.")).toBeTruthy();
  await userEvent.setup().click(screen.getByRole("radio", { name: "Does not comply" }));
  expect(chosen("Does not comply")).toBe("true");
  expect(screen.getByRole("status").textContent).toBe("0");
  expect(screen.getByText("Product does not comply with In-House specification.")).toBeTruthy();
});
