// Turns a structured requirement into a prompt, in three styles, so their size can be compared.

export const STYLES = ["prose", "sections", "compact"];

// The generated prompt follows the interface language, so a Spanish prompt has Spanish headings.
const PHRASES = {
  en: {
    role: "Role", context: "Context", task: "Task", steps: "Steps", constraints: "Constraints", output: "Output format",
    you: "You are", yourTask: "Your task:", followSteps: "Follow these steps in order:", rules: "Constraints:", respond: "Respond with",
    cRole: "ROLE", cContext: "CONTEXT", cTask: "TASK", cDo: "DO", cRules: "RULES", cReturn: "RETURN",
  },
  es: {
    role: "Rol", context: "Contexto", task: "Tarea", steps: "Pasos", constraints: "Restricciones", output: "Formato de salida",
    you: "Eres", yourTask: "Tu tarea:", followSteps: "Sigue estos pasos en orden:", rules: "Restricciones:", respond: "Responde con",
    cRole: "ROL", cContext: "CONTEXTO", cTask: "TAREA", cDo: "HACER", cRules: "REGLAS", cReturn: "DEVOLVER",
  },
};

/** Splits a textarea into items and strips bullets and numbering ("- ", "1. ", "2) "). */
export function splitLines(text) {
  return (text ?? "")
    .split("\n")
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim())
    .filter((line) => line !== "");
}

function clean(form) {
  return {
    role: (form.role ?? "").trim(),
    context: (form.context ?? "").trim(),
    task: (form.task ?? "").trim(),
    steps: splitLines(form.steps),
    constraints: splitLines(form.constraints),
    output: (form.output ?? "").trim(),
  };
}

const sentence = (text) => (/[.!?:]$/.test(text) ? text : `${text}.`);

function prose(f, p) {
  const parts = [];
  if (f.role) parts.push(sentence(`${p.you} ${f.role}`));
  if (f.context) parts.push(sentence(f.context));
  if (f.task) parts.push(sentence(`${p.yourTask} ${f.task}`));
  if (f.steps.length) {
    parts.push(`${p.followSteps} ${f.steps.map((s, i) => `${i + 1}) ${s}`).join("; ")}.`);
  }
  if (f.constraints.length) parts.push(`${p.rules} ${f.constraints.join("; ")}.`);
  if (f.output) parts.push(sentence(`${p.respond} ${f.output}`));
  return parts.join(" ");
}

function sections(f, p) {
  const blocks = [];
  if (f.role) blocks.push(`# ${p.role}\n${f.role}`);
  if (f.context) blocks.push(`# ${p.context}\n${f.context}`);
  if (f.task) blocks.push(`# ${p.task}\n${f.task}`);
  if (f.steps.length) blocks.push(`# ${p.steps}\n${f.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}`);
  if (f.constraints.length) blocks.push(`# ${p.constraints}\n${f.constraints.map((c) => `- ${c}`).join("\n")}`);
  if (f.output) blocks.push(`# ${p.output}\n${f.output}`);
  return blocks.join("\n\n");
}

function compact(f, p) {
  const lines = [];
  if (f.role) lines.push(`${p.cRole}: ${f.role}`);
  if (f.context) lines.push(`${p.cContext}: ${f.context}`);
  if (f.task) lines.push(`${p.cTask}: ${f.task}`);
  if (f.steps.length) lines.push(`${p.cDo}:`, ...f.steps.map((s, i) => `  ${i + 1}. ${s}`));
  if (f.constraints.length) lines.push(`${p.cRules}:`, ...f.constraints.map((c) => `  - ${c}`));
  if (f.output) lines.push(`${p.cReturn}: ${f.output}`);
  return lines.join("\n");
}

const RENDERERS = { prose, sections, compact };

export function buildPrompt(form, style, lang = "en") {
  const render = RENDERERS[style];
  if (!render) throw new Error(`Unknown prompt style: ${style}`);
  return render(clean(form), PHRASES[lang] ?? PHRASES.en);
}

export function buildAll(form, lang = "en") {
  return Object.fromEntries(STYLES.map((style) => [style, buildPrompt(form, style, lang)]));
}
