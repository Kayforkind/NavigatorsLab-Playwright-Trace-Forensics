# 🛰️ Playwright Trace Forensics

> Pinpoint pre-hydration dead clicks, brittle selectors & 5xx trace waterfalls locally

![License](https://img.shields.io/badge/license-MIT-blue) ![Privacy](https://img.shields.io/badge/privacy-no%20uploads-black) ![Offline](https://img.shields.io/badge/offline-first-8b5cf6) ![Audited](https://img.shields.io/badge/audited-97%2F100-10b981) ![PRs](https://img.shields.io/badge/PRs-welcome-green) ![CI](https://img.shields.io/github/actions/workflow/status/Kayforkind/NavigatorsLab-Playwright-Trace-Forensics/ci.yml?label=CI)

<h4 align="center">
  &#9654; <a href="https://navigatorslab.com/Playwright-Trace-Forensics"><strong>Open on navigatorslab.com/Playwright-Trace-Forensics</strong></a> &mdash; free, MIT open source, zero sign-up, nothing uploaded<br>
  <a href="https://navigatorslab.com/#catalogplaywrighttrace.html">Direct Tool URL</a> &middot; <a href="https://kayforkind.github.io/NavigatorsLab-Playwright-Trace-Forensics/demo.html">Run on GitHub Pages</a> &middot; <a href="./demo.mp4">🎬 Watch Walkthrough Video (demo.mp4)</a>
</h4>

![Playwright Trace Forensics Hero Preview](poster.jpg)

**Problem solved:** E2E tests click buttons 12ms before React hydration binds listeners or rely on `.css-89af2 > button:nth-child(2)` selectors that shatter on minor CSS edits.

**Why existing tools miss it:** Trace viewers require manual frame scrubbing instead of deterministically diagnosing hydration races and fragile locators.

---

## 🎬 Live Walkthrough Video

- **1280×720 Walkthrough Video:** [`demo.mp4`](./demo.mp4) (also hosted at [`https://navigatorslab.com/#catalogvideos/playwrighttrace.mp4`](https://navigatorslab.com/#catalogvideos/playwrighttrace.mp4))
- **Visual Identity:** Forensic Flight-Recorder Lab (Dark Avionics Slate & Phosphor Cyan)

![Playwright Trace Forensics Live Diagnostic Interface](shot.png)

---

## 📖 Complete Step-by-Step User Guide

### Step 1: Load a Playwright / Cypress Step Trace (JSON)
- **UI Control:** Trace Deck (#fields) or Local File Import
- **How to do it:** Paste your JSON trace array (`step`, `action`, `selector`, `hydrated`, `durationMs`, `httpStatus`, `consoleErrors`), click **Import local JSON**, or load one of the built-in presets in `#preset-bar`.
- **Expected result:** Trace entries validate locally in browser memory with zero network calls.

### Step 2: Run Trace Forensics & Inspect the Step Waterfall
- **UI Control:** Run Button (#run / Ctrl+Enter) & Flight-Recorder Waterfall
- **How to do it:** Click **Run Trace Forensics** (or press `Ctrl+Enter`). Inspect proportional `durationMs` bars, pulsing `UNHYDRATED DEAD CLICK` pills, caution-striped `FIXED SLEEP` bars, and `HTTP 502` markers.
- **Expected result:** Every timing bottleneck, hydration race, and runtime error is isolated deterministically.

### Step 3: Copy Suggested ARIA `getByRole(...)` Rewrites
- **UI Control:** Locator Rewrite Inspector & Copy Rewrite Button
- **How to do it:** Review fragile CSS/XPath selectors mapped to resilient semantic `getByRole()` + `expect(target).toBeEnabled()` guards, then click **Copy Rewrite** or click any step row to filter findings.
- **Expected result:** Drop-in resilient Playwright test code ready for your PR.

### Step 4: Filter Findings & Export Signed JSON Receipt
- **UI Control:** Severity Chips & Export JSON (#result [data-export-json])
- **How to do it:** Filter by `CRITICAL`, `HIGH`, `MEDIUM`, or `LOW`, then click **Export JSON** to download a deterministic `t142-receipt.json` artifact for CI review.
- **Expected result:** Offline audit receipt saved locally with full trace input and case gate.


---

## 🎛️ UI Controls, Shortcuts & Standard Parameters

| Control / Shortcut | Selector / Hook | What It Does |
| --- | --- | --- |
| **Scenario Presets** | `#preset-bar [data-preset]` | One-click seeded fault scenario vs clean `Ready` baseline scenario. |
| **Local File Import** | `.file-drop input[type="file"]` | Loads local JSON/XML/text evidence directly in browser memory via `FileReader`. |
| **Input Editor** | `#fields` | Paste or edit trace/schema/register payloads with live validation. |
| **Load Sample** | `#load-sample` | Restores the canonical seeded verification sample (`sample.json`). |
| **Run Analysis** | `#run` or `Ctrl+Enter` | Executes the deterministic `Tool.run(input)` engine locally. |
| **Interactive Domain Panel** | `#result [data-domain-panel="T142"]` | Bespoke visual breakdown (waterfall / tree diff / swimlanes / blast-radius / wire bridge / radar). |
| **Severity Filters** | `#result .sev-filter-bar` | Filter findings by `ALL`, `CRITICAL`, `HIGH`, `MEDIUM`, or `LOW`. |
| **Export Signed JSON Receipt** | `#result [data-export-json]` | Downloads `t142-receipt.json` with schema `500-standalone-v3-receipt`. |
| **Clear** | `#clear` | Clears all input fields and resets validation state. |

---

## 🧪 Concrete Example: Input → Engine → Verified Output

| Stage | Summary | Details |
| --- | --- | --- |
| **1. Raw Input** | **checkout-e2e-trace.json (3 steps)** | Step 2 clicks `div.css-89af2 > button:nth-child(2)` with `hydrated: false` & 1 console error; Step 3 runs a hardcoded `waitForTimeout(3000)` hitting HTTP 502. |
| **2. On-Device Engine** | **Deterministic Zero-Dependency Core (`logic.js`)** | Deterministic Playwright trace parser scores locator fragility, detects pre-hydration dead clicks, maps semantic `getByRole()` rewrites, and correlates 5xx faults. |
| **3. Verified Output** | **Interactive Waterfall + Copyable `getByRole` Rewrites + Signed JSON Receipt** | Case Gate: Blocked · 1 Hydration Race · 1 Brittle Locator · 2 5xx/JS Faults · Suggested fix: `page.getByRole("button", { name: "Pay Now" })`. |

```text
GATE: BLOCKED | DEAD CLICK: Step 2 (hydrated=false) | REWRITE: page.getByRole('button', { name: 'Pay Now' }) | SLEEP: 3000ms (HTTP 502)
```

<details>
<summary>View canonical sample payload (<code>sample.json</code>)</summary>

```json
{
  "asOf": "2026-11-10",
  "records": [
    {
      "step": "1. Open checkout",
      "action": "goto",
      "selector": "/checkout",
      "hydrated": true,
      "durationMs": 410,
      "httpStatus": 200,
      "consoleErrors": 0
    },
    {
      "step": "2. Click Pay Now",
      "action": "click",
      "selector": "div.css-89af2 > button:nth-child(2)",
      "hydrated": false,
      "durationMs": 140,
      "httpStatus": 200,
      "consoleErrors": 1
    },
    {
      "step": "3. Blind wait",
      "action": "waitForTimeout",
      "selector": "3000ms",
      "hydrated": true,
      "durationMs": 3000,
      "httpStatus": 502,
      "consoleErrors": 0
    }
  ]
}
```

</details>

---

## 💡 Pro Tips & CI Workflows

- 💡 Click any waterfall row or table row to cross-highlight the corresponding locator rewrite and isolate its findings.
- 💡 Switch to the **Hydrated ARIA getByRole Trace (Ready)** preset to see what a passing zero-flake trace looks like.
- 💡 Run `const Tool = require("./logic.js"); Tool.run(traceJson);` directly inside Node CI pipelines with zero npm dependencies.

---

## 🚀 Local Self-Hosting & Zero-Dependency Node API

No build step, no `npm install`, and zero runtime dependencies required:

```bash
git clone https://github.com/Kayforkind/NavigatorsLab-Playwright-Trace-Forensics.git
cd NavigatorsLab-Playwright-Trace-Forensics

# Run the deterministic unit test suite
npm test

# Launch local standalone server (http://127.0.0.1:5000)
npm start
```

Use the exact same deterministic engine programmatically in Node CI scripts:

```js
const { SPEC, run } = require('./logic.js');
const sample = require('./sample.json');

const report = run(sample.input);
console.log(report.case.gate, report.metrics);
// Exit non-zero in CI if Blocked:
if (report.case.gate === 'Blocked') process.exit(1);
```

---

## 🔒 Private by Design & Security Guarantees

- **100% On-Device:** All processing happens in your browser tab or local Node process. Nothing is uploaded, logged, or sent over the network.
- **Strict Content Security Policy (CSP):** Zero inline scripts, zero external CDNs, zero trackers, zero cookies.
- **Cleanroom E2E Verified:** Tested in headless Chromium for zero console errors, zero external network requests, desktop & mobile responsive layouts, and safe HTTP headers.
- **MIT Open Source:** Inspect every line in [`logic.js`](./logic.js) and [`assets/app.js`](./assets/app.js). See [`LICENSE`](./LICENSE), [`NOTICE`](./NOTICE), [`CONTRIBUTING.md`](./CONTRIBUTING.md), and [`SECURITY.md`](./SECURITY.md).

---

## 🗂️ NavigatorsLab Open-Source Dev & QA Wave 1 Suite

| Tool | What It Solves | Live App | GitHub |
| --- | --- | --- | --- |
| 🛰️ **Playwright Trace Forensics** | Pinpoint pre-hydration dead clicks, brittle selectors & 5xx trace waterfalls locally | [Open](https://navigatorslab.com/Playwright-Trace-Forensics) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Playwright-Trace-Forensics) |
| ♿ **A11y Tree Diff** | Catch stripped accessible names, role demotions & keyboard lockouts before deploy | [Open](https://navigatorslab.com/A11y-Tree-Diff) | [Repo](https://github.com/Kayforkind/NavigatorsLab-A11y-Tree-Diff) |
| 🔐 **Webhook Idempotency** | Block double-billing retries, 300s timestamp skew breaches & stale event overwrites | [Open](https://navigatorslab.com/Webhook-Idempotency) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Webhook-Idempotency) |
| 🏗️ **Migration Rig** | Catch ACCESS EXCLUSIVE write locks, checksum drift & broken DB rollbacks offline | [Open](https://navigatorslab.com/Migration-Rig) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Migration-Rig) |
| 📐 **Contract Harness** | Brokerless consumer-vs-provider JSON contract verifier for breaking renames & enums | [Open](https://navigatorslab.com/Contract-Harness) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Contract-Harness) |
| 📡 **Flake Radar** | Expose retry-masked CI flakes, compute transition entropy & enforce quarantine SLAs | [Open](https://navigatorslab.com/Flake-Radar) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Flake-Radar) |
| 📖 **Playwright Trace Forensics Guide** | Full 4-step workflow guide, specs & conceptual architecture | [Guide](https://navigatorslab.com/apps/playwright-trace-forensics/) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Playwright-Trace-Forensics) |
| 🧭 **All 29 NavigatorsLab Tools** | Explore all Dev & QA sandboxes, privacy utilities & studios | [Catalog](https://navigatorslab.com/#catalog) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Tools) |

## What's New in v3.5.0

- Native Playwright `trace.zip` zero-dep inflation (`DecompressionStream`), `.trace` NDJSON + `.network` 5xx correlation, retry-stall & strict-mode detection, OASIS SARIF `2.1.0` export, and PR Markdown summary.
- Compatible with local zero-dependency CLI (`--sarif`, `--md`) and MCP stdio server.
