import { expect, it } from "vitest";
import { reportMonth } from "@/shared/reports/report-data";
import { formatMonthYear } from "./dates";

const sources = import.meta.glob<string>(["/src/modules/**/*.{ts,tsx}", "/src/shared/**/*.{ts,tsx}", "!/src/**/*.test.{ts,tsx}", "!/src/shared/api/generated/**"],
  { query: "?raw", import: "default", eager: true });

/** Certificates of a supplier run out on a day; they are not batch dates. */
const certificates = "/src/modules/suppliers/";
const batchDateWithDay = /\b(?:formatDate|formatDateTime|formatNullableDate|reportDate)\(\s*[\w.?]*\b(?:made|expires|expiry|expiryDate|manufacturingDate|effectiveExpiryDate|originalExpiryDate|proposedExpiryDate)\s*\)/;

it("shows batch manufacturing and expiry dates as month and year everywhere", () => {
  expect(Object.keys(sources).length).toBeGreaterThan(500);
  const withDay = Object.entries(sources).filter(([path, source]) => !path.startsWith(certificates) && batchDateWithDay.test(source)).map(([path]) => path);
  expect(withDay).toEqual([]);
});

it("leaves the day out whatever day the server sends", () => {
  expect(reportMonth("2029-11-30T00:00:00Z")).toBe(formatMonthYear("2029-11-01"));
  expect(reportMonth("2029-11-30T23:59:59Z")).not.toContain("30");
  expect(reportMonth(null)).toBeNull();
});
