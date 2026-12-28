import { expect, test } from "bun:test";
import { formatLag, indexerLagMinutes, indexerState } from "./lag";

test("unknown versions give null", () => {
  expect(indexerLagMinutes(undefined, 1)).toBeNull();
  expect(indexerLagMinutes(1, null)).toBeNull();
});

test("caught up and ahead-of-chain give zero", () => {
  expect(indexerLagMinutes(1000, 1000)).toBe(0);
  expect(indexerLagMinutes(1000, 2000)).toBe(0);
});

test("converts versions behind to minutes", () => {
  expect(indexerLagMinutes(185 * 60 * 10, 0)).toBe(10);
});

test("a failed health check means down, even with a cached version", () => {
  expect(indexerState(true, 1000, 1000)).toEqual({ kind: "down" });
});

test("delayed only past the notice threshold", () => {
  expect(indexerState(false, 0, 185 * 60 * 14)).toEqual({ kind: "live" });
  expect(indexerState(false, 0, 185 * 60 * 15)).toEqual({ kind: "delayed", minutes: 15 });
});

test("an unreachable chain does not mark the indexer down", () => {
  expect(indexerState(false, 1000, undefined)).toEqual({ kind: "live" });
});

test("formats lag in the largest sensible unit", () => {
  expect(formatLag(15)).toBe("15 minutes");
  expect(formatLag(60)).toBe("1 hour");
  expect(formatLag(14_400)).toBe("10 days");
});
