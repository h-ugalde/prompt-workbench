# Prompt Workbench

[![CI and deploy](https://github.com/h-ugalde/prompt-workbench/actions/workflows/ci.yml/badge.svg)](https://github.com/h-ugalde/prompt-workbench/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/live%20demo-GitHub%20Pages-2f5bea)](https://h-ugalde.github.io/prompt-workbench/)
![No dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

A small browser tool for **structuring LLM prompts and measuring how big they are**. Describe a requirement once (role, context, task, steps, constraints, output format), see it rendered as three different prompt styles, and compare their estimated token counts side by side. Save the ones you like to a local library.

**Live demo: <https://h-ugalde.github.io/prompt-workbench/>**

It runs entirely in the browser: no server, no account, no tracking, and zero runtime dependencies. The interface is in **English and Spanish**.

<!-- Demo: add a GIF at docs/demo.gif and uncomment the next line.
![Demo of building and comparing prompts](docs/demo.gif)
-->

## Contents

- [Why this exists](#why-this-exists)
- [Features](#features)
- [How to use it](#how-to-use-it)
- [The three prompt styles](#the-three-prompt-styles)
- [How tokens are estimated](#how-tokens-are-estimated)
- [Project structure](#project-structure)
- [Design decisions](#design-decisions)
- [Run it locally](#run-it-locally)
- [Testing](#testing)
- [Deployment](#deployment)
- [Limitations](#limitations)
- [Roadmap](#roadmap)
- [License](#license)

## Why this exists

How a prompt is written affects how much it costs and how reliably a model follows it. This project grew out of thesis research on AI-assisted software development: how prompts are structured, how many tokens they use, and how requirements are phrased for a model.

Instead of arguing about which format is "best", this tool makes the trade-off visible. Write the content once, switch the style, and watch the size change. Then test the result with your model, because fewer tokens is only a win if the model still does the right thing.

## Features

- **Builder.** Fill in role, context, task, steps, constraints and output format. The prompt updates as you type.
- **Three styles.** Prose, Sections and Compact, each rendered from the same content, with a table that shows their estimated size relative to Sections.
- **Compare.** Paste two versions of any prompt and see tokens, words and characters for each, plus how much B differs from A.
- **Library.** Save prompts in your browser, load them back, delete them, and export or import them as JSON.
- **Copy** the generated prompt with one click.
- **English and Spanish.** The interface and the generated prompt headings follow the selected language. It starts in Spanish if the browser is set to Spanish.
- **Works on a phone.** The layout is responsive, and it follows the system light or dark theme.
- **Accessible.** Labelled form fields, keyboard-friendly tabs and buttons, visible focus outlines, and live regions for status messages.

## How to use it

1. Open the live demo and press **Load example**, or fill in your own requirement. Put one step or constraint per line. Bullets and numbering you type are stripped automatically.
2. Pick a **style** and read the generated prompt on the right. The counters show estimated tokens, words and characters.
3. Check **Same content, three styles** to see how the styles compare in size.
4. Press **Copy**, or name the prompt and **Save to library**.
5. On the **Compare** tab, press **Use builder prompt as A**, then paste a rewritten version into B to see exactly how many tokens the rewrite saves.

## The three prompt styles

All three are generated from the same fields, so the only difference is how the content is written down. Given a role, a task, two steps and one constraint:

**Prose**

```
You are a senior Android developer. Your task: Add a monthly summary screen. Follow these steps in order: 1) Read the DAO; 2) Add a query. Constraints: Use Room. Respond with code blocks.
```

**Sections**

```
# Role
a senior Android developer

# Task
Add a monthly summary screen

# Steps
1. Read the DAO
2. Add a query

# Constraints
- Use Room

# Output format
code blocks
```

**Compact** (a terse, pseudocode-like layout)

```
ROLE: a senior Android developer
TASK: Add a monthly summary screen
DO:
  1. Read the DAO
  2. Add a query
RULES:
  - Use Room
RETURN: code blocks
```

Empty fields are left out. The style changes the layout and the wording of the connecting phrases, never your content. The size differences are usually small for short prompts, and which style works best depends on the model and the task. That is what the tool is for: measure first, then test the output.

## How tokens are estimated

`src/tokens.js` uses a simple heuristic, not a real tokenizer:

| Piece of text | Estimated cost |
| --- | --- |
| A run of letters (accents included) | 1 token per 4 characters, rounded up |
| A run of digits | 1 token per 3 digits, rounded up |
| Each symbol or punctuation mark | 1 token |
| A run of line breaks | 1 token |
| Spaces between words | free (they merge into the next word) |

For example, `hello world` is estimated at 4 tokens: two 5-letter words at 2 each. Real tokenizers differ by model and by language, so treat the numbers as estimates that are good for comparing two versions of a prompt. For exact counts or billing, use your model provider's own tokenizer.

## Project structure

```
index.html           the page (no inline scripts or styles)
css/styles.css       responsive layout, light and dark themes
src/
  tokens.js          token estimate, word and character counts
  builder.js         requirement -> prompt in three styles, in English or Spanish
  compare.js         compares two texts
  storage.js         prompt library on top of an injected storage object
  i18n.js            English and Spanish strings, language detection
  app.js             wires the DOM to the modules above
  main.js            entry point (calls initApp)
test/                unit tests for every module, plus DOM tests of the real page
.github/workflows/   tests, then deploy to GitHub Pages
```

## Design decisions

- **Logic separated from the DOM.** `tokens`, `builder`, `compare`, `storage` and `i18n` are plain modules with no browser dependencies, so they are tested directly in Node. `app.js` is the only file that touches the page.
- **Dependency injection where it matters.** `PromptLibrary` receives its storage object, so tests use an in-memory fake. `initApp` receives `window`, so the DOM tests run the real `index.html` in jsdom.
- **No `innerHTML`.** Everything the user types is inserted with `textContent`, so a prompt named `<img onerror=...>` is shown as text. A test covers this.
- **Strict Content Security Policy.** The page declares `default-src 'self'`, which is why there are no inline scripts or styles.
- **Graceful when storage is blocked.** If `localStorage` throws (private browsing, strict settings), the app falls back to in-memory storage and keeps working. Corrupt saved data is treated as an empty library instead of crashing.
- **Validated imports.** Imported JSON is checked entry by entry. Malformed entries are skipped and counted, and files that are not an export are rejected with a message.
- **Language-aware output.** The generated prompt's headings and connecting phrases follow the interface language, and a test checks that both languages define the same keys and placeholders.

## Run it locally

You need Node 20 or newer for the tests, and any static file server for the page. The app uses ES modules, which browsers will not load from `file://`.

```bash
git clone https://github.com/h-ugalde/prompt-workbench.git
cd prompt-workbench
npm install        # only needed for the tests (jsdom)
npm start          # serves http://localhost:8080 with Python's built-in server
```

Any other static server works too, for example `npx serve .`.

## Testing

```bash
npm test
```

56 tests run with Node's built-in test runner:

| Suite | What it covers |
| --- | --- |
| `tokens.test.js` | Letters, digits, symbols, line breaks, accents, empty input, and word counts |
| `builder.test.js` | The exact output of all three styles, omitted empty fields, bullet stripping, Spanish output, unknown styles |
| `compare.test.js` | Differences, one-decimal rounding, empty baseline, identical texts |
| `storage.test.js` | Save, update, delete, sorting, export and import round trip, malformed entries, corrupt data, storage failures |
| `i18n.test.js` | Both languages define the same keys and placeholders, language detection, fallbacks |
| `app.dom.test.js` | The real page in jsdom: live updates, example, style switch, save and load, language toggle, copy, export, import, text-only rendering, blocked storage |

I also checked the page in headless Chrome at desktop and phone widths, with no console errors or Content Security Policy violations.

## Deployment

The site is static, and GitHub Actions publishes it to GitHub Pages on every push to `main` after the tests pass (`.github/workflows/ci.yml`).

To enable it on a fork: **Settings → Pages → Build and deployment → Source: GitHub Actions**, then push to `main`.

## Limitations

- Token counts are heuristic estimates, not exact counts for any specific model.
- The library lives in your browser's storage, so it is per browser and per device. Use Export to move or back up prompts.
- The prompt styles reorganize the content you provide. The tool does not rewrite or improve your wording, and it does not call any model.

## Roadmap

- Optional exact token counts for specific models using their published tokenizers
- Custom style templates
- A diff view in Compare
- Installable offline app (PWA)
- More languages

## License

Released under the [MIT License](LICENSE).
