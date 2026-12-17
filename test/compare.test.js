import test from "node:test";
import assert from "node:assert/strict";
import { compareTexts } from "../src/compare.js";

test("reports the change from A to B", () => {
  const result = compareTexts("one two three four five six seven eight", "one two three four");
  assert.equal(result.a.words, 8);
  assert.equal(result.b.words, 4);
  assert.equal(result.delta, result.b.tokens - result.a.tokens);
  assert.ok(result.delta < 0);
  assert.ok(result.percent < 0);
});

test("percent is rounded to one decimal", () => {
  // 3 tokens -> 4 tokens is +33.3%
  assert.equal(compareTexts("aaaa bbbb cccc", "aaaa bbbb cccc dddd").percent, 33.3);
});

test("percent is null when A is empty", () => {
  assert.equal(compareTexts("", "something").percent, null);
});

test("identical texts have zero change", () => {
  const result = compareTexts("same text", "same text");
  assert.equal(result.delta, 0);
  assert.equal(result.percent, 0);
});
