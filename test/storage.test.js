import test from "node:test";
import assert from "node:assert/strict";
import { PromptLibrary, LibraryError } from "../src/storage.js";

class FakeStorage {
  constructor() {
    this.data = new Map();
    this.broken = false;
  }
  getItem(key) {
    return this.data.has(key) ? this.data.get(key) : null;
  }
  setItem(key, value) {
    if (this.broken) throw new Error("quota");
    this.data.set(key, value);
  }
}

const form = { role: "r", context: "c", task: "t", steps: "s", constraints: "k", output: "o" };

function library(storage = new FakeStorage()) {
  let clock = 1000;
  let n = 0;
  return new PromptLibrary(storage, { now: () => clock++, makeId: () => `id-${++n}` });
}

test("starts empty", () => {
  assert.deepEqual(library().list(), []);
});

test("saves, lists newest first, and trims the name", () => {
  const lib = library();
  lib.save({ name: "  First  ", form, style: "prose" });
  lib.save({ name: "Second", form, style: "compact" });
  const names = lib.list().map((e) => e.name);
  assert.deepEqual(names, ["Second", "First"]);
});

test("saving with an existing id updates instead of duplicating", () => {
  const lib = library();
  const saved = lib.save({ name: "A", form, style: "prose" });
  lib.save({ id: saved.id, name: "A v2", form: { ...form, task: "new" }, style: "prose" });
  const list = lib.list();
  assert.equal(list.length, 1);
  assert.equal(list[0].name, "A v2");
  assert.equal(list[0].form.task, "new");
});

test("a name is required", () => {
  assert.throws(() => library().save({ name: "   ", form, style: "prose" }), (e) => e instanceof LibraryError && e.message === "name-required");
});

test("removes an entry", () => {
  const lib = library();
  const a = lib.save({ name: "A", form, style: "prose" });
  lib.save({ name: "B", form, style: "prose" });
  lib.remove(a.id);
  assert.deepEqual(lib.list().map((e) => e.name), ["B"]);
});

test("export then import into a fresh library round-trips", () => {
  const source = library();
  source.save({ name: "A", form, style: "prose" });
  source.save({ name: "B", form, style: "sections" });
  const target = library();
  assert.deepEqual(target.importJson(source.exportJson()), { imported: 2, skipped: 0 });
  assert.deepEqual(target.list().map((e) => e.name).sort(), ["A", "B"]);
});

test("import replaces entries with the same id and keeps the rest", () => {
  const lib = library();
  const a = lib.save({ name: "Old", form, style: "prose" });
  lib.save({ name: "Keep", form, style: "prose" });
  const file = JSON.stringify({ prompts: [{ ...a, name: "New" }] });
  lib.importJson(file);
  assert.deepEqual(lib.list().map((e) => e.name).sort(), ["Keep", "New"]);
});

test("import skips malformed entries and rejects bad files", () => {
  const lib = library();
  const good = { id: "x", name: "Good", form, style: "prose", updatedAt: 1 };
  const result = lib.importJson(JSON.stringify({ prompts: [good, { id: 1 }, null, { ...good, id: "y", form: { task: 5 } }] }));
  assert.deepEqual(result, { imported: 1, skipped: 3 });
  assert.throws(() => lib.importJson("not json"), (e) => e.message === "invalid-file");
  assert.throws(() => lib.importJson(JSON.stringify({ nope: [] })), (e) => e.message === "invalid-file");
});

test("corrupt stored data behaves like an empty library", () => {
  const storage = new FakeStorage();
  storage.setItem("promptWorkbench.v1", "{{{");
  assert.deepEqual(new PromptLibrary(storage).list(), []);
});

test("a storage failure surfaces as a LibraryError", () => {
  const storage = new FakeStorage();
  storage.broken = true;
  assert.throws(() => library(storage).save({ name: "A", form, style: "prose" }), (e) => e.message === "storage-unavailable");
});
