import test from "node:test";
import assert from "node:assert/strict";
import { buildPrompt, buildAll, splitLines, STYLES } from "../src/builder.js";
import { estimateTokens } from "../src/tokens.js";

const form = {
  role: "a senior Android developer",
  context: "I am building an expense tracker.",
  task: "Add a monthly summary screen",
  steps: "Read the DAO\n- Add a query\n3. Write tests",
  constraints: "* Use Room\nKeep it short",
  output: "code blocks",
};

test("splitLines strips bullets and numbering and drops blanks", () => {
  assert.deepEqual(splitLines("- a\n\n2) b\n  * c\n3. d"), ["a", "b", "c", "d"]);
  assert.deepEqual(splitLines(""), []);
});

test("sections style", () => {
  assert.equal(
    buildPrompt(form, "sections"),
    [
      "# Role\na senior Android developer",
      "# Context\nI am building an expense tracker.",
      "# Task\nAdd a monthly summary screen",
      "# Steps\n1. Read the DAO\n2. Add a query\n3. Write tests",
      "# Constraints\n- Use Room\n- Keep it short",
      "# Output format\ncode blocks",
    ].join("\n\n"),
  );
});

test("compact style", () => {
  assert.equal(
    buildPrompt(form, "compact"),
    [
      "ROLE: a senior Android developer",
      "CONTEXT: I am building an expense tracker.",
      "TASK: Add a monthly summary screen",
      "DO:",
      "  1. Read the DAO",
      "  2. Add a query",
      "  3. Write tests",
      "RULES:",
      "  - Use Room",
      "  - Keep it short",
      "RETURN: code blocks",
    ].join("\n"),
  );
});

test("prose style reads as sentences", () => {
  assert.equal(
    buildPrompt(form, "prose"),
    "You are a senior Android developer. I am building an expense tracker. " +
      "Your task: Add a monthly summary screen. " +
      "Follow these steps in order: 1) Read the DAO; 2) Add a query; 3) Write tests. " +
      "Constraints: Use Room; Keep it short. Respond with code blocks.",
  );
});

test("empty fields are left out of every style", () => {
  const minimal = { task: "Summarize this text" };
  assert.equal(buildPrompt(minimal, "sections"), "# Task\nSummarize this text");
  assert.equal(buildPrompt(minimal, "compact"), "TASK: Summarize this text");
  assert.equal(buildPrompt(minimal, "prose"), "Your task: Summarize this text.");
  assert.equal(buildPrompt({}, "sections"), "");
});

test("an unknown style is an error", () => {
  assert.throws(() => buildPrompt(form, "poetry"), /Unknown prompt style/);
});

test("buildAll renders every style, and compact is the smallest for this input", () => {
  const all = buildAll(form);
  assert.deepEqual(Object.keys(all), STYLES);
  assert.ok(estimateTokens(all.compact) < estimateTokens(all.sections));
});

test("Spanish prompts use Spanish headings and connectors", () => {
  assert.match(buildPrompt(form, "sections", "es"), /^# Rol\na senior Android developer\n\n# Contexto\n/);
  assert.match(buildPrompt(form, "sections", "es"), /# Pasos\n1\. Read the DAO/);
  assert.match(buildPrompt(form, "sections", "es"), /# Formato de salida\ncode blocks$/);
  assert.match(buildPrompt(form, "compact", "es"), /^ROL: a senior Android developer\nCONTEXTO: /);
  assert.match(buildPrompt(form, "compact", "es"), /\nHACER:\n {2}1\. Read the DAO\n[\s\S]*\nREGLAS:\n {2}- Use Room\n[\s\S]*\nDEVOLVER: code blocks$/);
  assert.equal(
    buildPrompt({ role: "un asistente", task: "Resume el texto", steps: "Lee\nResume", constraints: "Sé breve", output: "una lista" }, "prose", "es"),
    "Eres un asistente. Tu tarea: Resume el texto. Sigue estos pasos en orden: 1) Lee; 2) Resume. Restricciones: Sé breve. Responde con una lista.",
  );
});

test("an unknown language falls back to English", () => {
  assert.equal(buildPrompt({ task: "x" }, "sections", "fr"), "# Task\nx");
});
