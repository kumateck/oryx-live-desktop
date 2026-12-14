interface Read<T> { data?: T | undefined; isSuccess: boolean; isError: boolean; startedTimeStamp?: number | undefined }

const pause = 50;
const patience = 20_000;

/**
 * Reads a record back after it was saved. Asking again while a read is already under way answers with that read, or with the record
 * already held, and both can be from before the save, as when the window has just come into focus. Such an answer is the old record,
 * so this waits for one that shows the save. Returns null when the saved record could not be read.
 */
export async function readAfterSave<T>(refetch: () => Promise<Read<T>>, isSaved: (record: T) => boolean, wait = patience): Promise<T | null> {
  const saved = Date.now();
  while (Date.now() - saved <= wait) {
    // Asking throws once the page has been left, and then nobody is waiting for the answer.
    let read: Read<T>;
    try { read = await refetch(); } catch { return null; }
    if (read.isError) return null;
    if (read.isSuccess && read.data !== undefined && (isSaved(read.data) || (read.startedTimeStamp ?? 0) >= saved)) return read.data;
    await new Promise((done) => { setTimeout(done, pause); });
  }
  return null;
}
