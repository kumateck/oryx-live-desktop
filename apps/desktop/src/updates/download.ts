import { createHash, randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, open, readdir, rename, rm, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { InstallerRelease } from "./manifest.ts";

export async function validInstaller(file: string, release: InstallerRelease): Promise<boolean> {
  try {
    const info = await stat(file);
    if (!info.isFile() || info.size !== release.size) return false;
    const hash = createHash("sha512");
    for await (const chunk of createReadStream(file)) hash.update(chunk);
    return hash.digest("hex") === release.sha512;
  } catch { return false; }
}
/** A dropped connection, as opposed to a wrong answer: the download can go on from where it stopped. */
class Interrupted extends Error {}
const pauses = [1_000, 3_000, 10_000, 30_000];
const pause = (milliseconds: number, signal: AbortSignal) => new Promise<void>((resolve) => {
  const done = () => { clearTimeout(timer); signal.removeEventListener("abort", done); resolve(); };
  const timer = setTimeout(done, milliseconds);
  signal.addEventListener("abort", done, { once: true });
});

/**
 * Downloads to a private partial file and commits it only when its signed size and digest match. The installer is large, so a
 * dropped connection is retried and continues from the bytes already saved; it fails after five drops in a row with nothing new.
 */
export async function downloadInstaller(url: string, file: string, release: InstallerRelease, signal: AbortSignal, progress: (received: number) => void, fetcher: typeof fetch = fetch, wait = pause): Promise<void> {
  const temporary = `${file}.${randomUUID()}.partial`;
  await mkdir(dirname(file), { recursive: true, mode: 0o700 });
  await rm(temporary, { force: true });
  try {
    const output = await open(temporary, "wx", 0o600);
    let hash = createHash("sha512"); let received = 0;
    const attempt = async () => {
      const response = await fetcher(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(30 * 60_000)]), redirect: "error", credentials: "omit",
        ...(received ? { headers: { Range: `bytes=${String(received)}-` } } : {}) }).catch(() => { throw new Interrupted(); });
      if (!response.ok || !response.body) throw new Error(`Installer download returned HTTP ${response.status}`);
      if (response.status === 206) {
        if (response.headers.get("content-range") !== `bytes ${String(received)}-${String(release.size - 1)}/${String(release.size)}`) throw new Error("Installer download resumed at the wrong place");
      } else if (received) {
        // The server sent the whole file again.
        await output.truncate(0); hash = createHash("sha512"); received = 0;
      }
      const length = response.headers.get("content-length");
      if (length !== null && Number(length) !== release.size - received) throw new Error("Installer download size does not match its signed release");
      const reader = response.body.getReader();
      try {
        while (true) {
          const next = await reader.read().catch(() => { throw new Interrupted(); });
          if (next.done) break;
          if (signal.aborted) throw new Error("Download cancelled");
          if (received + next.value.length > release.size) throw new Error("Installer download exceeded its signed size");
          await output.write(next.value, 0, next.value.length, received);
          received += next.value.length; hash.update(next.value); progress(received);
        }
      } finally { await reader.cancel().catch(() => {}); }
    };
    try {
      let furthest = 0; let drops = 0;
      while (true) {
        try { await attempt(); break; }
        catch (error) {
          signal.throwIfAborted();
          if (!(error instanceof Interrupted)) throw error;
          if (received > furthest) { furthest = received; drops = 0; }
          const delay = pauses[drops++];
          if (delay === undefined) throw new Error("The connection dropped while downloading the update. Check the network, then try again.");
          await wait(delay, signal);
          signal.throwIfAborted();
        }
      }
      if (received !== release.size || hash.digest("hex") !== release.sha512) throw new Error("Installer download failed integrity verification");
      await output.sync();
    } finally { await output.close(); }
    signal.throwIfAborted();
    await rm(file, { force: true });
    await rename(temporary, file);
  } finally { await rm(temporary, { force: true }); }
}

export async function clearInterruptedDownloads(cache: string): Promise<void> {
  try {
    for (const entry of await readdir(cache, { withFileTypes: true })) {
      if (entry.isFile() && /^[a-z0-9.-]+\.partial$/.test(entry.name)) await rm(join(cache, entry.name), { force: true });
    }
  } catch { /* A missing cache is normal on first launch. */ }
}
