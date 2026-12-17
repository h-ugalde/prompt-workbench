import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { initApp } from "../src/app.js";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

/** Loads the real index.html in jsdom and starts the app. */
function setup(t, { language = "en-US" } = {}) {
  const dom = new JSDOM(html, { url: "https://example.test/", pretendToBeVisual: true });
  Object.defineProperty(dom.window.navigator, "language", { value: language, configurable: true });
  initApp({ window: dom.window });
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  const $ = (id) => doc.getElementById(id);
  const type = (id, value) => {
    $(id).value = value;
    $(id).dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  };
  const click = (id) => $(id).dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
  const pickStyle = (style) => {
    const radio = doc.querySelector(`input[name="style"][value="${style}"]`);
    radio.checked = true;
    radio.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
  };
  const openTab = (name) => doc.querySelector(`.tab[data-tab="${name}"]`).click();
  const libraryNames = () => [...doc.querySelectorAll("#library-list strong")].map((n) => n.textContent);
  return { dom, window: dom.window, doc, $, type, click, pickStyle, openTab, libraryNames };
}

test("starts on the builder with an empty prompt and three style rows", (t) => {
  const { $, doc } = setup(t);
  assert.equal($("prompt-output").value, "");
  assert.equal($("stat-tokens").textContent, "0");
  assert.equal(doc.querySelectorAll("#style-table tbody tr").length, 3);
  assert.equal($("panel-builder").hidden, false);
  assert.equal($("panel-compare").hidden, true);
  assert.equal($("library-empty").hidden, false);
});

test("typing a task builds the prompt live", (t) => {
  const { $, type } = setup(t);
  type("f-task", "Summarize this text");
  assert.equal($("prompt-output").value, "# Task\nSummarize this text");
  assert.notEqual($("stat-tokens").textContent, "0");
});

