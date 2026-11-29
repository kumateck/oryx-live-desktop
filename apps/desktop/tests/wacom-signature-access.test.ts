import { expect, test } from "bun:test";
import { allowSignaturePageRequest, allowWacomPermission, defaultDesktopPermissionCheck, wacomSocket } from "../src/wacom-signature-access";

const origin = "https://oryx.example";
const settings = `${origin}/settings/signature`;

test("only the trusted top-level HTTPS signature settings page can receive loopback permission", () => {
  expect(allowWacomPermission("loopback-network", origin, settings, origin, true)).toBe(true);
  expect(allowWacomPermission("loopback-network", origin, settings, `${origin}/`, true)).toBe(true);
  expect(allowWacomPermission("loopback-network", origin, `${settings}/?tab=draw`, origin, true)).toBe(true);
  expect(allowWacomPermission("loopback-network", origin, settings, origin, false)).toBe(false);
  expect(allowWacomPermission("loopback-network", origin, settings, "https://another.example", true)).toBe(false);
  expect(allowWacomPermission("loopback-network", origin, `${settings}-lookalike`, origin, true)).toBe(false);
  expect(allowWacomPermission("loopback-network", "http://oryx.example", "http://oryx.example/settings/signature", "http://oryx.example", true)).toBe(false);
  for (const permission of ["local-network", "local-network-access", "usb", "media"]) {
    expect(allowWacomPermission(permission, origin, settings, origin, true)).toBe(false);
  }
});

test("the settings page can reach Oryx and only the exact Wacom loopback socket", () => {
  expect(allowSignaturePageRequest(origin, `${origin}/api/v1/user/authenticated`, "xhr", true)).toBe(true);
  expect(allowSignaturePageRequest(origin, "wss://oryx.example/realtime/socket.io", "webSocket", true)).toBe(true);
  expect(allowSignaturePageRequest(origin, "data:image/png;base64,iVBORw0KGgo=", "image", true)).toBe(true);
  expect(allowSignaturePageRequest(origin, wacomSocket, "webSocket", true)).toBe(true);
  expect(allowSignaturePageRequest(origin, wacomSocket, "webSocket", false)).toBe(false);
  expect(allowSignaturePageRequest(origin, wacomSocket, "xhr", true)).toBe(false);
  for (const address of ["ws://localhost:9000/ws", "wss://localhost:9001/ws", "wss://localhost:9000/other",
    "wss://127.0.0.1:9000/ws", "wss://10.0.0.1:9000/ws", "wss://localhost.example:9000/ws"]) {
    expect(allowSignaturePageRequest(origin, address, "webSocket", true)).toBe(false);
  }
});

test("the Windows loopback rule preserves ordinary Electron permission checks and denies LAN access", () => {
  expect(defaultDesktopPermissionCheck("clipboard-sanitized-write")).toBe(true);
  expect(defaultDesktopPermissionCheck("deprecated-sync-clipboard-read")).toBe(false);
  expect(defaultDesktopPermissionCheck("local-network")).toBe(false);
  expect(defaultDesktopPermissionCheck("local-network-access")).toBe(false);
});
