// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { QaProductWorkspace } from "../../hooks/use-product-workspace";
import { productDetailSchema } from "../../schemas/product-detail-schema";
import { ProductTabs } from "../detail/product-tabs";

const product = productDetailSchema.parse({ id: "658da105-a506-44a9-8ff5-8d005a54f294", name: "Blopen Gel" });
const keys = { production: "CanViewProductionProductPackingStyleHistory", qa: "CanViewQaProductPackingStyleHistory" };

afterEach(() => { cleanup(); forgetSession(); });

function open(mode: keyof typeof keys, grant: string) {
  const backend = stubBackend({ permissions: [grant], departmentType: mode === "production" ? 0 : 1 });
  rememberSession();
  const originalFetch = backend.fetcher.getMockImplementation();
  const calls: string[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (input instanceof Request) {
      const path = new URL(input.url).pathname;
      if (path.includes("/packing/history/")) {
        calls.push(path);
        return Response.json([{ productPackingId: product.id, revisionNumber: 2, name: "18 × 20", reason: "Changed to outer cartons",
          changedByName: "Packing Editor", changedAt: "2026-11-28T10:00:00Z", unitsPerPack: 20, packPerShipper: 18 }]);
      }
    }
    return originalFetch ? originalFetch(input, init) : new Response(null, { status: 500 });
  });

  const tabs = <ProductTabs product={product} />;
  const router = createMemoryRouter([{ path: "/:id", element: mode === "qa" ? <QaProductWorkspace>{tabs}</QaProductWorkspace> : tabs }],
    { initialEntries: [`/${product.id}?tab=packing-style-history`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}

it.each(["production", "qa"] as const)("loads only the permitted %s packing style history", async (mode) => {
  const calls = open(mode, keys[mode]);
  expect(await screen.findByRole("tab", { name: "Packing style history" })).toBeTruthy();
  expect(await screen.findByText(/Packing Editor.*Changed to outer cartons/)).toBeTruthy();
  expect(calls).toEqual([`/api/v1/product/${product.id}/packing/history/${mode}`]);
});

it.each(["production", "qa"] as const)("rejects a direct %s history tab link with only the other variant grant", async (mode) => {
  const calls = open(mode, keys[mode === "qa" ? "production" : "qa"]);
  expect(await screen.findByText("You have no permission to view this product's records.")).toBeTruthy();
  expect(screen.queryByRole("tab", { name: "Packing style history" })).toBeNull();
  expect(calls).toEqual([]);
});
