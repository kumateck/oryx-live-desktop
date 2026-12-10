import { app, BrowserWindow, dialog, ipcMain, safeStorage, session, shell, type IpcMainInvokeEvent } from "electron";
import { readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DesktopUpdateRuntime } from "./updates/runtime";
import { CompanionRuntime } from "./companion/runtime";
import { buildMenu } from "./menu";
import { parseConnectionSiteUrl } from "./site-config";
import { isSitePage, reconnectSite } from "./site-navigation";
import { allowSignaturePageRequest, allowWacomPermission, defaultDesktopPermissionCheck, isWacomSignaturePage } from "./wacom-signature-access";
import { createSessionVault, type Cipher } from "./session-vault";
import type { SiteStatus } from "./bridge";
import { PasswordResetLinks } from "./password-reset-links";
import { passwordResetScheme } from "../../../shared/password-reset-link";

declare const MAIN_WINDOW_VITE_DEV_SERVER_URL: string;
declare const MAIN_WINDOW_VITE_NAME: string;

let window: BrowserWindow;
let companion: CompanionRuntime | null = null;
let updates: DesktopUpdateRuntime | null = null;
let connectionPageUrl = "";
let siteUrl = "";
let connectionError = "";
let workspaceNavigationReady = false;
const passwordResetLinks = new PasswordResetLinks(() => window, () => siteUrl, () => refreshMenu());
app.on("open-url", (event, url) => { event.preventDefault(); passwordResetLinks.receive(url); });

function configPath(): string {
  return path.join(app.getPath("userData"), "site-url.txt");
}

/**
 * OS encryption for the kept sign-in. On Linux without a keyring Electron falls back to a fixed key
 * ("basic_text"), which protects nothing, so the sign-in is not kept there.
 */
function osCipher(): Cipher | null {
  if (!safeStorage.isEncryptionAvailable()) return null;
  if (process.platform === "linux" && safeStorage.getSelectedStorageBackend() === "basic_text") return null;
  return { encrypt: (plain) => safeStorage.encryptString(plain), decrypt: (sealed) => safeStorage.decryptString(sealed) };
}
let vault: ReturnType<typeof createSessionVault>;

/** Only the top page of the connected server may read or keep its sign-in; never the setup page or a frame. */
function assertSitePage(event: IpcMainInvokeEvent): string {
  const frame = event.senderFrame;
  if (!siteUrl || !frame || frame !== window.webContents.mainFrame || frame.origin !== siteUrl) throw new Error("The sign-in is available only to the connected server's pages.");
  return siteUrl;
}

function assertConnectionPage(senderUrl: string): void {
  if (senderUrl !== connectionPageUrl) throw new Error("Connection settings are available only from the setup page.");
}

function status(): SiteStatus {
  return { siteUrl, defaultSiteUrl: updates?.updateOrigin ?? "", error: connectionError };
}

