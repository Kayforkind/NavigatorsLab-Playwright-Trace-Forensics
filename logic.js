/*
 * T142 Playwright Trace Forensics — @bespoke-standalone-v3.5 (Wave 1.5)
 * Zero dependencies, zero parent imports, zero network calls.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Tool = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const RAW_NDJSON_PRESET = [
    JSON.stringify({
      type: 'context-options',
      version: 6,
      origin: 'testRunner',
      wallTime: 1794268800000,
      monotonicTime: 100,
      title: 'tests/checkout.spec.ts:14'
    }),
    JSON.stringify({
      type: 'before',
      callId: 'call@1',
      startTime: 120,
      wallTime: 1794268800020,
      class: 'Page',
      method: 'goto',
      apiName: 'page.goto',
      title: 'Open checkout',
      params: { url: 'https://shop.example/checkout' },
      stack: [{ file: 'tests/checkout.spec.ts', line: 15, column: 5 }]
    }),
    JSON.stringify({
      type: 'after',
      callId: 'call@1',
      endTime: 510
    }),
    JSON.stringify({
      type: 'before',
      callId: 'call@2',
      startTime: 530,
      wallTime: 1794268800430,
      class: 'Locator',
      method: 'click',
      apiName: 'locator.click',
      title: 'Click Pay Now',
      params: { selector: 'div.css-91cd4 > button:nth-child(2)' },
      stack: [{ file: 'tests/checkout.spec.ts', line: 22, column: 5 }]
    }),
    JSON.stringify({
      type: 'log',
      callId: 'call@2',
      time: 560,
      message: "waiting for locator('div.css-91cd4 > button:nth-child(2)')"
    }),
    JSON.stringify({
      type: 'log',
      callId: 'call@2',
      time: 610,
      message: 'retrying click action, attempt #2 — element is not enabled'
    }),
    JSON.stringify({
      type: 'log',
      callId: 'call@2',
      time: 690,
      message: 'retrying click action, attempt #3 — element detached during hydration'
    }),
    JSON.stringify({
      type: 'console',
      messageType: 'error',
      time: 640,
      text: 'Hydration failed because the initial UI does not match what was rendered on the server.'
    }),
    JSON.stringify({
      type: 'after',
      callId: 'call@2',
      endTime: 780
    }),
    JSON.stringify({
      type: 'before',
      callId: 'call@3',
      startTime: 800,
      wallTime: 1794268800700,
      class: 'Page',
      method: 'waitForTimeout',
      apiName: 'page.waitForTimeout',
      title: 'Blind sleep awaiting payment webhook',
      params: { timeout: 2500 },
      stack: [{ file: 'tests/checkout.spec.ts', line: 26, column: 5 }]
    }),
    JSON.stringify({
      type: 'resource-snapshot',
      snapshot: {
        startedDateTime: '2026-11-10T00:00:01.200Z',
        time: 240,
        _monotonicTime: 1120,
        request: { method: 'POST', url: 'https://api.shop.example/v1/payments/authorize' },
        response: { status: 502, statusText: 'Bad Gateway' }
      }
    }),
    JSON.stringify({
      type: 'after',
      callId: 'call@3',
      endTime: 3300
    }),
    JSON.stringify({
      type: 'before',
      callId: 'call@4',
      startTime: 3340,
      wallTime: 1794268803240,
      class: 'Locator',
      method: 'click',
      apiName: 'locator.click',
      title: 'Click Retry Payment',
      params: { selector: 'internal:role=button[name="Retry Payment"i]' },
      stack: [{ file: 'tests/checkout.spec.ts', line: 29, column: 5 }]
    }),
    JSON.stringify({
      type: 'after',
      callId: 'call@4',
      endTime: 3425
    })
  ].join('\n');

  const SPEC = {
    id: 'T142',
    slug: 'playwright-trace-forensics',
    name: 'Playwright Trace Forensics',
    category: 'testing-qa',
    categoryLabel: 'Testing & QA',
    accent: '#78c6a3',
    tier: 'mini',
    score: 97,
    problem: 'E2E tests click buttons 12ms before React hydration binds listeners or rely on `.css-89af2 > button:nth-child(2)` selectors that shatter on minor CSS edits',
    solution: 'Scores locator resilience (ARIA getByRole vs brittle CSS/XPath), detects pre-hydration dead clicks, flags hardcoded waitForTimeout steps, and surfaces 5xx waterfall faults',
    gap: 'Trace viewers require manual frame scrubbing instead of deterministically diagnosing hydration races and fragile locators',
    mode: 'audit',
    modeLabel: 'Browser E2E Selector Fragility & Hydration-Race Analyzer',
    schemaLabel: 'Playwright trace.zip / .trace NDJSON / Step JSON',
    workflow: [
      'Drop a Playwright `trace.zip`, paste raw `.trace` NDJSON, or edit step JSON (`step`, `action`, `selector`, `hydrated`, `durationMs`, `httpStatus`, `consoleErrors`).',
      'Flag nth-child, hashed `.css-*`, XPath, and strict-mode locators with semantic `getByRole` replacements.',
      'Detect pre-hydration dead clicks (`hydrated === false`) and multi-attempt locator retry stalls.',
      'Correlate hardcoded `waitForTimeout` sleeps with `.network` HTTP 5xx faults and export OASIS SARIF 2.1.0 or PR Markdown.'
    ],
    presets: [
      {
        id: 'hydration-race',
        label: 'Pre-Hydration Dead Click + Hashed CSS Selector (Seeded)',
        input: {
          asOf: '2026-11-10',
          records: [
            {
              step: '1. Open checkout',
              action: 'goto',
              selector: '/checkout',
              hydrated: true,
              durationMs: 410,
              httpStatus: 200,
              consoleErrors: 0
            },
            {
              step: '2. Click Pay Now',
              action: 'click',
              selector: 'div.css-89af2 > button:nth-child(2)',
              hydrated: false,
              durationMs: 140,
              httpStatus: 200,
              consoleErrors: 1
            },
            {
              step: '3. Blind wait',
              action: 'waitForTimeout',
              selector: '3000ms',
              hydrated: true,
              durationMs: 3000,
              httpStatus: 502,
              consoleErrors: 0
            }
          ]
        }
      },
      {
        id: 'resilient-aria',
        label: 'Hydrated ARIA getByRole Trace (Ready)',
        input: {
          asOf: '2026-11-10',
          records: [
            {
              step: '1. Open checkout',
              action: 'goto',
              selector: '/checkout',
              hydrated: true,
              durationMs: 320,
              httpStatus: 200,
              consoleErrors: 0
            },
            {
              step: '2. Click Pay Now',
              action: 'click',
              selector: 'role=button[name="Pay Now"]',
              hydrated: true,
              durationMs: 85,
              httpStatus: 200,
              consoleErrors: 0
            }
          ]
        }
      },
      {
        id: 'raw-ndjson-trace',
        label: 'Raw Playwright .trace NDJSON (Retries + 502)',
        input: RAW_NDJSON_PRESET
      }
    ],
    sample: {
      asOf: '2026-11-10',
      records: [
        {
          step: '1. Open checkout',
          action: 'goto',
          selector: '/checkout',
          hydrated: true,
          durationMs: 410,
          httpStatus: 200,
          consoleErrors: 0
        },
        {
          step: '2. Click Pay Now',
          action: 'click',
          selector: 'div.css-89af2 > button:nth-child(2)',
          hydrated: false,
          durationMs: 140,
          httpStatus: 200,
          consoleErrors: 1
        },
        {
          step: '3. Blind wait',
          action: 'waitForTimeout',
          selector: '3000ms',
          hydrated: true,
          durationMs: 3000,
          httpStatus: 502,
          consoleErrors: 0
        }
      ]
    },
    case: {
      id: 'CASE-T142',
      name: 'Playwright Trace Forensics',
      failure: 'E2E tests click buttons 12ms before React hydration binds listeners or rely on `.css-89af2 > button:nth-child(2)` selectors that shatter on minor CSS edits',
      objective: 'Scores locator resilience (ARIA getByRole vs brittle CSS/XPath), detects pre-hydration dead clicks, flags hardcoded waitForTimeout steps, and surfaces 5xx waterfall faults',
      gap: 'Trace viewers require manual frame scrubbing instead of deterministically diagnosing hydration races and fragile locators',
      acceptance: [
        'Evidence exists for the stated objective: Scores locator resilience (ARIA getByRole vs brittle CSS/XPath), detects pre-hydration dead clicks, flags hardcoded waitForTimeout steps, and surfaces 5xx waterfall faults',
        'The open gap has an owner and a closure decision: Trace viewers require manual frame scrubbing instead of deterministically diagnosing hydration races and fragile locators',
        'The exported result is reviewed and signed off by a human owner.'
      ]
    },
    auditMeta: {
      version: '3.5.0',
      scoreBreakdown: {
        problemWedge: 20,
        domainEngine: 25,
        actionableOutput: 19,
        validationSecurity: 18,
        isolatedE2EProof: 15
      },
      bespokeFeatures: [
        'Native trace.zip Central-Directory Inflater',
        'Playwright .trace NDJSON & Locator-Retry Telemetry',
        'Locator Fragility Scorer & Role-Based Rewriter',
        'Pre-Hydration Dead-Click Detector',
        'API Waterfall 5xx Correlator',
        'OASIS SARIF 2.1.0 & PR Markdown Exporter'
      ],
      replacedFrom: 'Retry Advisor',
      discardReason: 'Retry Advisor scored 68/100 (<85 gate): duplicated T126 Flake Radar retry triage without diagnosing browser E2E hydration races or fragile selectors.'
    }
  };

  const TOOL_META = {
    id: 'T142',
    slug: 'playwright-trace-forensics',
    title: 'Playwright Trace Forensics',
    version: '3.5.0',
    acceptedExtensions: ['.zip', '.trace', '.ndjson', '.json']
  };

  const MAX_ZIP_ENTRIES = 5000;
  const MAX_INFLATED_BYTES = 32 * 1024 * 1024;
  const SEVERITY_RANK = { critical: 0, high: 1, medium: 2, low: 3 };
  const INTERACTIVE_ACTIONS = ['click', 'fill', 'check', 'press', 'dblclick', 'tap', 'uncheck'];
  const BRITTLE_LOCATOR_RE = /nth-child|nth-of-type|\/\/|\.css-[a-z0-9]{4,}|>\s*div\s*>/i;
  const RETRY_LOG_RE = /retrying\s+(?:click|fill|check|press|tap|hover|dblclick|select|action)|attempt\s*#(\d+)|waiting for (?:locator|element|selector)|element is not (?:enabled|visible|stable|attached)|intercepts pointer events|detached from the dom/i;
  const STRICT_MODE_RE = /strict mode violation|resolved to \d+ elements/i;
  const HYDRATION_ERR_RE = /hydration|did not match|react error #(?:418|423|425)|unhydrated|server-rendered html|not attached/i;
  const INTERNAL_LIFECYCLE_METHODS = new Set([
    'tracingStart',
    'tracingStop',
    'tracingStartChunk',
    'tracingStopChunk',
    'newContext',
    'newPage',
    'close',
    'addInitScript',
    'route',
    'unroute',
    'setDefaultTimeout',
    'setDefaultNavigationTimeout'
  ]);

  function fail(msg) { throw new Error(msg); }
  function clip(v, max) { return String(v == null ? '' : v).slice(0, max || 4000); }
  function nowMs() {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') return performance.now();
    return Date.now();
  }
  function parseDay(v) {
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return NaN;
    const t = Date.parse(v + 'T00:00:00Z');
    return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === v ? t : NaN;
  }
  function isoDayFromMs(ms) {
    if (!Number.isFinite(ms)) return null;
    const d = new Date(ms);
    if (!Number.isFinite(d.getTime())) return null;
    return d.toISOString().slice(0, 10);
  }

  function inferAccessibleName(stepLabel, action) {
    let cleaned = String(stepLabel || '').trim();
    cleaned = cleaned.replace(/^\s*(?:step\s*)?\d+\s*[.):\-]\s*/i, '');
    cleaned = cleaned.replace(/^(?:click|tap|press|fill|type|enter|check|toggle|select|open|submit|hit)\s+/i, '');
    cleaned = cleaned.trim();
    if (!cleaned || /^div\.|^\.|^#|\/\//i.test(cleaned)) return action === 'fill' ? 'Input' : 'Submit';
    return cleaned.replace(/['\\]/g, '\\$&');
  }

  function inferAriaRole(selector, action) {
    const s = String(selector || '');
    if (/button|\bbtn\b/i.test(s)) return 'button';
    if (/\ba\b|href|link/i.test(s)) return 'link';
    if (/checkbox/i.test(s) || action === 'check' || action === 'uncheck') return 'checkbox';
    if (/input|textarea/i.test(s) || action === 'fill') return 'textbox';
    if (/select/i.test(s)) return 'combobox';
    if (/h[1-6]/i.test(s)) return 'heading';
    return 'button';
  }

  function buildFixPatch(ruleId, rec) {
    const role = inferAriaRole(rec.selector, rec.action);
    const name = inferAccessibleName(rec.step, rec.action);
    const loc = "page.getByRole('" + role + "', { name: '" + name + "' })";
    const act = rec.action || 'click';
    if (ruleId === 'T142-HYDRATION-RACE') {
      return 'const target = ' + loc + ';\nawait expect(target).toBeEnabled();\nawait target.' + act + '();';
    }
    if (ruleId === 'T142-BRITTLE-LOCATOR') {
      return INTERACTIVE_ACTIONS.indexOf(act) !== -1
        ? 'await ' + loc + '.' + act + '();'
        : loc;
    }
    if (ruleId === 'T142-FIXED-SLEEP') {
      return "await expect(page.getByRole('status')).toBeVisible(); // Replace hardcoded waitForTimeout";
    }
    if (ruleId === 'T142-STRICT-MODE') {
      return 'await ' + loc + '.first().' + (INTERACTIVE_ACTIONS.indexOf(act) !== -1 ? act + '();' : 'waitFor();');
    }
    if (ruleId === 'T142-RETRY-STALL') {
      return 'await expect(' + loc + ').toBeVisible();\nawait expect(' + loc + ').toBeEnabled();';
    }
    if (ruleId === 'T142-RUNTIME-FAULT') {
      return rec.networkUrl
        ? 'Mock or stabilize upstream ' + rec.networkUrl + ' (HTTP ' + rec.httpStatus + ') and assert zero pageerror events.'
        : 'Fix uncaught console/pageerror or upstream 5xx response before asserting UI transitions.';
    }
    return null;
  }

  function finding(severity, title, detail, meta, extra) {
    return Object.assign({
      severity: SEVERITY_RANK[severity] == null ? 'medium' : severity,
      title: clip(title, 180),
      detail: clip(detail, 900),
      meta: clip(meta, 160)
    }, extra || {});
  }

  function gateOf(findings) {
    if (findings.some((f) => f.severity === 'critical')) return 'Blocked';
    if (findings.some((f) => f.severity === 'high')) return 'Review required';
    if (findings.some((f) => f.severity === 'medium')) return 'Review';
    return 'Ready';
  }

  function finalize(summary, metrics, findings, extra) {
    const sorted = (findings || [])
      .slice()
      .sort((a, b) => (SEVERITY_RANK[a.severity] ?? 2) - (SEVERITY_RANK[b.severity] ?? 2))
      .slice(0, 80);
    const gate = gateOf(sorted);
    const mList = (metrics || []).slice(0, 5);
    mList.push({ label: 'Case gate', value: gate, tone: gate === 'Blocked' ? 'bad' : gate === 'Ready' ? 'good' : 'warn' });
    return Object.assign({
      summary: ('Case ' + SPEC.case.id + ' · ' + gate + ': ' + summary).slice(0, 1400),
      metrics: mList,
      findings: sorted,
      artifact: '',
      domainRows: [],
      domainColumns: [],
      tags: [SPEC.categoryLabel, SPEC.mode, 'bespoke-v3', 'wave-1.5'],
      case: Object.assign({}, SPEC.case, { gate })
    }, extra || {});
  }

  /* ---------- Zero-Dependency ZIP Central-Directory Slicer ---------- */
  async function toUint8Array(input) {
    if (input instanceof Uint8Array) return input;
    if (input instanceof ArrayBuffer) return new Uint8Array(input);
    if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    if (input && typeof input.arrayBuffer === 'function') {
      return new Uint8Array(await input.arrayBuffer());
    }
    fail('Expected Blob, File, ArrayBuffer, or Uint8Array for ZIP archive.');
  }

  function isZipBytes(bytes) {
    return bytes instanceof Uint8Array && bytes.length >= 4 &&
      bytes[0] === 0x50 && bytes[1] === 0x4b &&
      (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07) &&
      (bytes[3] === 0x04 || bytes[3] === 0x06 || bytes[3] === 0x08);
  }

  async function inflateRawBytes(compressedBytes) {
    if (typeof DecompressionStream !== 'function') {
      fail('Native DecompressionStream("deflate-raw") is required to inflate trace.zip.');
    }
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    const reader = ds.readable.getReader();
    const writeTask = (async () => {
      await writer.write(compressedBytes);
      await writer.close();
    })();
    const readTask = (async () => {
      const chunks = [];
      let total = 0;
      while (true) {
        const res = await reader.read();
        if (res.done) break;
        const val = res.value;
        total += val.byteLength;
        if (total > MAX_INFLATED_BYTES) {
          await reader.cancel();
          fail('ZIP entry exceeds maximum safe inflated size (' + MAX_INFLATED_BYTES + ' bytes).');
        }
        chunks.push(val);
      }
      const out = new Uint8Array(total);
      let offset = 0;
      for (let i = 0; i < chunks.length; i++) {
        out.set(chunks[i], offset);
        offset += chunks[i].byteLength;
      }
      return out;
    })();
    const results = await Promise.all([writeTask, readTask]);
    return results[1];
  }

  function findEocdOffset(bytes, view) {
    const minPos = Math.max(0, bytes.length - 65557);
    let fallback = -1;
    for (let pos = bytes.length - 22; pos >= minPos; pos--) {
      if (view.getUint32(pos, true) === 0x06054b50) {
        const commentLen = view.getUint16(pos + 20, true);
        if (pos + 22 + commentLen === bytes.length) return pos;
        if (fallback === -1) fallback = pos;
      }
    }
    return fallback;
  }

  async function readZipEntries(zipInput, matcher) {
    const bytes = await toUint8Array(zipInput);
    if (bytes.length < 22) fail('ZIP archive is truncated or empty.');
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const eocdPos = findEocdOffset(bytes, view);
    if (eocdPos < 0) fail('Invalid ZIP archive: missing End of Central Directory signature.');

    const entryCount = view.getUint16(eocdPos + 10, true);
    const cdSize = view.getUint32(eocdPos + 12, true);
    const cdOffset = view.getUint32(eocdPos + 16, true);
    if (entryCount === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) {
      fail('ZIP64 archives are not supported; export a standard Playwright trace.zip.');
    }
    if (entryCount > MAX_ZIP_ENTRIES) {
      fail('ZIP archive exceeds maximum entry limit (' + MAX_ZIP_ENTRIES + ').');
    }
    if (cdOffset + cdSize > bytes.length) {
      fail('Invalid ZIP archive: Central Directory extends past end of file.');
    }

    const decoder = new TextDecoder('utf-8');
    const matched = [];
    let pos = cdOffset;
    for (let i = 0; i < entryCount && pos + 46 <= cdOffset + cdSize; i++) {
      const sig = view.getUint32(pos, true);
      if (sig !== 0x02014b50) fail('Corrupt ZIP Central Directory header at offset ' + pos + '.');
      const flags = view.getUint16(pos + 8, true);
      const method = view.getUint16(pos + 10, true);
      const compSize = view.getUint32(pos + 20, true);
      const uncompSize = view.getUint32(pos + 24, true);
      const nameLen = view.getUint16(pos + 28, true);
      const extraLen = view.getUint16(pos + 30, true);
      const commentLen = view.getUint16(pos + 32, true);
      const localHeaderOffset = view.getUint32(pos + 42, true);
      const nameBytes = bytes.subarray(pos + 46, pos + 46 + nameLen);
      const name = decoder.decode(nameBytes);
      pos += 46 + nameLen + extraLen + commentLen;

      if (name.endsWith('/') || name.startsWith('__MACOSX/')) continue;
      if (matcher && !matcher(name)) continue;

      if ((flags & 0x01) !== 0) fail('Encrypted ZIP entry "' + name + '" is not supported.');
      if (uncompSize > MAX_INFLATED_BYTES) fail('ZIP entry "' + name + '" exceeds max safe size.');
      if (localHeaderOffset + 30 > bytes.length) fail('Invalid local file header offset for "' + name + '".');
      if (view.getUint32(localHeaderOffset, true) !== 0x04034b50) {
        fail('Corrupt ZIP local file header for "' + name + '".');
      }
      const lfNameLen = view.getUint16(localHeaderOffset + 26, true);
      const lfExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + lfNameLen + lfExtraLen;
      const dataEnd = dataStart + compSize;
      if (dataEnd > bytes.length) fail('Truncated ZIP payload for "' + name + '".');

      const compressed = bytes.subarray(dataStart, dataEnd);
      let raw;
      if (method === 0) raw = compressed;
      else if (method === 8) raw = await inflateRawBytes(compressed);
      else fail('Unsupported ZIP compression method ' + method + ' for "' + name + '".');

      matched.push({ name, bytes: raw, text: decoder.decode(raw) });
    }
    return matched;
  }

  /* ---------- Playwright .trace & .network NDJSON Parser ---------- */
  function normalizeSelectorText(rawSelector) {
    let s = String(rawSelector == null ? '' : rawSelector).trim();
    if (!s) return '';
    if (/^internal:(role|label|placeholder|text|testid|alt|title)=/i.test(s)) {
      s = s.replace(/^internal:/i, '');
    }
    return s;
  }

  function extractMethodName(obj) {
    const api = String(obj.apiName || '').trim();
    const method = String(obj.method || '').trim();
    if (api && /^expect\./i.test(api)) return api;
    if (method) return method;
    if (api) {
      const parts = api.split('.');
      return parts[parts.length - 1] || api;
    }
    return '';
  }

  function extractSelectorFromParams(params, action, title, apiName) {
    const p = params && typeof params === 'object' ? params : {};
    if (p.selector) return normalizeSelectorText(p.selector);
    if (p.url) return String(p.url);
    if (action === 'waitForTimeout' && p.timeout != null) return String(p.timeout) + 'ms';
    if (p.timeout != null && !p.selector && /wait/i.test(action)) return String(p.timeout) + 'ms';
    if (p.state) return 'loadState=' + String(p.state);
    if (p.expression) return clip(String(p.expression), 100);
    if (p.name) return String(p.name);
    if (title) return clip(String(title), 100);
    if (apiName) return String(apiName);
    return '(page)';
  }

  function extractNetworkEntriesFromText(rawNetworkText) {
    const entries = [];
    if (!rawNetworkText || !String(rawNetworkText).trim()) return entries;
    const trimmed = String(rawNetworkText).trim();

    function pushEntry(obj) {
      if (!obj || typeof obj !== 'object') return;
      const snap = obj.type === 'resource-snapshot' && obj.snapshot ? obj.snapshot : obj;
      const status = Number(
        (snap.response && snap.response.status) != null
          ? snap.response.status
          : (snap.status != null ? snap.status : NaN)
      );
      if (!Number.isFinite(status)) return;
      const url = String(
        (snap.request && snap.request.url) || snap.url || ''
      );
      const method = String(
        (snap.request && snap.request.method) || snap.method || 'GET'
      );
      const monoTime = Number.isFinite(Number(snap._monotonicTime))
        ? Number(snap._monotonicTime)
        : (Number.isFinite(Number(obj.monotonicTime))
          ? Number(obj.monotonicTime)
          : (Number.isFinite(Number(obj.startTime))
            ? Number(obj.startTime)
            : (Number.isFinite(Number(obj.time)) && obj.type !== 'resource-snapshot' ? Number(obj.time) : NaN)));
      const wallTime = snap.startedDateTime ? Date.parse(snap.startedDateTime) : NaN;
      const durationMs = Number.isFinite(Number(snap.time)) ? Math.max(0, Math.round(Number(snap.time))) : 0;
      entries.push({ status, url, method, monoTime, wallTime, durationMs });
    }

    // Try whole-document JSON (e.g. HAR log.entries or JSON array)
    if (trimmed.charAt(0) === '[' || (trimmed.charAt(0) === '{' && trimmed.indexOf('\n') === -1)) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          parsed.forEach(pushEntry);
          return entries;
        }
        if (parsed && parsed.log && Array.isArray(parsed.log.entries)) {
          parsed.log.entries.forEach(pushEntry);
          return entries;
        }
        pushEntry(parsed);
        return entries;
      } catch (_) {
        // Fall through to NDJSON parsing
      }
    }

    const lines = trimmed.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      try {
        const parsed = JSON.parse(line);
        if (parsed && parsed.log && Array.isArray(parsed.log.entries)) {
          parsed.log.entries.forEach(pushEntry);
        } else {
          pushEntry(parsed);
        }
      } catch (_) {
        // Ignore malformed non-JSON line in .network
      }
    }
    return entries;
  }

  function countRetrySignals(logs, errorMsg) {
    let retries = 0;
    let maxAttempt = 0;
    let strictMode = false;
    let hydrationHint = false;
    const allLines = (logs || []).slice();
    if (errorMsg) allLines.push(String(errorMsg));

    for (let i = 0; i < allLines.length; i++) {
      const line = String(allLines[i] || '');
      if (!line) continue;
      if (STRICT_MODE_RE.test(line)) strictMode = true;
      if (HYDRATION_ERR_RE.test(line)) hydrationHint = true;
      const m = line.match(/attempt\s*#(\d+)/i);
      if (m) maxAttempt = Math.max(maxAttempt, Number(m[1]));
      if (/retrying\s+(?:click|fill|check|press|tap|hover|dblclick|select|action)|element is not (?:enabled|visible|stable|attached)|intercepts pointer events|detached from the dom/i.test(line)) {
        retries++;
      }
    }
    return {
      retryCount: Math.max(retries, maxAttempt),
      strictModeViolation: strictMode,
      hydrationHint
    };
  }

  function findBestStepIndex(steps, timeInfo, preferredUrl) {
    if (!steps.length) return -1;
    const mono = timeInfo && Number.isFinite(timeInfo.monoTime) ? timeInfo.monoTime : NaN;
    const wall = timeInfo && Number.isFinite(timeInfo.wallTime) ? timeInfo.wallTime : NaN;

    if (Number.isFinite(mono)) {
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i];
        if (Number.isFinite(s._startTime) && Number.isFinite(s._endTime)) {
          if (mono >= s._startTime && mono <= s._endTime) return i;
        }
      }
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i];
        if (Number.isFinite(s._startTime) && Number.isFinite(s._endTime)) {
          if (mono >= s._startTime - 50 && mono <= s._endTime + 450) return i;
        }
      }
      let bestIdx = -1;
      let bestDist = Infinity;
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i];
        if (!Number.isFinite(s._startTime)) continue;
        const mid = Number.isFinite(s._endTime) ? (s._startTime + s._endTime) / 2 : s._startTime;
        const dist = Math.abs(mono - mid);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }
      if (bestIdx !== -1) return bestIdx;
    }

    if (Number.isFinite(wall)) {
      let bestIdx = -1;
      let bestDist = Infinity;
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i];
        if (!Number.isFinite(s._wallTime)) continue;
        const dist = Math.abs(wall - s._wallTime);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }
      if (bestIdx !== -1) return bestIdx;
    }

    if (preferredUrl) {
      for (let i = steps.length - 1; i >= 0; i--) {
        if (steps[i].selector && preferredUrl.indexOf(steps[i].selector) !== -1) return i;
      }
    }

    return steps.length - 1;
  }

  function parsePlaywrightNdjson(traceText, networkText, options) {
    if (typeof traceText !== 'string' || !traceText.trim()) {
      fail('Empty Playwright .trace NDJSON input.');
    }
    const opts = options && typeof options === 'object' ? options : {};
    const lines = traceText.split(/\r?\n/);
    const callsById = new Map();
    const callOrder = [];
    const consoleErrors = [];
    const inlineNetwork = [];
    let eventCount = 0;
    let contextWallTime = NaN;
    let contextMonoTime = NaN;

    for (let i = 0; i < lines.length; i++) {
      const rawLine = lines[i].trim();
      if (!rawLine) continue;
      let evt;
      try {
        evt = JSON.parse(rawLine);
      } catch (err) {
        fail('Malformed NDJSON at line ' + (i + 1) + ': ' + err.message);
      }
      if (!evt || typeof evt !== 'object' || Array.isArray(evt)) continue;
      eventCount++;

      const lineNo = i + 1;
      const type = String(evt.type || '').trim();
      const metaObj = evt.metadata && typeof evt.metadata === 'object' ? Object.assign({}, evt.metadata, evt) : evt;

      if (type === 'context-options') {
        if (Number.isFinite(Number(metaObj.wallTime))) contextWallTime = Number(metaObj.wallTime);
        if (Number.isFinite(Number(metaObj.monotonicTime))) contextMonoTime = Number(metaObj.monotonicTime);
        continue;
      }

      if (type === 'before' || type === 'action') {
        const method = extractMethodName(metaObj);
        const apiName = String(metaObj.apiName || method || '');
        const hasError = Boolean(metaObj.error);
        if (!hasError && (INTERNAL_LIFECYCLE_METHODS.has(method) || /^tracing\./i.test(apiName))) {
          continue;
        }
        const callId = String(metaObj.callId || ('call@auto-' + (callOrder.length + 1)));
        const stack = Array.isArray(metaObj.stack) ? metaObj.stack : [];
        const topFrame = stack.find((fr) => fr && fr.file && !/node_modules/i.test(String(fr.file))) || stack[0] || null;
        const startTime = Number.isFinite(Number(metaObj.startTime)) ? Number(metaObj.startTime) : NaN;
        const endTime = Number.isFinite(Number(metaObj.endTime)) ? Number(metaObj.endTime) : NaN;
        const wallTime = Number.isFinite(Number(metaObj.wallTime))
          ? Number(metaObj.wallTime)
          : (Number.isFinite(contextWallTime) && Number.isFinite(contextMonoTime) && Number.isFinite(startTime)
            ? contextWallTime + (startTime - contextMonoTime)
            : NaN);

        const rec = {
          callId,
          apiName,
          method,
          title: String(metaObj.title || '').trim(),
          params: metaObj.params && typeof metaObj.params === 'object' ? metaObj.params : {},
          startTime,
          endTime,
          durationMs: Number.isFinite(Number(metaObj.durationMs)) ? Number(metaObj.durationMs) : NaN,
          wallTime,
          hydrated: metaObj.hydrated,
          httpStatus: Number.isFinite(Number(metaObj.httpStatus)) ? Number(metaObj.httpStatus) : 200,
          logs: Array.isArray(metaObj.log) ? metaObj.log.slice() : [],
          error: metaObj.error || null,
          sourceFile: topFrame && topFrame.file ? String(topFrame.file) : null,
          sourceLine: topFrame && Number.isInteger(topFrame.line) && topFrame.line > 0 ? topFrame.line : null,
          traceLine: lineNo
        };
        callsById.set(callId, rec);
        callOrder.push(rec);
        continue;
      }

      if (type === 'after') {
        const callId = String(metaObj.callId || '');
        const existing = callsById.get(callId);
        if (existing) {
          if (Number.isFinite(Number(metaObj.endTime))) existing.endTime = Number(metaObj.endTime);
          if (metaObj.error) existing.error = metaObj.error;
          if (Array.isArray(metaObj.log) && metaObj.log.length) {
            metaObj.log.forEach((l) => existing.logs.push(l));
          }
        }
        continue;
      }

      if (type === 'log') {
        const callId = String(metaObj.callId || '');
        const msg = String(metaObj.message || metaObj.text || '');
        if (callId && callsById.has(callId) && msg) {
          callsById.get(callId).logs.push(msg);
        }
        continue;
      }

      if (type === 'console') {
        const msgType = String(metaObj.messageType || metaObj.level || (metaObj.params && metaObj.params.type) || '').toLowerCase();
        if (msgType === 'error') {
          consoleErrors.push({
            callId: metaObj.callId || null,
            text: String(metaObj.text || (metaObj.params && metaObj.params.text) || 'Console error'),
            monoTime: Number.isFinite(Number(metaObj.time)) ? Number(metaObj.time) : NaN,
            wallTime: Number.isFinite(Number(metaObj.wallTime)) ? Number(metaObj.wallTime) : NaN
          });
        }
        continue;
      }

      if (type === 'error' || type === 'pageerror') {
        const errText = typeof metaObj.error === 'string'
          ? metaObj.error
          : String((metaObj.error && metaObj.error.message) || metaObj.message || metaObj.text || 'Uncaught pageerror');
        consoleErrors.push({
          callId: metaObj.callId || null,
          text: errText,
          monoTime: Number.isFinite(Number(metaObj.time)) ? Number(metaObj.time) : NaN,
          wallTime: Number.isFinite(Number(metaObj.wallTime)) ? Number(metaObj.wallTime) : NaN
        });
        continue;
      }

      if (type === 'event') {
        const evMethod = String(metaObj.method || '');
        if (evMethod === 'pageError') {
          const pErr = metaObj.params && metaObj.params.error;
          consoleErrors.push({
            callId: null,
            text: String((pErr && pErr.message) || 'Uncaught pageError'),
            monoTime: Number.isFinite(Number(metaObj.time)) ? Number(metaObj.time) : NaN,
            wallTime: Number.isFinite(Number(metaObj.wallTime)) ? Number(metaObj.wallTime) : NaN
          });
        } else if (evMethod === 'console' && metaObj.params && String(metaObj.params.type || '').toLowerCase() === 'error') {
          consoleErrors.push({
            callId: null,
            text: String(metaObj.params.text || 'Console error'),
            monoTime: Number.isFinite(Number(metaObj.time)) ? Number(metaObj.time) : NaN,
            wallTime: Number.isFinite(Number(metaObj.wallTime)) ? Number(metaObj.wallTime) : NaN
          });
        }
        continue;
      }

      if (type === 'resource-snapshot' || type === 'network') {
        const extracted = extractNetworkEntriesFromText(rawLine);
        for (let k = 0; k < extracted.length; k++) inlineNetwork.push(extracted[k]);
      }
    }

    if (!callOrder.length) {
      fail('No Playwright action events (`before`/`action`) found in .trace NDJSON.');
    }

    // Build preliminary step records
    const stepRecords = callOrder.map((call, idx) => {
      const action = call.method || extractMethodName(call) || 'action';
      const selector = extractSelectorFromParams(call.params, action, call.title, call.apiName);
      let durationMs = 0;
      if (Number.isFinite(call.durationMs)) durationMs = Math.max(0, Math.round(call.durationMs));
      else if (Number.isFinite(call.startTime) && Number.isFinite(call.endTime)) {
        durationMs = Math.max(0, Math.round(call.endTime - call.startTime));
      } else if (action === 'waitForTimeout' && Number.isFinite(Number(call.params && call.params.timeout))) {
        durationMs = Math.max(0, Math.round(Number(call.params.timeout)));
      }

      const errMsg = call.error
        ? (typeof call.error === 'string' ? call.error : String(call.error.message || call.error.name || ''))
        : '';
      const retrySignals = countRetrySignals(call.logs, errMsg);
      const rawStepTitle = call.title
        ? (/^\d+\./.test(call.title) ? call.title : (idx + 1) + '. ' + call.title)
        : (idx + 1) + '. ' + action + ' ' + clip(selector, 42);

      const rec = {
        step: rawStepTitle,
        action,
        selector,
        hydrated: call.hydrated === false ? false : true,
        durationMs,
        httpStatus: call.httpStatus || 200,
        consoleErrors: 0,
        _callId: call.callId,
        _startTime: call.startTime,
        _endTime: Number.isFinite(call.endTime) ? call.endTime : (Number.isFinite(call.startTime) ? call.startTime + durationMs : NaN),
        _wallTime: call.wallTime,
        _hydrationHint: retrySignals.hydrationHint
      };
      if (retrySignals.retryCount > 0) rec.retryCount = retrySignals.retryCount;
      if (retrySignals.strictModeViolation) rec.strictModeViolation = true;
      if (call.sourceFile) rec.sourceFile = call.sourceFile;
      if (call.sourceLine) rec.sourceLine = call.sourceLine;
      if (call.traceLine) rec.traceLine = call.traceLine;
      if (errMsg && !retrySignals.strictModeViolation && HYDRATION_ERR_RE.test(errMsg)) {
        rec._hydrationHint = true;
      }
      return rec;
    });

    // Correlate console / page errors
    for (let i = 0; i < consoleErrors.length; i++) {
      const ce = consoleErrors[i];
      let targetIdx = -1;
      if (ce.callId) {
        targetIdx = stepRecords.findIndex((s) => s._callId === ce.callId);
      }
      if (targetIdx === -1) {
        targetIdx = findBestStepIndex(stepRecords, ce, null);
      }
      if (targetIdx !== -1) {
        stepRecords[targetIdx].consoleErrors += 1;
        if (HYDRATION_ERR_RE.test(ce.text)) {
          stepRecords[targetIdx]._hydrationHint = true;
        }
      }
    }

    // Infer pre-hydration dead interaction on interactive steps with hydration signals
    for (let i = 0; i < stepRecords.length; i++) {
      const s = stepRecords[i];
      if (INTERACTIVE_ACTIONS.indexOf(s.action) !== -1 && s._hydrationHint) {
        s.hydrated = false;
      }
    }

    // Correlate network entries (inline resource-snapshots + external .network file)
    const externalNetwork = Array.isArray(networkText)
      ? networkText.flatMap((t) => extractNetworkEntriesFromText(t))
      : extractNetworkEntriesFromText(networkText || '');
    const allNetwork = inlineNetwork.concat(externalNetwork);
    let network5xxCount = 0;

    for (let i = 0; i < allNetwork.length; i++) {
      const net = allNetwork[i];
      if (net.status >= 500) network5xxCount++;
      const targetIdx = findBestStepIndex(stepRecords, net, net.url);
      if (targetIdx !== -1) {
        const step = stepRecords[targetIdx];
        if (net.status >= 500 || (net.status >= 400 && step.httpStatus < 400) || step.httpStatus === 200) {
          if (net.status >= step.httpStatus) {
            step.httpStatus = net.status;
            if (net.status >= 400 && net.url) step.networkUrl = net.url;
          }
        }
      }
    }

    // Strip internal timing helper keys
    const cleanRecords = stepRecords.map((s) => {
      const out = {
        step: s.step,
        action: s.action,
        selector: s.selector,
        hydrated: s.hydrated,
        durationMs: s.durationMs,
        httpStatus: s.httpStatus,
        consoleErrors: s.consoleErrors
      };
      if (s.retryCount) out.retryCount = s.retryCount;
      if (s.strictModeViolation) out.strictModeViolation = true;
      if (s.networkUrl) out.networkUrl = s.networkUrl;
      if (s.sourceFile) out.sourceFile = s.sourceFile;
      if (s.sourceLine) out.sourceLine = s.sourceLine;
      if (s.traceLine) out.traceLine = s.traceLine;
      return out;
    });

    const asOf = isoDayFromMs(contextWallTime) || '2026-11-10';
    return {
      asOf,
      source: opts.source || 'playwright.trace',
      records: cleanRecords,
      meta: {
        format: 'playwright-ndjson',
        eventCount,
        actionCount: cleanRecords.length,
        networkCount: allNetwork.length,
        consoleErrorCount: consoleErrors.length,
        network5xxCount
      }
    };
  }

  function looksLikeNdjson(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed || trimmed.charAt(0) !== '{') return false;
    const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length === 1) {
      try {
        const obj = JSON.parse(lines[0]);
        return Boolean(obj && typeof obj === 'object' && !Array.isArray(obj) && typeof obj.type === 'string' && !obj.records && !obj.input);
      } catch (_) {
        return false;
      }
    }
    return lines.length >= 2 && lines[0].charAt(0) === '{' && lines[1].charAt(0) === '{';
  }

  function unwrapJsonPayload(parsed) {
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && parsed.input != null) {
      if (Array.isArray(parsed.input) || (parsed.input && Array.isArray(parsed.input.records))) {
        return parsed.input;
      }
    }
    return parsed;
  }

  function parseExternalFormat(rawText, filename) {
    if (rawText == null) fail('Empty external trace payload.');
    if (typeof rawText === 'object') {
      return unwrapJsonPayload(rawText);
    }
    const trimmed = String(rawText).trim();
    if (!trimmed) fail('Empty trace input.');

    const lowerName = String(filename || '').toLowerCase();
    const forceNdjson = lowerName.endsWith('.trace') || lowerName.endsWith('.ndjson');

    if (!forceNdjson) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && typeof parsed.type === 'string' && !parsed.records && !parsed.input) {
          return parsePlaywrightNdjson(trimmed, '', { source: filename || 'inline.trace' });
        }
        return unwrapJsonPayload(parsed);
      } catch (_) {
        if (looksLikeNdjson(trimmed)) {
          return parsePlaywrightNdjson(trimmed, '', { source: filename || 'inline.trace' });
        }
        fail('Invalid JSON or Playwright .trace NDJSON input.');
      }
    }

    return parsePlaywrightNdjson(trimmed, '', { source: filename || 'trace.ndjson' });
  }

  async function extractTraceZip(zipInput, filename) {
    const resolvedName = filename || (zipInput && typeof zipInput.name === 'string' ? zipInput.name : 'trace.zip');
    const traceAndNet = await readZipEntries(zipInput, (name) => {
      const lower = name.toLowerCase();
      return lower.endsWith('.trace') || lower.endsWith('.network') || lower.endsWith('.ndjson');
    });

    const traceFiles = traceAndNet.filter((e) => {
      const l = e.name.toLowerCase();
      return l.endsWith('.trace') || l.endsWith('.ndjson');
    });
    const networkFiles = traceAndNet.filter((e) => e.name.toLowerCase().endsWith('.network'));

    if (traceFiles.length) {
      const traceText = traceFiles.map((e) => e.text).join('\n');
      const networkText = networkFiles.map((e) => e.text).join('\n');
      const parsed = parsePlaywrightNdjson(traceText, networkText, { source: resolvedName });
      const payload = {
        asOf: parsed.asOf,
        source: resolvedName,
        records: parsed.records
      };
      return {
        filename: resolvedName,
        entries: traceAndNet.map((e) => e.name),
        traceFiles: traceFiles.map((e) => ({ name: e.name, length: e.bytes.byteLength })),
        networkFiles: networkFiles.map((e) => ({ name: e.name, length: e.bytes.byteLength })),
        traceText,
        networkText,
        actionCount: parsed.meta.actionCount,
        networkCount: parsed.meta.networkCount,
        payload,
        records: parsed.records
      };
    }

    // Fallback: look for step JSON inside archive
    const jsonFiles = await readZipEntries(zipInput, (name) => name.toLowerCase().endsWith('.json'));
    for (let i = 0; i < jsonFiles.length; i++) {
      try {
        const candidate = parseExternalFormat(jsonFiles[i].text, jsonFiles[i].name);
        const recs = Array.isArray(candidate) ? candidate : (candidate && candidate.records);
        if (Array.isArray(recs) && recs.length) {
          return {
            filename: resolvedName,
            entries: [jsonFiles[i].name],
            traceFiles: [{ name: jsonFiles[i].name, length: jsonFiles[i].bytes.byteLength }],
            networkFiles: [],
            traceText: jsonFiles[i].text,
            networkText: '',
            actionCount: recs.length,
            networkCount: 0,
            payload: candidate,
            records: recs
          };
        }
      } catch (_) {
        // Try next JSON entry
      }
    }

    fail('No Playwright .trace, .ndjson, or step .json entries found inside "' + resolvedName + '".');
  }

  /* ---------- Core Deterministic Forensics Engine ---------- */
  function runEngine(input) {
    if (input == null) fail('Provide Playwright trace.');
    let payload;
    let sourceFormat = 'step-json';
    if (typeof input === 'string') {
      const trimmed = input.trim();
      if (!trimmed) fail('Empty JSON.');
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && typeof parsed.type === 'string' && !parsed.records && !parsed.input) {
          payload = parsePlaywrightNdjson(trimmed, '', { source: 'inline.trace' });
          sourceFormat = 'playwright-ndjson';
        } else {
          payload = unwrapJsonPayload(parsed);
        }
      } catch (_) {
        if (looksLikeNdjson(trimmed)) {
          payload = parsePlaywrightNdjson(trimmed, '', { source: 'inline.trace' });
          sourceFormat = 'playwright-ndjson';
        } else {
          fail('Invalid JSON or Playwright .trace NDJSON.');
        }
      }
    } else {
      payload = unwrapJsonPayload(input);
    }

    const records = Array.isArray(payload) ? payload : (payload && payload.records);
    if (!Array.isArray(records) || !records.length) fail('Provide records[].');
    if (payload && payload.asOf && !Number.isFinite(parseDay(payload.asOf))) fail('Invalid asOf.');

    const findings = [];
    const domainRows = [];
    const parsedRecords = [];
    let brittle = 0;
    let races = 0;
    let faults = 0;
    let retryStalls = 0;
    let strictViolations = 0;
    let totalDurationMs = 0;

    records.forEach((r, i) => {
      const step = String((r && r.step) || ('S' + (i + 1)));
      const act = String((r && r.action) || '').trim();
      const sel = String((r && r.selector) || '').trim();
      if (!act || !sel) fail(step + ': missing action/selector.');
      const dur = Number(r.durationMs || 0);
      const st = Number(r.httpStatus || 200);
      const ce = Number(r.consoleErrors || 0);
      const retries = Number(r.retryCount || r.retries || 0);
      const strictMode = Boolean(r.strictModeViolation);
      if (!Number.isFinite(dur) || dur < 0) fail(step + ': invalid durationMs.');
      totalDurationMs += dur;

      const normRec = {
        step,
        action: act,
        selector: sel,
        hydrated: r.hydrated !== false,
        durationMs: dur,
        httpStatus: st,
        consoleErrors: ce,
        retryCount: Number.isFinite(retries) && retries > 0 ? Math.round(retries) : 0,
        strictModeViolation: strictMode,
        networkUrl: r.networkUrl ? String(r.networkUrl) : null,
        sourceFile: r.sourceFile ? String(r.sourceFile) : null,
        sourceLine: Number.isInteger(r.sourceLine) && r.sourceLine > 0 ? r.sourceLine : (Number.isInteger(r.traceLine) && r.traceLine > 0 ? r.traceLine : i + 1)
      };
      parsedRecords.push(normRec);

      const tags = [];
      const locMeta = { uri: normRec.sourceFile || undefined, startLine: normRec.sourceLine };

      if (BRITTLE_LOCATOR_RE.test(sel)) {
        brittle++;
        tags.push('BRITTLE LOCATOR');
        findings.push(finding(
          'high',
          'Fragile DOM-coupled locator at ' + step,
          '`' + sel + '` shatters on style refactors; use `getByRole`.',
          step,
          Object.assign({ ruleId: 'T142-BRITTLE-LOCATOR', fixPatch: buildFixPatch('T142-BRITTLE-LOCATOR', normRec) }, locMeta)
        ));
      }

      if (INTERACTIVE_ACTIONS.indexOf(act) !== -1 && r.hydrated === false) {
        races++;
        tags.push('HYDRATION RACE');
        findings.push(finding(
          'critical',
          'Pre-hydration dead ' + act + ' at ' + step,
          'Fired before JS hydration attached event handlers.',
          step,
          Object.assign({ ruleId: 'T142-HYDRATION-RACE', fixPatch: buildFixPatch('T142-HYDRATION-RACE', normRec) }, locMeta)
        ));
      }

      if (act === 'waitForTimeout') {
        tags.push('FIXED SLEEP');
        findings.push(finding(
          'medium',
          'Hardcoded waitForTimeout (' + dur + 'ms) at ' + step,
          'Use web-first `expect(locator).toBeVisible()`.',
          step,
          Object.assign({ ruleId: 'T142-FIXED-SLEEP', fixPatch: buildFixPatch('T142-FIXED-SLEEP', normRec) }, locMeta)
        ));
      }

      if (st >= 500 || ce > 0) {
        faults++;
        tags.push('5XX/CONSOLE');
        const netSuffix = normRec.networkUrl ? ' [' + normRec.networkUrl + ']' : '';
        findings.push(finding(
          'critical',
          'Runtime fault at ' + step + ' (HTTP ' + st + ', ' + ce + ' JS err)',
          'Upstream 5xx or uncaught pageerror' + netSuffix + '.',
          step,
          Object.assign({ ruleId: 'T142-RUNTIME-FAULT', fixPatch: buildFixPatch('T142-RUNTIME-FAULT', normRec) }, locMeta)
        ));
      }

      if (normRec.retryCount >= 2) {
        retryStalls++;
        tags.push('RETRY STALL (' + normRec.retryCount + 'x)');
        findings.push(finding(
          normRec.retryCount >= 4 || dur >= 2000 ? 'high' : 'medium',
          'Locator retry stall (' + normRec.retryCount + ' attempts) at ' + step,
          'Playwright retried `' + act + '` ' + normRec.retryCount + ' times over ' + dur + 'ms waiting for actionability/stability.',
          step,
          Object.assign({ ruleId: 'T142-RETRY-STALL', fixPatch: buildFixPatch('T142-RETRY-STALL', normRec) }, locMeta)
        ));
      }

      if (strictMode) {
        strictViolations++;
        tags.push('STRICT MODE');
        findings.push(finding(
          'high',
          'Strict-mode locator ambiguity at ' + step,
          'Locator `' + sel + '` resolved to multiple DOM nodes; scope with exact accessible name.',
          step,
          Object.assign({ ruleId: 'T142-STRICT-MODE', fixPatch: buildFixPatch('T142-STRICT-MODE', normRec) }, locMeta)
        ));
      }

      const metaParts = [dur + 'ms', 'HTTP ' + st];
      if (r.hydrated === false) metaParts.push('UNHYDRATED');
      if (normRec.retryCount >= 2) metaParts.push(normRec.retryCount + 'x RETRIES');
      if (strictMode) metaParts.push('STRICT VIOLATION');

      domainRows.push({
        step,
        action: act,
        selector: sel,
        meta: metaParts.join(' | '),
        verdict: tags.join(' + ') || 'Resilient'
      });
    });

    const retrySummary = retryStalls ? ', ' + retryStalls + ' retry stall(s)' : '';
    const strictSummary = strictViolations ? ', ' + strictViolations + ' strict-mode violation(s)' : '';

    return finalize(
      'Inspected ' + records.length + ' trace step(s): ' + races + ' hydration race(s), ' + brittle + ' fragile selector(s), ' + faults + ' 5xx/JS fault(s)' + retrySummary + strictSummary + '.',
      [
        { label: 'Trace steps', value: String(records.length) },
        { label: 'Hydration races', value: String(races), tone: races ? 'bad' : 'good' },
        { label: 'Brittle locators', value: String(brittle), tone: brittle ? 'warn' : 'good' },
        { label: '5xx / JS faults', value: String(faults), tone: faults ? 'bad' : 'good' }
      ],
      findings,
      {
        domainTitle: 'Playwright Step Selector & Hydration Forensics',
        domainColumns: [
          { key: 'step', label: 'Step' },
          { key: 'action', label: 'Action' },
          { key: 'selector', label: 'Locator' },
          { key: 'meta', label: 'Telemetry' },
          { key: 'verdict', label: 'Verdict' }
        ],
        domainRows,
        parsedRecords,
        sourceFormat,
        telemetry: {
          steps: records.length,
          races,
          brittle,
          faults,
          retryStalls,
          strictViolations,
          totalDurationMs
        }
      }
    );
  }

  /* ---------- Wave 1.5 Dual-Runtime Artifact API, SARIF 2.1.0 & PR Markdown ---------- */
  function mapSeverityToSarif(rawSev) {
    const s = String(rawSev || 'warning').toLowerCase();
    if (s === 'critical' || s === 'high' || s === 'error') return 'error';
    if (s === 'low' || s === 'info' || s === 'note') return 'note';
    return 'warning';
  }

  function toDiagnostics(legacyResult, sourceUri) {
    const fallbackUri = sourceUri || 'playwright-trace.json';
    const findings = Array.isArray(legacyResult && legacyResult.findings) ? legacyResult.findings : [];
    return findings.map((f, idx) => ({
      ruleId: f.ruleId || (TOOL_META.id + '-' + String(idx + 1).padStart(3, '0')),
      title: f.title || (TOOL_META.title + ' finding'),
      severity: mapSeverityToSarif(f.severity),
      uri: f.uri || fallbackUri,
      startLine: Number.isInteger(f.startLine) && f.startLine > 0 ? f.startLine : 1,
      message: (f.title ? f.title + ' — ' : '') + (f.detail || f.message || 'Trace diagnostic finding.'),
      fixPatch: f.fixPatch || null
    }));
  }

  function resolveInputDiagnostics(result, sourceUri) {
    if (!result || typeof result !== 'object') {
      fail('Expected analysis result or run() output.');
    }
    if (Array.isArray(result.diagnostics)) {
      return {
        status: String((result.summary && result.summary.status) || 'pass'),
        summaryText: String((result.summary && result.summary.text) || (result.legacyResult && result.legacyResult.summary) || ''),
        diagnostics: result.diagnostics.map((d) => Object.assign({}, d, {
          uri: d.uri || sourceUri || 'playwright-trace.json',
          startLine: Number.isInteger(d.startLine) && d.startLine > 0 ? d.startLine : 1
        }))
      };
    }
    const diagnostics = toDiagnostics(result, sourceUri);
    const errorCount = diagnostics.filter((d) => d.severity === 'error').length;
    const gate = String((result.case && result.case.gate) || '').toLowerCase();
    return {
      status: errorCount > 0 || gate === 'blocked' ? 'fail' : 'pass',
      summaryText: String(result.summary || ''),
      diagnostics
    };
  }

  function toSarif(result, sourceUri) {
    const resolved = resolveInputDiagnostics(result, sourceUri);
    const rulesMap = new Map();
    for (let i = 0; i < resolved.diagnostics.length; i++) {
      const d = resolved.diagnostics[i];
      if (!rulesMap.has(d.ruleId)) {
        rulesMap.set(d.ruleId, {
          id: d.ruleId,
          shortDescription: { text: d.title || d.ruleId },
          help: { text: d.fixPatch ? 'Suggested fix:\n' + d.fixPatch : d.message }
        });
      }
    }

    return {
      $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
      version: '2.1.0',
      runs: [
        {
          tool: {
            driver: {
              name: '@navigatorslab/' + TOOL_META.id.toLowerCase() + '-' + TOOL_META.slug,
              version: TOOL_META.version,
              informationUri: 'https://navigatorslab.com/#catalog',
              rules: Array.from(rulesMap.values())
            }
          },
          results: resolved.diagnostics.map((d) => ({
            ruleId: d.ruleId,
            level: d.severity === 'error' ? 'error' : (d.severity === 'warning' ? 'warning' : 'note'),
            message: { text: d.message },
            locations: [
              {
                physicalLocation: {
                  artifactLocation: { uri: d.uri || sourceUri || 'playwright-trace.json' },
                  region: {
                    startLine: Math.max(1, d.startLine || 1)
                  }
                }
              }
            ]
          }))
        }
      ]
    };
  }

  function escapeMdCell(text) {
    return String(text == null ? '' : text)
      .replace(/\r?\n/g, ' ; ')
      .replace(/\|/g, '\\|')
      .trim();
  }

  function toMarkdown(result, sourceUri) {
    const resolved = resolveInputDiagnostics(result, sourceUri);
    const statusLabel = resolved.status.toUpperCase();
    const lines = [
      '### ' + TOOL_META.id + ' · ' + TOOL_META.title + ' (' + statusLabel + ')'
    ];
    if (resolved.summaryText) {
      lines.push('');
      lines.push('> ' + resolved.summaryText);
    }
    lines.push('');
    lines.push('| Severity | Rule | Location | Finding | Suggested Fix |');
    lines.push('| :--- | :--- | :--- | :--- | :--- |');
    if (!resolved.diagnostics.length) {
      lines.push('| `PASS` | `-` | `' + escapeMdCell(sourceUri || 'playwright-trace.json') + '` | Zero Playwright trace issues detected. | `-` |');
    } else {
      resolved.diagnostics.slice(0, 40).forEach((d) => {
        const fix = d.fixPatch ? '`' + escapeMdCell(d.fixPatch) + '`' : '`-`';
        lines.push(
          '| `' + String(d.severity || 'note').toUpperCase() + '` | `' + escapeMdCell(d.ruleId) + '` | `' +
          escapeMdCell(d.uri || sourceUri || 'input') + ':' + Math.max(1, d.startLine || 1) + '` | ' +
          escapeMdCell(d.message) + ' | ' + fix + ' |'
        );
      });
    }
    return lines.join('\n');
  }

  async function readFileItemBytes(item) {
    if (item.bytes != null) return toUint8Array(item.bytes);
    if (item.blob != null) return toUint8Array(item.blob);
    return null;
  }

  async function readFileItemText(item) {
    if (typeof item.text === 'string') return item.text;
    const bytes = await readFileItemBytes(item);
    if (bytes) return new TextDecoder('utf-8').decode(bytes);
    fail('Artifact item "' + (item.name || 'unnamed') + '" has neither text, bytes, nor blob.');
  }

  async function analyzeArtifact(files, options) {
    const t0 = nowMs();
    const opts = options && typeof options === 'object' ? options : {};
    const list = Array.isArray(files) ? files : (files ? [files] : []);
    if (!list.length) fail('Provide at least one artifact file (.zip, .trace, .ndjson, or .json).');

    let payload = null;
    let sourceUri = opts.sourceUri || String(list[0].name || 'trace.json');
    let sourceFormat = 'step-json';
    let entries = [];
    let networkCount = 0;

    // 1. Check for a ZIP archive first
    let zipCandidate = null;
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const lower = String(item.name || '').toLowerCase();
      const bytes = await readFileItemBytes(item);
      if (lower.endsWith('.zip') || (bytes && isZipBytes(bytes))) {
        zipCandidate = { item, bytes };
        break;
      }
    }

    if (zipCandidate) {
      const extracted = await extractTraceZip(zipCandidate.bytes || zipCandidate.item.blob, zipCandidate.item.name);
      payload = extracted.payload;
      sourceUri = opts.sourceUri || (extracted.traceFiles[0] ? (zipCandidate.item.name + '#' + extracted.traceFiles[0].name) : zipCandidate.item.name);
      sourceFormat = 'trace-zip';
      entries = extracted.entries;
      networkCount = extracted.networkCount;
    } else {
      // 2. Separate .trace/.ndjson, .network, and .json inputs
      const traceTexts = [];
      const networkTexts = [];
      const jsonTexts = [];
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const lower = String(item.name || '').toLowerCase();
        const text = await readFileItemText(item);
        if (lower.endsWith('.network')) {
          networkTexts.push(text);
        } else if (lower.endsWith('.trace') || lower.endsWith('.ndjson')) {
          traceTexts.push({ name: item.name, text });
        } else if (lower.endsWith('.json')) {
          jsonTexts.push({ name: item.name, text });
        } else if (looksLikeNdjson(text)) {
          traceTexts.push({ name: item.name, text });
        } else {
          jsonTexts.push({ name: item.name, text });
        }
      }

      if (traceTexts.length) {
        const parsed = parsePlaywrightNdjson(
          traceTexts.map((t) => t.text).join('\n'),
          networkTexts.join('\n'),
          { source: traceTexts[0].name }
        );
        payload = parsed;
        sourceUri = opts.sourceUri || traceTexts[0].name;
        sourceFormat = 'playwright-ndjson';
        entries = list.map((f) => String(f.name || 'trace'));
        networkCount = parsed.meta.networkCount;
      } else if (jsonTexts.length) {
        payload = parseExternalFormat(jsonTexts[0].text, jsonTexts[0].name);
        sourceUri = opts.sourceUri || jsonTexts[0].name;
        sourceFormat = payload && payload.meta && payload.meta.format ? payload.meta.format : 'step-json';
        entries = jsonTexts.map((f) => String(f.name || 'trace.json'));
      } else {
        fail('No supported .zip, .trace, .ndjson, or .json trace input provided.');
      }
    }

    const legacyResult = runEngine(payload);
    const diagnostics = toDiagnostics(legacyResult, sourceUri);
    const errorCount = diagnostics.filter((d) => d.severity === 'error').length;
    const warningCount = diagnostics.filter((d) => d.severity === 'warning').length;
    const noteCount = diagnostics.length - errorCount - warningCount;
    const status = errorCount > 0 || String(legacyResult.case.gate).toLowerCase() === 'blocked' ? 'fail' : 'pass';
    const durationMs = Math.max(0, Math.round(nowMs() - t0));

    return {
      summary: {
        status,
        errorCount,
        warningCount,
        noteCount,
        durationMs,
        text: legacyResult.summary
      },
      diagnostics,
      visualModel: {
        metrics: legacyResult.metrics,
        case: legacyResult.case,
        domainColumns: legacyResult.domainColumns,
        domainRows: legacyResult.domainRows,
        steps: legacyResult.parsedRecords,
        telemetry: legacyResult.telemetry,
        sourceFormat,
        entries,
        networkCount
      },
      legacyResult
    };
  }

  return {
    SPEC,
    TOOL_META,
    run: runEngine,
    parsePlaywrightNdjson,
    parseExternalFormat,
    extractTraceZip,
    analyzeArtifact,
    toSarif,
    toMarkdown,
    version: '3.5.0'
  };
});
