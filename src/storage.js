// A small prompt library kept in localStorage. The storage object is injected so tests can fake it.

const KEY = "promptWorkbench.v1";
const FIELDS = ["role", "context", "task", "steps", "constraints", "output"];

export class LibraryError extends Error {}

function isValidEntry(entry) {
  return (
    entry !== null &&
    typeof entry === "object" &&
    typeof entry.id === "string" &&
    typeof entry.name === "string" &&
    entry.name.trim() !== "" &&
    entry.form !== null &&
    typeof entry.form === "object" &&
    FIELDS.every((field) => typeof entry.form[field] === "string")
  );
}

export class PromptLibrary {
  constructor(storage, { now = () => Date.now(), makeId = () => crypto.randomUUID() } = {}) {
    this.storage = storage;
    this.now = now;
    this.makeId = makeId;
  }

  #read() {
    try {
      const parsed = JSON.parse(this.storage.getItem(KEY) ?? "[]");
      return Array.isArray(parsed) ? parsed.filter(isValidEntry) : [];
    } catch {
      return []; // unreadable or blocked storage behaves like an empty library
    }
  }

  #write(entries) {
    try {
      this.storage.setItem(KEY, JSON.stringify(entries));
    } catch {
      throw new LibraryError("storage-unavailable");
    }
  }

  list() {
    return this.#read().sort((x, y) => y.updatedAt - x.updatedAt);
  }

  /** Saves a prompt. Passing an existing `id` updates it; otherwise a new entry is created. */
  save({ id, name, form, style }) {
    const trimmed = (name ?? "").trim();
    if (trimmed === "") throw new LibraryError("name-required");
    const entries = this.#read();
    const entry = {
      id: id ?? this.makeId(),
      name: trimmed.slice(0, 80),
      form: Object.fromEntries(FIELDS.map((field) => [field, String(form?.[field] ?? "")])),
      style,
      updatedAt: this.now(),
    };
    const index = entries.findIndex((e) => e.id === entry.id);
    if (index >= 0) entries[index] = entry;
    else entries.push(entry);
    this.#write(entries);
    return entry;
  }

  remove(id) {
    this.#write(this.#read().filter((entry) => entry.id !== id));
  }

  exportJson() {
    return JSON.stringify({ app: "prompt-workbench", version: 1, prompts: this.list() }, null, 2);
  }

  /** Merges prompts from an exported file. Entries with a known id replace the existing one. */
  importJson(text) {
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new LibraryError("invalid-file");
    }
    if (!data || !Array.isArray(data.prompts)) throw new LibraryError("invalid-file");
    const incoming = data.prompts.filter(isValidEntry);
    const byId = new Map(this.#read().map((entry) => [entry.id, entry]));
    for (const entry of incoming) byId.set(entry.id, entry);
    this.#write([...byId.values()]);
    return { imported: incoming.length, skipped: data.prompts.length - incoming.length };
  }
}
