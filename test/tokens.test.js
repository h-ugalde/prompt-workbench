import test from "node:test";
import assert from "node:assert/strict";
import { estimateTokens, countWords, measure } from "../src/tokens.js";

test("empty input is zero tokens", () => {
  assert.equal(estimateTokens(""), 0);
  assert.equal(estimateTokens(undefined), 0);
});

test("short words cost one token each, long words more", () => {
  assert.equal(estimateTokens("cat"), 1);
  assert.equal(estimateTokens("hello world"), 4); // 5 letters -> 2, 5 letters -> 2
  assert.equal(estimateTokens("internationalization"), 5); // 20 letters / 4
});

test("digits cost about one token per three", () => {
  assert.equal(estimateTokens("2026"), 2);
  assert.equal(estimateTokens("123"), 1);
});

test("each symbol is one token", () => {
  assert.equal(estimateTokens("a, b."), 4); // a , b .
  assert.equal(estimateTokens("{}"), 2);
});

test("a run of line breaks adds one token", () => {
  assert.equal(estimateTokens("a\n\n\nb"), 3);
  assert.equal(estimateTokens("a\nb\nc"), 5);
});

test("accented letters are treated as letters", () => {
  assert.equal(estimateTokens("canción"), 2); // 7 letters / 4
  assert.equal(estimateTokens("niño"), 1);
});

test("more text never means fewer tokens", () => {
  const base = "Write a function that parses a date.";
  assert.ok(estimateTokens(base + " Add tests.") > estimateTokens(base));
});

test("countWords ignores extra whitespace", () => {
  assert.equal(countWords("  one   two\nthree "), 3);
  assert.equal(countWords("   "), 0);
});

test("measure returns tokens, words and characters", () => {
  assert.deepEqual(measure("hello world"), { tokens: 4, words: 2, chars: 11 });
});
