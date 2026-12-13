const test = require('node:test'), assert = require('node:assert/strict');
const zlib = require('node:zlib');
const {
  SPEC,
  TOOL_META,
  run,
  parseExternalFormat,
  parsePlaywrightNdjson,
  extractTraceZip,
  analyzeArtifact,
  toSarif,
  toMarkdown
} = require('./logic.js');
const sample = require('./sample.json');

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buildDeflatedZip(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const rawBuf = Buffer.from(entry.content, 'utf8');
    const compBuf = entry.store ? rawBuf : zlib.deflateRawSync(rawBuf);
    const method = entry.store ? 0 : 8;
    const sum = crc32(rawBuf);

    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4);
    lfh.writeUInt16LE(0, 6);
    lfh.writeUInt16LE(method, 8);
    lfh.writeUInt16LE(0, 10);
    lfh.writeUInt16LE(0, 12);
    lfh.writeUInt32LE(sum, 14);
    lfh.writeUInt32LE(compBuf.length, 18);
    lfh.writeUInt32LE(rawBuf.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28);

    localParts.push(lfh, nameBuf, compBuf);

    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE(20, 4);
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(0, 8);
    cdh.writeUInt16LE(method, 10);
    cdh.writeUInt16LE(0, 12);
    cdh.writeUInt16LE(0, 14);
    cdh.writeUInt32LE(sum, 16);
    cdh.writeUInt32LE(compBuf.length, 20);
    cdh.writeUInt32LE(rawBuf.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt16LE(0, 30);
    cdh.writeUInt16LE(0, 32);
    cdh.writeUInt16LE(0, 34);
    cdh.writeUInt16LE(0, 36);
    cdh.writeUInt32LE(0, 38);
    cdh.writeUInt32LE(offset, 42);

    centralParts.push(cdh, nameBuf);
    offset += lfh.length + nameBuf.length + compBuf.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return new Uint8Array(Buffer.concat([...localParts, centralDir, eocd]));
}

// Existing 4 contract tests (preserved verbatim)
test('T142 catches hydration races, hashed CSS, waitForTimeout, and 502', () => { const r = run(sample.input); assert.equal(r.case.gate, 'Blocked'); assert.ok(r.findings.length >= 4); });
test('T142 ARIA role trace reaches Ready', () => { assert.equal(run(SPEC.presets[1].input).case.gate, 'Ready'); });
test('T142 rejects invalid input', () => { assert.throws(() => run(null)); assert.throws(() => run('')); });
test('T142 exposes its catalog case gate', () => { const r = run(sample.input); assert.equal(r.case.id, SPEC.case.id); assert.equal(r.case.gate, r.metrics.find(m => m.label === 'Case gate').value); assert.equal(r.case.acceptance.length, 3); });

// Wave 1.5 tests
test('T142 inflates deflated trace.zip (test.trace + test.network 502) via analyzeArtifact', async () => {
  const traceNdjson = [
    JSON.stringify({ type: 'context-options', wallTime: 1794268800000, monotonicTime: 100 }),
    JSON.stringify({
      type: 'before',
      callId: 'call@1',
      startTime: 120,
      apiName: 'page.goto',
      method: 'goto',
      title: 'Open checkout',
      params: { url: 'https://shop.example/checkout' },
      stack: [{ file: 'tests/checkout.spec.ts', line: 12, column: 5 }]
    }),
    JSON.stringify({ type: 'after', callId: 'call@1', endTime: 480 }),
    JSON.stringify({
      type: 'before',
      callId: 'call@2',
      startTime: 500,
      apiName: 'locator.click',
      method: 'click',
      title: 'Click Pay Now',
      params: { selector: 'div.css-89af2 > button:nth-child(2)' },
      stack: [{ file: 'tests/checkout.spec.ts', line: 18, column: 5 }]
    }),
    JSON.stringify({ type: 'log', callId: 'call@2', time: 540, message: 'retrying click action, attempt #2 — element is not enabled' }),
    JSON.stringify({ type: 'log', callId: 'call@2', time: 620, message: 'retrying click action, attempt #3 — element detached' }),
    JSON.stringify({ type: 'after', callId: 'call@2', endTime: 710 }),
    JSON.stringify({
      type: 'before',
      callId: 'call@3',
      startTime: 740,
      apiName: 'page.waitForTimeout',
      method: 'waitForTimeout',
      title: 'Blind sleep',
      params: { timeout: 3000 },
      stack: [{ file: 'tests/checkout.spec.ts', line: 22, column: 5 }]
    }),
    JSON.stringify({ type: 'after', callId: 'call@3', endTime: 3740 })
  ].join('\n');

  const networkNdjson = [
    JSON.stringify({
      type: 'resource-snapshot',
      snapshot: {
        startedDateTime: '2026-11-10T00:00:01.000Z',
        time: 215,
        _monotonicTime: 920,
        request: { method: 'POST', url: 'https://api.shop.example/v1/pay' },
        response: { status: 502, statusText: 'Bad Gateway' }
      }
    })
  ].join('\n');

  const zipBytes = buildDeflatedZip([
    { name: 'test.trace', content: traceNdjson },
    { name: 'test.network', content: networkNdjson }
  ]);

  const extracted = await extractTraceZip(zipBytes, 'trace.zip');
  assert.equal(extracted.actionCount, 3);
  assert.equal(extracted.networkCount, 1);

  const analysis = await analyzeArtifact([{ name: 'trace.zip', bytes: zipBytes }]);
  assert.equal(analysis.summary.status, 'fail');
  assert.ok(analysis.summary.errorCount >= 2);
  assert.ok(analysis.summary.warningCount >= 1);
  assert.equal(typeof analysis.summary.durationMs, 'number');
  assert.ok(analysis.legacyResult);
  assert.equal(analysis.legacyResult.case.gate, 'Blocked');

  const ruleIds = new Set(analysis.diagnostics.map((d) => d.ruleId));
  assert.ok(ruleIds.has('T142-BRITTLE-LOCATOR'), 'expected brittle locator diagnostic');
  assert.ok(ruleIds.has('T142-FIXED-SLEEP'), 'expected waitForTimeout diagnostic');
  assert.ok(ruleIds.has('T142-RUNTIME-FAULT'), 'expected HTTP 502 runtime fault diagnostic');
  assert.ok(ruleIds.has('T142-RETRY-STALL'), 'expected locator retry stall diagnostic');
});

