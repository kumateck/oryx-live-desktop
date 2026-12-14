import { expect, it, vi } from "vitest";
import { readAfterSave } from "./read-after-save";

const read = (hash: string, startedTimeStamp: number, isSuccess = true) => ({ data: { hash }, isSuccess, isError: false, startedTimeStamp });
const changed = (record: { hash: string }) => record.hash !== "old";

it("takes the first answer that shows the save", async () => {
  const refetch = vi.fn().mockResolvedValue(read("new", 0));
  expect(await readAfterSave(refetch, changed)).toEqual({ hash: "new" });
  expect(refetch).toHaveBeenCalledTimes(1);
});

it("asks again when the answer was already on its way before the save, or a newer one is still coming", async () => {
  const refetch = vi.fn().mockResolvedValueOnce(read("old", 0)).mockResolvedValueOnce(read("old", Date.now() + 1000, false)).mockResolvedValueOnce(read("new", 0));
  expect(await readAfterSave(refetch, changed)).toEqual({ hash: "new" });
});

it("accepts an unchanged record that was read after the save, as when only the title changed", async () => {
  expect(await readAfterSave(vi.fn().mockResolvedValue(read("old", Date.now() + 1000)), changed)).toEqual({ hash: "old" });
});

it("never hands back an old record when the read fails or stays old", async () => {
  expect(await readAfterSave(vi.fn().mockResolvedValue({ ...read("old", 0), isSuccess: false, isError: true }), changed)).toBeNull();
  expect(await readAfterSave(vi.fn().mockResolvedValue(read("old", 0)), changed, 120)).toBeNull();
});

it("gives up quietly when the page was left while it waited", async () => {
  expect(await readAfterSave(() => { throw new Error("not started"); }, changed)).toBeNull();
});
