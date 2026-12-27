import { expect, it } from "vitest";
import { testReference } from "@/shared/ard-view/test-reference";
import { formatTestReference, isReferenceYear, parseTestReference } from "./test-reference-value";

it("reads saved codes and references with a year", () => {
  expect(parseTestReference("0")).toEqual({ source: "0", year: "" });
  expect(parseTestReference("BP 2024")).toEqual({ source: "0", year: "2024" });
  expect(parseTestReference("Ph. Int. 2025")).toEqual({ source: "2", year: "2025" });
  expect(parseTestReference("In-house")).toEqual({ source: "3", year: "" });
  for (const other of [null, "", "2024", "NLT 98.0%", "In-house 2024"]) expect(parseTestReference(other)).toBeNull();
});

it("keeps the code without a year, and saves the certificate wording with one", () => {
  expect(formatTestReference({ source: "0", year: "" })).toBe("0");
  expect(formatTestReference({ source: "1", year: "2025" })).toBe("USP 2025");
  expect(formatTestReference({ source: "3", year: "2025" })).toBe("3");
  expect(testReference([], formatTestReference({ source: "0", year: "2024" }))).toBe("BP 2024");
});

it("accepts four-digit years only", () => {
  expect(["2024", "1998"].every(isReferenceYear)).toBe(true);
  expect(["", "24", "3024", "20245", "20a4"].some(isReferenceYear)).toBe(false);
});
