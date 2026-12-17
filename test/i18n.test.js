import test from "node:test";
import assert from "node:assert/strict";
import { STRINGS, createI18n, detectLanguage } from "../src/i18n.js";

const placeholders = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test("English and Spanish define exactly the same keys", () => {
  assert.deepEqual(Object.keys(STRINGS.es).sort(), Object.keys(STRINGS.en).sort());
});

test("every key uses the same placeholders in both languages", () => {
  for (const key of Object.keys(STRINGS.en)) {
    assert.deepEqual(placeholders(STRINGS.es[key]), placeholders(STRINGS.en[key]), key);
  }
});

test("no string is empty", () => {
  for (const lang of Object.keys(STRINGS)) {
    for (const [key, value] of Object.entries(STRINGS[lang])) assert.notEqual(value.trim(), "", `${lang}.${key}`);
  }
});

test("detects Spanish from the browser language", () => {
  assert.equal(detectLanguage({ language: "es-MX" }), "es");
  assert.equal(detectLanguage({ language: "en-US" }), "en");
  assert.equal(detectLanguage({ language: "fr" }), "en");
  assert.equal(detectLanguage(undefined), "en");
});

test("fills placeholders and falls back gracefully", () => {
  const i18n = createI18n("en");
  assert.equal(i18n.t("compare.fewer", { n: 5, p: 12.5 }), "B uses 5 fewer tokens (12.5% less).");
  assert.equal(i18n.t("compare.fewer", { n: 5 }), "B uses 5 fewer tokens ({p}% less).");
  assert.equal(i18n.t("no.such.key"), "no.such.key");
  i18n.setLang("es");
  assert.equal(i18n.t("btn.copy"), "Copiar");
  i18n.setLang("xx");
  assert.equal(i18n.lang, "es");
});
