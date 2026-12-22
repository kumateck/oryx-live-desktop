/** Only server signature paths are requested. A legacy HTTP host is never followed. Some reads give the stored file name alone. */
export function signaturePath(value: string | null | undefined): string | null {
  if (!value) return null;
  if (/^[a-z0-9_-]+\.(?:png|jpe?g|webp)$/i.test(value)) return `/api/v1/file/signature/${value}`;
  try {
    const url = new URL(value, "https://oryx.invalid");
    if (!/^\/api\/v1\/file\/signature\/[a-z0-9_-]+\.(?:png|jpe?g|webp)$/i.test(url.pathname)) return null;
    return url.pathname;
  } catch { return null; }
}
