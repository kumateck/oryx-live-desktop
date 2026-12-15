// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import TheAduseiFormula from "./types/expression";
import { TheAduseiEvaluation } from "./types/evaluate";
import { formulaAnswerComplete } from "@/shared/form-response/answer-completeness";

// These pure editor tests insert tokens locally; save authorization is tested by the owning form.
vi.mock("@/shared/auth/use-access", () => ({ useAccess: () => ({ allows: () => true, allowsNow: () => true }) }));

afterEach(cleanup);
const simple = JSON.stringify({ type: 0, expression: ":weight * :factor" });
const uniformity = JSON.stringify({ type: 2, mode: "tablet", expression: "", sampleCount: 20 });
const universal = JSON.stringify({ type: 3, expression: ":sample1Avg / :standardAvg * 100", headers: ["Standard", "Sample 1"], numberOfReadings: 3, numberOfSamples: 1 });

describe("formula builders and evaluators", () => {
  for (const [name, option] of [["simple", simple], ["uniformity", uniformity], ["universal", universal]] as const) {
    it(`renders the ${name} evaluator for an analyst`, async () => {
      const { container } = render(<TheAduseiEvaluation option={option} value="" onChange={() => {}} showMetaPanels={false} />);
      await screen.findByText(name === "simple" ? "Manual Variables" : name === "universal" ? "Calculations" : "Uniformity of Weight", { exact: false });
      expect(container.textContent?.length).toBeGreaterThan(0);
    });
  }
  it("renders the builder for each formula type", () => {
    for (const type of [0, 2, 3] as const) {
      const { container, unmount } = render(<TheAduseiFormula type={type} value="" onChange={() => {}} />);
      expect(container.innerHTML.length).toBeGreaterThan(0);
      unmount();
    }
    expect(screen.queryByText("Unsupported")).toBeNull();
  });
});

it("explains an unreadable definition instead of showing an empty formula", () => {
  render(<TheAduseiEvaluation option="broken" />);
  expect(screen.getByRole("alert").textContent).toContain("template owner");
});

it.each([
  ["capsule", "Per-Capsule Weights", 6, { bulkCapsules: "130.1234", bulkShells: "12", capsWts: ["64", "66"], shellWts: ["6", "6"] }],
  ["tablet", "Tablets — Individual Weights", 3, { bulkTotal: "130.1234", indWts: ["64", "66"] }],
  ["tube", "Tubes — Individual Weights", 3, { bulkTotal: "130.1234", indWts: ["64", "66"] }],
] as const)("shows the configured %s readings in a running test", async (mode, heading, count, inputs) => {
  const settings = JSON.stringify({ type: 2, mode, sampleCount: 2, nominal: 55.125, decimalPlaces: 3, percent: true });
  const option = JSON.stringify({ type: 2, expression: settings, variableScopes: {} });
  const value = JSON.stringify({ settings: option, inputs });
  const { rerender } = render(<TheAduseiEvaluation option={option} value="" />);
  expect(await screen.findByRole("heading", { name: heading })).toBeTruthy();
  expect(screen.getAllByRole("textbox")).toHaveLength(count);
  expect(screen.getByRole("textbox", { name: new RegExp(`^${mode} 2 weight$`, "i") })).toBeTruthy();
  expect(screen.getByText(mode === "capsule" ? "Nominal content wt" : "Nominal wt").nextElementSibling?.textContent).toBe("55.125");
  expect(screen.getByText("On")).toBeTruthy();
  rerender(<TheAduseiEvaluation option={option} value={value} />);
  expect(screen.getByDisplayValue("130.1234")).toBeTruthy();
  expect(formulaAnswerComplete(value, option)).toBe(true);
  expect(formulaAnswerComplete(JSON.stringify({ inputs: {} }), option)).toBe(false);
});

it("does not emit an answer when the uniformity configuration is incomplete", () => {
  const onChange = vi.fn();
  render(<TheAduseiEvaluation option='{"type":2,"expression":"{}"}' value='{"inputs":{"bulkTotal":"10"}}' onChange={onChange} />);
  expect(screen.getByRole("alert")).toBeTruthy();
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(onChange).not.toHaveBeenCalled();
});

it("shows a saved Uniformity answer without rewriting it, and writes only when an analyst edits", async () => {
  const onChange = vi.fn();
  const saved = JSON.stringify({ settings: "older settings", inputs: { bulkTotal: "4", indWts: Array(20).fill("0.2") }, results: {} });
  render(<TheAduseiEvaluation option={uniformity} value={saved} onChange={onChange} showMetaPanels={false} />);
  const bulk = await screen.findByDisplayValue("4");
  expect(onChange).not.toHaveBeenCalled();
  const { fireEvent } = await import("@testing-library/react");
  fireEvent.change(bulk, { target: { value: "4.5" } });
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(JSON.parse(String(onChange.mock.calls[0]?.[0])).inputs.bulkTotal).toBe("4.5");
});
