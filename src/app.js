import { buildPrompt, STYLES } from "./builder.js";
import { measure } from "./tokens.js";
import { compareTexts } from "./compare.js";
import { PromptLibrary, LibraryError } from "./storage.js";
import { createI18n, detectLanguage } from "./i18n.js";

const FORM_FIELDS = ["role", "context", "task", "steps", "constraints", "output"];

/** localStorage can be blocked (private mode, strict settings). Fall back to memory so the app still works. */
function pickStorage(window) {
  try {
    const probe = "__pw_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    const data = new Map();
    return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  }
}

export function initApp({ window }) {
  const doc = window.document;
  const $ = (id) => doc.getElementById(id);
  const i18n = createI18n(detectLanguage(window.navigator));
  const t = (key, params) => i18n.t(key, params);
  const library = new PromptLibrary(pickStorage(window), {
    makeId: () => window.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(16).slice(2)}`,
  });

  const timers = new Map();
  function setStatus(element, text, { error = false } = {}) {
    element.textContent = text;
    element.classList.toggle("error", error);
    window.clearTimeout(timers.get(element));
    if (text) timers.set(element, window.setTimeout(() => (element.textContent = ""), 3500));
  }

  // ---- builder ------------------------------------------------------------------------------

  const readForm = () => Object.fromEntries(FORM_FIELDS.map((field) => [field, $(`f-${field}`).value]));
  const writeForm = (form) => FORM_FIELDS.forEach((field) => ($(`f-${field}`).value = form[field] ?? ""));
  const selectedStyle = () => doc.querySelector('input[name="style"]:checked').value;
  const currentPrompt = () => buildPrompt(readForm(), selectedStyle(), i18n.lang);

  function formatPercent(value) {
    if (value === null) return "–";
    const rounded = Math.round(value * 10) / 10;
    return `${rounded > 0 ? "+" : ""}${rounded}%`;
  }

  function renderBuilder() {
    const form = readForm();
    const prompt = buildPrompt(form, selectedStyle(), i18n.lang);
    $("prompt-output").value = prompt;
    const stats = measure(prompt);
    $("stat-tokens").textContent = stats.tokens;
    $("stat-words").textContent = stats.words;
    $("stat-chars").textContent = stats.chars;

    const baseline = measure(buildPrompt(form, "sections", i18n.lang)).tokens;
    const body = $("style-table").querySelector("tbody");
    body.replaceChildren();
    for (const style of STYLES) {
      const tokens = measure(buildPrompt(form, style, i18n.lang)).tokens;
      const row = doc.createElement("tr");
      const name = doc.createElement("th");
      name.scope = "row";
      name.textContent = t(`style.${style}`);
      const count = doc.createElement("td");
      count.className = "num";
      count.textContent = tokens;
      const vs = doc.createElement("td");
      vs.className = "num";
      if (style === "sections") vs.textContent = t("styles.baseline");
      else vs.textContent = baseline === 0 ? "–" : formatPercent(((tokens - baseline) / baseline) * 100);
      row.append(name, count, vs);
      body.append(row);
    }
  }

  async function copyPrompt() {
    const status = $("copy-status");
    try {
      await window.navigator.clipboard.writeText($("prompt-output").value);
      setStatus(status, t("copy.done"));
    } catch {
      setStatus(status, t("copy.failed"), { error: true });
    }
  }

  function savePrompt() {
    const status = $("save-status");
    const name = $("save-name").value.trim();
    if (name === "") return setStatus(status, t("save.nameRequired"), { error: true });
    try {
      const existing = library.list().find((entry) => entry.name.toLowerCase() === name.toLowerCase());
      library.save({ id: existing?.id, name, form: readForm(), style: selectedStyle() });
      setStatus(status, t("save.done"));
      renderLibrary();
    } catch {
      setStatus(status, t("err.storage"), { error: true });
    }
  }

  // ---- compare ------------------------------------------------------------------------------

  function renderCompare() {
    const result = compareTexts($("cmp-a").value, $("cmp-b").value);
    const body = $("cmp-table").querySelector("tbody");
    body.replaceChildren();
    for (const [labelKey, field] of [["stat.tokens", "tokens"], ["stat.words", "words"], ["stat.chars", "chars"]]) {
      const row = doc.createElement("tr");
      const label = doc.createElement("th");
      label.scope = "row";
      label.textContent = t(labelKey);
      const a = doc.createElement("td");
      a.className = "num";
      a.textContent = result.a[field];
      const b = doc.createElement("td");
      b.className = "num";
      b.textContent = result.b[field];
      row.append(label, a, b);
      body.append(row);
    }

    let summary;
    if (result.a.tokens === 0) summary = t("compare.noBase");
    else if (result.delta < 0) summary = t("compare.fewer", { n: -result.delta, p: Math.abs(result.percent) });
    else if (result.delta > 0) summary = t("compare.more", { n: result.delta, p: result.percent });
    else summary = t("compare.same");
    $("cmp-summary").textContent = summary;
  }

  // ---- library ------------------------------------------------------------------------------

  function renderLibrary() {
    const entries = library.list();
    const list = $("library-list");
    list.replaceChildren();
    $("library-empty").hidden = entries.length > 0;
    const locale = i18n.lang === "es" ? "es-MX" : "en-US";

    for (const entry of entries) {
      const item = doc.createElement("li");
      const meta = doc.createElement("div");
      meta.className = "meta";
      const title = doc.createElement("strong");
      title.textContent = entry.name;
      const when = doc.createElement("small");
      when.textContent = t("library.updated", {
        date: new Date(entry.updatedAt).toLocaleDateString(locale, { dateStyle: "medium" }),
      });
      meta.append(title, when);

      const actions = doc.createElement("div");
      actions.className = "actions";
      const load = doc.createElement("button");
      load.type = "button";
      load.className = "btn small";
      load.textContent = t("btn.load");
      load.addEventListener("click", () => {
        writeForm(entry.form);
        const radio = doc.querySelector(`input[name="style"][value="${entry.style}"]`);
        if (radio) radio.checked = true;
        $("save-name").value = entry.name;
        renderBuilder();
        showTab("builder");
        setStatus($("save-status"), t("library.loaded", { name: entry.name }));
      });
      const remove = doc.createElement("button");
      remove.type = "button";
      remove.className = "btn small danger";
      remove.textContent = t("btn.delete");
      remove.addEventListener("click", () => {
        try {
          library.remove(entry.id);
          setStatus($("library-status"), t("library.deleted"));
        } catch {
          setStatus($("library-status"), t("err.storage"), { error: true });
        }
        renderLibrary();
      });
      actions.append(load, remove);
      item.append(meta, actions);
      list.append(item);
    }
  }

  function exportLibrary() {
    const blob = new window.Blob([library.exportJson()], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const link = doc.createElement("a");
    link.href = url;
    link.download = "prompt-workbench-export.json";
    doc.body.append(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }

  function readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new window.FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }

  async function importLibrary(event) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    const status = $("library-status");
    try {
      const { imported, skipped } = library.importJson(await readFile(file));
      setStatus(status, skipped > 0 ? t("library.importedSkipped", { n: imported, s: skipped }) : t("library.imported", { n: imported }));
      renderLibrary();
    } catch (error) {
      const invalid = error instanceof LibraryError && error.message === "invalid-file";
      setStatus(status, t(invalid ? "err.invalidFile" : "err.storage"), { error: true });
    } finally {
      input.value = ""; // allow importing the same file again
    }
  }

  // ---- tabs and language --------------------------------------------------------------------

  function showTab(name) {
    for (const tab of doc.querySelectorAll(".tab")) tab.setAttribute("aria-selected", String(tab.dataset.tab === name));
    for (const panel of doc.querySelectorAll(".panel")) panel.hidden = panel.id !== `panel-${name}`;
    if (name === "library") renderLibrary();
    if (name === "compare") renderCompare();
  }

  function applyLanguage() {
    doc.documentElement.lang = i18n.lang;
    for (const element of doc.querySelectorAll("[data-i18n]")) element.textContent = t(element.dataset.i18n);
    for (const element of doc.querySelectorAll("[data-i18n-placeholder]")) {
      element.placeholder = t(element.dataset.i18nPlaceholder);
    }
    const other = i18n.lang === "en" ? "es" : "en";
    const toggle = $("lang-toggle");
    toggle.textContent = other.toUpperCase();
    toggle.setAttribute("aria-label", t("lang.switchTo"));
    renderBuilder();
    renderCompare();
    renderLibrary();
  }

  // ---- wiring -------------------------------------------------------------------------------

  $("builder-form").addEventListener("submit", (event) => event.preventDefault());
  $("builder-form").addEventListener("input", renderBuilder);
  for (const radio of doc.querySelectorAll('input[name="style"]')) radio.addEventListener("change", renderBuilder);
  $("btn-example").addEventListener("click", () => {
    writeForm(Object.fromEntries(FORM_FIELDS.map((field) => [field, t(`example.${field}`)])));
    renderBuilder();
  });
  $("btn-clear").addEventListener("click", () => {
    writeForm({});
    renderBuilder();
  });
  $("btn-copy").addEventListener("click", copyPrompt);
  $("btn-save").addEventListener("click", savePrompt);

  $("cmp-a").addEventListener("input", renderCompare);
  $("cmp-b").addEventListener("input", renderCompare);
  $("btn-cmp-from-builder").addEventListener("click", () => {
    $("cmp-a").value = currentPrompt();
    renderCompare();
  });

  $("btn-export").addEventListener("click", exportLibrary);
  $("btn-import").addEventListener("click", () => $("import-file").click());
  $("import-file").addEventListener("change", importLibrary);

  for (const tab of doc.querySelectorAll(".tab")) tab.addEventListener("click", () => showTab(tab.dataset.tab));
  $("lang-toggle").addEventListener("click", () => {
    i18n.setLang(i18n.lang === "en" ? "es" : "en");
    applyLanguage();
  });

  applyLanguage();
  return { i18n, library };
}
