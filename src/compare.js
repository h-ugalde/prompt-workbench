import { measure } from "./tokens.js";

/** Compares two texts. `percent` is the change from A to B, or null when A is empty. */
export function compareTexts(a, b) {
  const first = measure(a);
  const second = measure(b);
  const delta = second.tokens - first.tokens;
  const percent = first.tokens === 0 ? null : Math.round((delta / first.tokens) * 1000) / 10;
  return { a: first, b: second, delta, percent };
}
