// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { toast } from "sonner";
import { mountSettings, settingsBackend } from "@/modules/settings-support/testing";
import { forgetSession, testUserId } from "@/test/backend";
import { signatureBytes } from "../lib/signature-images";
import { startWacomCapture } from "../lib/wacom-capture";
import { SignatureWorkspace } from "./signature-workspace";

vi.mock("../lib/wacom-capture", () => ({ startWacomCapture: vi.fn() }));
const start = vi.mocked(startWacomCapture);
const drawing = "data:image/png;base64,iVBORw0KGgo=";
const path = `/api/v1/file/signature/${testUserId}.png`;

function open(maySave = true) {
  const calls = settingsBackend(maySave ? ["CanViewSignatureSettings", "CanCreateSignatureSettings"] : ["CanViewSignatureSettings"], (request) => {
    if (request.method === "POST") return new Response(null, { status: 204 });
    if (new URL(request.url).pathname === "/api/v1/user/authenticated") return Response.json({ id: testUserId, signature: path });
    return new Response(signatureBytes(drawing));
  });
  const getContext = vi.fn(() => ({
    beginPath: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(), stroke: vi.fn(), arc: vi.fn(), fill: vi.fn(), clearRect: vi.fn(),
  }));
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", { value: getContext, configurable: true });
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(drawing);
  start.mockResolvedValue({ clear: vi.fn().mockResolvedValue(undefined) });
  mountSettings(<SignatureWorkspace />, "/settings/signature");
  return calls;
}

const original = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, "getContext");
afterEach(() => {
  cleanup();
  forgetSession();
  vi.restoreAllMocks();
  start.mockReset();
  if (original) Object.defineProperty(HTMLCanvasElement.prototype, "getContext", original);
});

it("keeps pad strokes as a draft until the user saves their verified signature", async () => {
  const calls = open();
  const saved = vi.spyOn(toast, "success");
  fireEvent.click(await screen.findByRole("button", { name: "Sign with Wacom pad" }));
  const dialog = await screen.findByRole("dialog");
  await within(dialog).findByText(/Your strokes will appear/);
  const use = within(dialog).getByRole("button", { name: "Use signature" });
  expect(use).toHaveProperty("disabled", true);
  const capture = start.mock.calls[0];
  if (!capture) throw new Error("Expected a Wacom capture");
  act(() => {
    capture[1].onPoint({ x: 0.1, y: 0.25 });
    capture[1].onPoint({ x: 0.8, y: 0.75 });
    capture[1].onPoint(null);
  });
  fireEvent.click(use);
  expect(capture[0].aborted).toBe(true);
  expect(calls.filter((call) => call.method === "POST")).toEqual([]);
  fireEvent.click(screen.getByRole("button", { name: "Save signature" }));
  await waitFor(() => expect(saved).toHaveBeenCalledWith("Signature saved and verified"));
  expect(calls.filter((call) => call.method === "POST")).toMatchObject([{ path: `/api/v1/user/signature/${testUserId}` }]);
});

it("does not offer capture to someone with view-only access", async () => {
  open(false);
  await screen.findByText("You do not have permission to replace your signature.");
  expect(screen.queryByRole("button", { name: "Sign with Wacom pad" })).toBeNull();
  expect(start).not.toHaveBeenCalled();
});
