export const wacomSocket = "wss://localhost:9000/ws";

export function isWacomSignaturePage(origin: string, address: string): boolean {
  try {
    const page = new URL(address);
    return page.protocol === "https:" && page.origin === origin
      && !page.username && !page.password && /^\/settings\/signature\/?$/.test(page.pathname);
  } catch { return false; }
}

export function allowWacomPermission(
  permission: string, siteOrigin: string, pageUrl: string, requestingOrigin: string, mainFrame: boolean,
): boolean {
  return permission === "loopback-network" && mainFrame
    && requestingOrigin === siteOrigin && isWacomSignaturePage(siteOrigin, pageUrl);
}

export function allowSignaturePageRequest(
  siteOrigin: string, destination: string, resourceType: string, trustedTopFrame: boolean,
): boolean {
  try {
    const url = new URL(destination);
    if (url.href === wacomSocket && resourceType === "webSocket" && trustedTopFrame) return true;
    if (resourceType === "image" && /^data:image\/(png|jpeg|webp);base64,/.test(destination)) return true;
    const origin = url.protocol === "wss:" ? `https://${url.host}` : url.origin;
    return origin === siteOrigin && !url.username && !url.password;
  } catch { return false; }
}
