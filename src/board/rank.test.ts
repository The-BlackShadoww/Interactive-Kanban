import { describe, expect, it } from "vitest";
import { byRank, uniqueRankBetween } from "./rank";

const nothingTaken = new Set<string>();

describe("uniqueRankBetween", () => {
  it("sorts between its neighbours", () => {
    const rank = uniqueRankBetween("a0", "a1", nothingTaken);
    expect("a0" < rank && rank < "a1").toBe(true);
  });

  it("works at either end and in an empty column", () => {
    expect(uniqueRankBetween(null, "a0", nothingTaken) < "a0").toBe(true);
    expect(uniqueRankBetween("a0", null, nothingTaken) > "a0").toBe(true);
    expect(uniqueRankBetween(null, null, nothingTaken)).toBeTruthy();
  });

  it("skips every rank that is taken and still lands in the gap", () => {
    const taken = new Set<string>();
    for (let round = 0; round < 200; round++) {
      const rank = uniqueRankBetween("a0", "a2", taken);
      expect(taken.has(rank)).toBe(false);
      expect("a0" < rank && rank < "a2").toBe(true);
      taken.add(rank);
    }
  });
});

describe("byRank", () => {
  it("uses character order, where capitals come before lowercase letters", () => {
    const ranks = ["a0", "Zz", "a1", "a0V"].map((rank) => ({ rank }));
    expect(ranks.sort(byRank).map(({ rank }) => rank)).toEqual(["Zz", "a0", "a0V", "a1"]);
  });
});