test("the example fills the form and compact is smaller than sections", (t) => {
  const { $, click, doc } = setup(t);
  click("btn-example");
  assert.match($("prompt-output").value, /^# Role\na senior Android developer/);
  const rows = [...doc.querySelectorAll("#style-table tbody tr")].map((r) => [...r.children].map((c) => c.textContent));
  const compact = rows.find((r) => r[0] === "Compact");
  assert.match(compact[2], /^-\d/); // fewer tokens than the Sections baseline
  assert.equal(rows.find((r) => r[0] === "Sections")[2], "baseline");
});

test("switching style re-renders the prompt", (t) => {
  const { $, click, pickStyle } = setup(t);
  click("btn-example");
  pickStyle("compact");
  assert.match($("prompt-output").value, /^ROLE: a senior Android developer/);
  pickStyle("prose");
  assert.match($("prompt-output").value, /^You are a senior Android developer\./);
});

test("clear empties the form", (t) => {
  const { $, click } = setup(t);
  click("btn-example");
  click("btn-clear");
  assert.equal($("prompt-output").value, "");
  assert.equal($("f-task").value, "");
});

test("saving needs a name, then lists the prompt in the library", (t) => {
  const { $, click, type, openTab, libraryNames } = setup(t);
  type("f-task", "Do a thing");
  click("btn-save");
  assert.equal($("save-status").textContent, "Enter a name first.");
  assert.ok($("save-status").classList.contains("error"));

  type("save-name", "My prompt");
  click("btn-save");
  assert.equal($("save-status").textContent, "Saved");
  openTab("library");
  assert.deepEqual(libraryNames(), ["My prompt"]);
  assert.equal($("library-empty").hidden, true);
});

test("saving under the same name updates instead of duplicating", (t) => {
  const { click, type, openTab, libraryNames, doc } = setup(t);
  type("f-task", "First");
  type("save-name", "Same");
  click("btn-save");
  type("f-task", "Second");
  type("save-name", "same");
  click("btn-save");
  openTab("library");
  assert.equal(libraryNames().length, 1);
  doc.querySelector("#library-list .btn:not(.danger)").click();
  assert.equal(doc.getElementById("f-task").value, "Second");
});

test("loading a saved prompt restores the form and style and returns to the builder", (t) => {
  const { $, click, type, pickStyle, openTab, doc } = setup(t);
  type("f-task", "Remember me");
  pickStyle("compact");
  type("save-name", "Saved one");
  click("btn-save");
  click("btn-clear");
  pickStyle("prose");
  openTab("library");
  doc.querySelector("#library-list .btn:not(.danger)").click();
  assert.equal($("f-task").value, "Remember me");
  assert.equal(doc.querySelector('input[name="style"]:checked').value, "compact");
  assert.equal($("panel-builder").hidden, false);
  assert.match($("prompt-output").value, /^TASK: Remember me/);
});

test("deleting removes the prompt", (t) => {
  const { click, type, openTab, libraryNames, doc } = setup(t);
  type("f-task", "x");
  type("save-name", "Temp");
  click("btn-save");
  openTab("library");
  doc.querySelector("#library-list .danger").click();
  assert.deepEqual(libraryNames(), []);
});

test("prompt names are shown as text, never as HTML", (t) => {
  const { click, type, openTab, doc, libraryNames } = setup(t);
  type("f-task", "x");
  type("save-name", "<img src=x onerror=alert(1)>");
  click("btn-save");
  openTab("library");
  assert.equal(doc.querySelectorAll("#library-list img").length, 0);
  assert.deepEqual(libraryNames(), ["<img src=x onerror=alert(1)>"]);
});

test("compare reports the token difference", (t) => {
  const { $, type, openTab } = setup(t);
  openTab("compare");
  assert.equal($("cmp-summary").textContent, "Write something in version A to see the difference.");
  type("cmp-a", "Please could you kindly write me a function that adds two numbers together");
  type("cmp-b", "Write a function that adds two numbers");
  assert.match($("cmp-summary").textContent, /^B uses \d+ fewer tokens \(\d+(\.\d)?% less\)\.$/);
  type("cmp-b", $("cmp-a").value + " and also multiplies them");
  assert.match($("cmp-summary").textContent, /^B uses \d+ more tokens/);
});

test("the builder prompt can be sent to compare as version A", (t) => {
  const { $, click, type, openTab } = setup(t);
  type("f-task", "Explain closures");
  openTab("compare");
  click("btn-cmp-from-builder");
  assert.equal($("cmp-a").value, "# Task\nExplain closures");
});

test("the language toggle switches every label and the page language", (t) => {
  const { $, click, doc } = setup(t);
  assert.equal($("lang-toggle").textContent, "ES");
  click("lang-toggle");
  assert.equal(doc.documentElement.lang, "es");
  assert.equal(doc.querySelector('[data-i18n="tab.library"]').textContent, "Biblioteca");
  assert.equal($("f-task").placeholder, "¿Qué debe hacer el modelo?");
  assert.equal($("lang-toggle").textContent, "EN");
  click("btn-example");
  assert.match($("prompt-output").value, /^# Rol\nun desarrollador Android senior/);
});

test("starts in Spanish when the browser language is Spanish", (t) => {
  const { doc } = setup(t, { language: "es-MX" });
  assert.equal(doc.documentElement.lang, "es");
  assert.equal(doc.querySelector('[data-i18n="btn.copy"]').textContent, "Copiar");
});

test("every data-i18n key used in the page exists in both languages", async () => {
  const { STRINGS } = await import("../src/i18n.js");
  const dom = new JSDOM(html);
  const keys = [...dom.window.document.querySelectorAll("[data-i18n],[data-i18n-placeholder]")].flatMap((el) => [
    el.dataset.i18n,
    el.dataset.i18nPlaceholder,
  ]).filter(Boolean);
  assert.ok(keys.length > 20);
  for (const key of keys) {
    assert.ok(key in STRINGS.en, `en is missing ${key}`);
    assert.ok(key in STRINGS.es, `es is missing ${key}`);
  }
  dom.window.close();
});

test("copy uses the clipboard and reports success or failure", async (t) => {
  const { $, window, click, type } = setup(t);
  let copied;
  Object.defineProperty(window.navigator, "clipboard", {
    value: { writeText: async (text) => (copied = text) },
    configurable: true,
  });
  type("f-task", "Copy me");
  click("btn-copy");
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(copied, "# Task\nCopy me");
  assert.equal($("copy-status").textContent, "Copied");

  Object.defineProperty(window.navigator, "clipboard", {
    value: { writeText: async () => Promise.reject(new Error("denied")) },
    configurable: true,
  });
  click("btn-copy");
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.match($("copy-status").textContent, /^Couldn't copy/);
  assert.ok($("copy-status").classList.contains("error"));
});

test("export downloads the library as JSON", async (t) => {
  const { $, window, click, type } = setup(t);
  type("f-task", "Exported task");
  type("save-name", "Exp");
  click("btn-save");

  let blob;
  let download;
  window.URL.createObjectURL = (b) => ((blob = b), "blob:fake");
  window.URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function () {
    download = this.download;
  };
  click("btn-export");

  assert.equal(download, "prompt-workbench-export.json");
  const text = await new Promise((resolve) => {
    const reader = new window.FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsText(blob);
  });
  const data = JSON.parse(text);
  assert.equal(data.app, "prompt-workbench");
  assert.equal(data.prompts[0].form.task, "Exported task");
});

test("import adds prompts from a file and rejects invalid files", async (t) => {
  const { $, window, libraryNames, openTab } = setup(t);
  const choose = async (content) => {
    const file = new window.File([content], "export.json", { type: "application/json" });
    Object.defineProperty($("import-file"), "files", { value: [file], configurable: true });
    $("import-file").dispatchEvent(new window.Event("change", { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 20));
  };
  const form = { role: "", context: "", task: "Imported", steps: "", constraints: "", output: "" };

  await choose(JSON.stringify({ prompts: [{ id: "a", name: "From file", form, style: "prose", updatedAt: 5 }] }));
  openTab("library");
  assert.deepEqual(libraryNames(), ["From file"]);
  assert.equal($("library-status").textContent, "Imported 1 prompts.");

  await choose("this is not json");
  assert.match($("library-status").textContent, /isn't a valid Prompt Workbench export/);
  assert.ok($("library-status").classList.contains("error"));
});

test("the app still works when localStorage is blocked", (t) => {
  const dom = new JSDOM(html, { url: "https://example.test/", pretendToBeVisual: true });
  Object.defineProperty(dom.window, "localStorage", {
    get() {
      throw new Error("SecurityError");
    },
  });
  initApp({ window: dom.window });
  t.after(() => dom.window.close());
  const doc = dom.window.document;
  doc.getElementById("f-task").value = "x";
  doc.getElementById("save-name").value = "Memory only";
  doc.getElementById("btn-save").click();
  assert.equal(doc.getElementById("save-status").textContent, "Saved");
});
