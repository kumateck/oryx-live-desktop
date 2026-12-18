import { expect, it } from "vitest";
import { addMissingColons, findBareNames } from "./bare-names";

it("finds a variable written without its colon", () => {
  expect(findBareNames("(:wtbg-:wtag)/wtbg")).toEqual(["wtbg"]);
});

it("accepts a formula whose names all have colons", () => {
  expect(findBareNames("(:wtbg-:wtag)/:wtbg")).toEqual([]);
  expect(findBareNames(":a*1e5+2.5E-3")).toEqual([]);
});

it("adds the missing colon only to the named words", () => {
  expect(addMissingColons("(:wtbg-:wtag)/wtbg", ["wtbg"])).toBe("(:wtbg-:wtag)/:wtbg");
  expect(addMissingColons("wtbg+wtag*:wtbg", ["wtbg"])).toBe(":wtbg+wtag*:wtbg");
});