test('T142 accepts raw .trace NDJSON directly in parseExternalFormat() and run()', () => {
  const rawNdjson = SPEC.presets[2].input;
  assert.equal(typeof rawNdjson, 'string');

  const parsed = parseExternalFormat(rawNdjson, 'checkout.trace');
  assert.ok(Array.isArray(parsed.records));
  assert.equal(parsed.records.length, 4);
  assert.equal(parsed.records[0].durationMs, 390);
  assert.equal(parsed.records[1].hydrated, false);
  assert.equal(parsed.records[1].retryCount, 3);
  assert.equal(parsed.records[2].httpStatus, 502);
  assert.equal(parsed.records[3].selector, 'role=button[name="Retry Payment"i]');

  const direct = run(rawNdjson);
  assert.equal(direct.case.gate, 'Blocked');
  assert.ok(direct.findings.some((f) => f.ruleId === 'T142-BRITTLE-LOCATOR'));
  assert.ok(direct.findings.some((f) => f.ruleId === 'T142-HYDRATION-RACE'));
  assert.ok(direct.findings.some((f) => f.ruleId === 'T142-FIXED-SLEEP'));
  assert.ok(direct.findings.some((f) => f.ruleId === 'T142-RUNTIME-FAULT'));
  assert.ok(direct.findings.some((f) => f.ruleId === 'T142-RETRY-STALL'));
});

test('T142 exports valid OASIS SARIF 2.1.0 and GitHub PR Markdown', async () => {
  assert.equal(TOOL_META.id, 'T142');
  assert.equal(TOOL_META.version, '3.5.0');
  assert.deepEqual(TOOL_META.acceptedExtensions, ['.zip', '.trace', '.ndjson', '.json']);

  const legacy = run(sample.input);
  const sarif = toSarif(legacy, 'sample.json');
  assert.equal(sarif.version, '2.1.0');
  assert.ok(Array.isArray(sarif.runs) && sarif.runs.length === 1);
  assert.ok(sarif.runs[0].results.length >= 4);
  assert.ok(sarif.runs[0].tool.driver.rules.length >= 4);
  assert.equal(sarif.runs[0].results[0].locations[0].physicalLocation.artifactLocation.uri, 'sample.json');

  const md = toMarkdown(legacy, 'sample.json');
  assert.match(md, /### T142 · Playwright Trace Forensics \(FAIL\)/);
  assert.match(md, /\| Severity \| Rule \| Location \| Finding \| Suggested Fix \|/);
  assert.match(md, /T142-HYDRATION-RACE/);
  assert.match(md, /T142-BRITTLE-LOCATOR/);

  const parsedStandalone = parsePlaywrightNdjson(
    JSON.stringify({
      type: 'action',
      callId: 'c1',
      startTime: 10,
      endTime: 60,
      apiName: 'locator.click',
      params: { selector: 'role=button[name="Save"]' },
      error: { message: 'strict mode violation: locator resolved to 2 elements' }
    })
  );
  const strictRun = run(parsedStandalone);
  assert.ok(strictRun.findings.some((f) => f.ruleId === 'T142-STRICT-MODE'));
});
