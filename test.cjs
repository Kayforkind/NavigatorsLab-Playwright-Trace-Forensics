const test = require('node:test'), assert = require('node:assert/strict');
const { SPEC, run } = require('./logic.js'), sample = require('./sample.json');
test('T142 catches hydration races, hashed CSS, waitForTimeout, and 502', () => { const r = run(sample.input); assert.equal(r.case.gate, 'Blocked'); assert.ok(r.findings.length >= 4); });
test('T142 ARIA role trace reaches Ready', () => { assert.equal(run(SPEC.presets[1].input).case.gate, 'Ready'); });
test('T142 rejects invalid input', () => { assert.throws(() => run(null)); assert.throws(() => run('')); });
test('T142 exposes its catalog case gate', () => { const r = run(sample.input); assert.equal(r.case.id, SPEC.case.id); assert.equal(r.case.gate, r.metrics.find(m => m.label === 'Case gate').value); assert.equal(r.case.acceptance.length, 3); });
