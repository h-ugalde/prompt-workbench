// A rough token estimator. Real tokenizers differ by model, so treat the numbers as estimates.
// Heuristic: letters ~4 characters per token, digits ~3 per token, each symbol 1 token,
// plus one token per run of line breaks. Whitespace between words is free (it merges into the word).

const LETTER = "A-Za-zÀ-ÖØ-öø-ÿ";
const PIECES = new RegExp(`[${LETTER}]+|\\d+|[^\\s${LETTER}\\d]`, "gu");
const ALL_LETTERS = new RegExp(`^[${LETTER}]+$`, "u");
const ALL_DIGITS = /^\d+$/;

export function estimateTokens(text) {
  if (!text) return 0;
  let total = 0;
  for (const piece of text.match(PIECES) ?? []) {
    if (ALL_DIGITS.test(piece)) total += Math.ceil(piece.length / 3);
    else if (ALL_LETTERS.test(piece)) total += Math.ceil(piece.length / 4);
    else total += 1;
  }
  total += (text.match(/\n+/g) ?? []).length;
  return total;
}

export function countWords(text) {
  const trimmed = (text ?? "").trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

export function measure(text) {
  const value = text ?? "";
  return { tokens: estimateTokens(value), words: countWords(value), chars: value.length };
}