async function showConnectionPage(): Promise<void> {
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    connectionPageUrl = new URL(MAIN_WINDOW_VITE_DEV_SERVER_URL).href;
    await window.loadURL(connectionPageUrl);
  } else {
    const file = path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`);
    connectionPageUrl = pathToFileURL(file).href;
    await window.loadFile(file);
  }
}

/** The Oryx web application names itself in its page; the backend API, or any other server, does not. */
async function isOryxSite(): Promise<boolean> {
  try {
    const name: unknown = await window.webContents.executeJavaScript(`document.querySelector('meta[name="application-name"]')?.getAttribute("content") ?? ""`);
    return name === "Oryx Live";
  } catch { return false; }
}

async function openSite(): Promise<void> {
  // Desktop releases are checked against the update source even before a server is connected.
  updates?.connect(siteUrl);
  if (!siteUrl) { await showConnectionPage(); return; }
  const minimum = await updates?.minimumForSite();
  if (minimum) {
    connectionError = `This web release needs desktop ${minimum} or newer. Update Oryx before opening it.`;
    await showConnectionPage(); await updates?.open(); return;
  }
  try {
    await window.loadURL(siteUrl);
    if (await isOryxSite()) { connectionError = ""; return; }
    connectionError = "That address answered, but it is not the Oryx web application. Enter the address the Oryx web application is served from, not the backend API address.";
  } catch {
    connectionError = "The server could not be opened. Check the web application address, network, and certificate if using HTTPS.";
  }
  await showConnectionPage();
}

/** Back to the setup page, with the saved address filled in, so another server can be entered. */
function changeServer(): void {
  connectionError = "";
  void showConnectionPage();
}

/**
 * Forgets the saved server after asking. The sign-in kept for it goes too, so the next person to connect
 * starts from the sign-in page.
 */
async function forgetServer(): Promise<void> {
  const answer = await dialog.showMessageBox(window, { type: "warning", buttons: ["Cancel", "Forget Server"], defaultId: 0, cancelId: 0,
    message: `Forget ${siteUrl}?`, detail: "You will be signed out of this server and asked for a server address again. Nothing on the server is changed." });
  if (answer.response !== 1) return;
  await rm(configPath(), { force: true });
  await vault.forget();
  await session.defaultSession.clearStorageData();
  siteUrl = "";
  updates?.connect("");
  connectionError = "";
  refreshMenu();
  await showConnectionPage();
}

/** The pages of the connected server only: the setup page is never something to go back to. */
const onSite = () => isSitePage(siteUrl, window.webContents.getURL());

function refreshMenu(): void {
  buildMenu({ siteUrl, companion: () => companion?.toggle(), reload: () => window.webContents.reload(),
    workspaceTabs: workspaceNavigationReady,
    newTab: () => { if (onSite() && workspaceNavigationReady) window.webContents.send("workspace:navigate", "new-tab"); },
    closeTab: () => { if (onSite() && workspaceNavigationReady) window.webContents.send("workspace:navigate", "close-tab"); },
    reconnect: () => reconnectSite(siteUrl, window.webContents, () => { void openSite(); }), changeServer, forgetServer: () => { void forgetServer(); },
    updates: () => { void updates?.open().catch((error: Error) => console.error(error.message)); },
    home: () => { if (onSite() && workspaceNavigationReady) window.webContents.send("workspace:navigate", "home"); else void openSite(); },
    back: () => { const history = window.webContents.navigationHistory; if (onSite() && workspaceNavigationReady) window.webContents.send("workspace:navigate", "back"); else if (onSite() && history.canGoBack()) history.goBack(); },
    forward: () => { const history = window.webContents.navigationHistory; if (onSite() && workspaceNavigationReady) window.webContents.send("workspace:navigate", "forward"); else if (onSite() && history.canGoForward()) history.goForward(); },
    print: () => { if (onSite()) window.webContents.print(); } });
}

async function createWindow(): Promise<void> {
  window = new BrowserWindow({
    width: 1366, height: 768, minWidth: 760, minHeight: 440,
    title: "Oryx Live Desktop", backgroundColor: "#151619",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      nodeIntegration: false, contextIsolation: true, sandbox: true, webSecurity: true,
    },
  });
  let closing = false;
  window.webContents.on("did-start-navigation", (_event, _url, inPlace, mainFrame) => {
    if (mainFrame && !inPlace) { workspaceNavigationReady = false; refreshMenu(); }
  });
  window.on("close", (event) => {
    if (closing || quitting) return;
    if (!quitting && companion?.canRunInBackground()) { event.preventDefault(); window.hide(); return; }
    event.preventDefault();
    void vault.flush().finally(() => { closing = true; window.close(); });
  });
  // The app never opens windows of its own. A web link meant for a new window (an attachment's "Open in browser")
  // goes to the system browser instead; any other kind of address is refused.
  window.webContents.setWindowOpenHandler(({ url }) => {
    try { if (["http:", "https:"].includes(new URL(url).protocol)) void shell.openExternal(url); } catch { /* not an address */ }
    return { action: "deny" };
  });
  window.webContents.on("will-navigate", (event, destination) => {
    let allowed = destination === connectionPageUrl;
    try { allowed ||= Boolean(siteUrl && new URL(destination).origin === siteUrl); }
    catch { allowed = false; }
    if (!allowed) event.preventDefault();
  });
  try {
    siteUrl = parseConnectionSiteUrl(await readFile(configPath(), "utf8"));
  } catch { siteUrl = ""; }
  updates = new DesktopUpdateRuntime(window, __dirname, {
    site: () => siteUrl, connection: () => connectionPageUrl,
    beforeInstall: async () => {
      const guard = 'window.dispatchEvent(new Event("beforeunload", { cancelable: true }))';
      const initiallyAllowed: boolean = await window.webContents.executeJavaScript(guard);
      if (!initiallyAllowed) return false;
      await vault.flush();
      const allowed: boolean = await window.webContents.executeJavaScript(guard);
      return allowed;
    },
    quit: () => { quitting = true; app.quit(); },
  });
  companion = new CompanionRuntime(window, __dirname, () => siteUrl);
  await companion.start();
  refreshMenu();
  await openSite();
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
app.on("second-instance", (_event, args) => {
  if (window && !window.isDestroyed()) { window.show(); window.focus(); updates?.updater.newLaunch(); }
  for (const arg of args) passwordResetLinks.receive(arg);
});
app.whenReady().then(async () => {
  // Windows registration belongs to NSIS, including silent installs and upgrades.
  // Unpacked test/portable copies must never take over the installed handler.
  if (app.isPackaged && process.platform !== "win32") app.setAsDefaultProtocolClient(passwordResetScheme);
  for (const arg of process.argv) passwordResetLinks.receive(arg);
  const desktopSession = session.defaultSession;
  desktopSession.setPermissionRequestHandler((contents, permission, callback, details) => {
    if (process.platform !== "win32" || contents !== window?.webContents) return callback(false);
    callback(allowWacomPermission(permission, siteUrl, contents.getURL(), details.requestingUrl, details.isMainFrame));
  });
  if (process.platform === "win32") {
    desktopSession.setPermissionCheckHandler((contents, permission, origin, details) => {
      if (permission !== "loopback-network") return defaultDesktopPermissionCheck(permission);
      return contents !== null && contents === window?.webContents
        && allowWacomPermission(permission, siteUrl, contents.getURL(), origin, details.isMainFrame);
    });
    // Chromium grants loopback access by origin. Restrict that page's network
    // destinations to Oryx and the vendor's exact local WebSocket.
    desktopSession.webRequest.onBeforeRequest((details, callback) => {
      const contents = window?.webContents;
      if (!contents || details.webContentsId !== contents.id || details.resourceType === "mainFrame"
        || !isWacomSignaturePage(siteUrl, contents.getURL())) return callback({});
      const topFrame = details.frame ? details.frame === contents.mainFrame : details.initiatorOrigin === siteUrl;
      return callback({ cancel: !allowSignaturePageRequest(siteUrl, details.url, details.resourceType, topFrame) });
    });
  }
  vault = createSessionVault(path.join(app.getPath("userData"), "session.bin"), osCipher);
  ipcMain.handle("session:load", (event): Promise<string | null> => vault.load(assertSitePage(event)));
  ipcMain.handle("workspace:subscribe", (event, enabled: boolean): void => {
    assertSitePage(event);
    if (typeof enabled !== "boolean") throw new Error("Invalid workspace subscription.");
    workspaceNavigationReady = enabled;
    refreshMenu();
  });
  ipcMain.handle("session:save", (event, token: unknown): Promise<void> => {
    const origin = assertSitePage(event);
    if (token !== null && typeof token !== "string") throw new Error("Invalid sign-in.");
    return vault.save(origin, token);
  });
  ipcMain.handle("site:get-status", (event): SiteStatus => {
    assertConnectionPage(event.senderFrame?.url ?? "");
    return status();
  });
  ipcMain.handle("site:set-url", async (event, value: string): Promise<SiteStatus> => {
    assertConnectionPage(event.senderFrame?.url ?? "");
    if (typeof value !== "string") throw new Error("Invalid server address.");
    const next = parseConnectionSiteUrl(value);
    // A sign-in belongs to one server; it is not carried to another.
    if (next !== siteUrl) await vault.forget();
    siteUrl = next;
    await writeFile(configPath(), siteUrl, { mode: 0o600 });
    connectionError = "";
    refreshMenu();
    setTimeout(() => { void openSite(); }, 100);
    return status();
  });
  await createWindow();
  passwordResetLinks.start();
  app.on("activate", () => { if (!window || window.isDestroyed()) void createWindow(); else { window.show(); window.focus(); } });
}).catch((error: Error) => { console.error(error); app.quit(); });
}

app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });

let quitting = false;
app.on("before-quit", (event) => {
  if (quitting || !vault) return;
  event.preventDefault();
  void vault.flush().finally(() => { quitting = true; app.quit(); });
});
