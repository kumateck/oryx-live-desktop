import { expect, it } from "vitest";
import { recipeWorkspaceSchema, workspaceSchema } from "./white-placebo";

const id = "00000000-0000-4000-8000-000000000001";
const material = { id, name: "Sample", code: "RM001", uoMId: id, unitSymbol: "mg", isWhitePlacebo: false };
const response = { recipe: null, materials: [material], stock: [{ id, materialId: id, materialName: "Sample",
  batchNumber: "A", shelf: "S", unitSymbol: "mg", quantity: 2_000_000_000_000, expiryDate: null }] };

it("reads stock above the individual request limit", () => {
  expect(workspaceSchema.parse(response).stock[0]?.quantity).toBe(2_000_000_000_000);
});

it("keeps invalid stock out of preparation without blocking the recipe", () => {
  const invalid = { ...response, stock: [{}] };
  expect(recipeWorkspaceSchema.parse(invalid).materials[0]?.name).toBe("Sample");
  expect(workspaceSchema.safeParse(invalid).success).toBe(false);
  expect(recipeWorkspaceSchema.safeParse({ ...response, recipe: {} }).success).toBe(false);
  expect(recipeWorkspaceSchema.safeParse({ ...response, materials: [{ ...material, id: "bad" }] }).success).toBe(false);
});
