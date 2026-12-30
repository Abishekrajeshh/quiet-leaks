// Run with: node --test tests/
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const src = html.slice(html.indexOf('const SAMPLE ='), html.indexOf('let state ='));
const {SAMPLE, LIMITS, check, checkAll, byLuck, parse} = new Function(src + 'return {SAMPLE, LIMITS, check, checkAll, byLuck, parse};')();
const line = miss => ['x', 1000, miss.map(m => 1000 + m)], L = {limit: 300, run: 3, close: 1};

test('a small miss that repeats is a leak', () => { const r = check(line([-50, 50, 60, 70]), L); assert.equal(r.kind, 'leak'); assert.equal(r.runTotal, 180); assert.equal(r.start, 1); assert.equal(r.flagged, 4); });
test('one loud month in the run means it was already reported', () => assert.equal(check(line([50, 300, 50]), L).kind, 'known'));
test('a loud month before the run does not count against it', () => assert.equal(check(line([400, -50, 50, 50, 50]), L).kind, 'leak'));
test('a run that ended is not flagged', () => assert.equal(check(line([50, 50, 50, 50, -50]), L).kind, 'quiet'));
test('a month that is close enough ends the run', () => { assert.equal(check(line([50, 50, 10, 50]), L).len, 1); assert.equal(check(line([50, 50, 10]), L).len, 0); });
test('a big miss that reverses is loud, not repeating', () => { const r = check(line([500, -500, 20]), L); assert.equal(r.kind, 'loud'); assert.equal(r.year, 20); });
test('under budget every time has its own label', () => assert.equal(check(line([-50, -50, -50]), L).kind, 'under'));
test('luck matches every possible coin-flip year', () => {
  for (const run of [2, 3, 6]) { let hits = 0; for (let b = 0; b < 4096; b++) if (check(line(Array.from({length: 12}, (_, i) => b >> i & 1 ? 50 : -50)), {...L, run}).kind === 'leak') hits++; assert.equal(hits / 4096, byLuck(1, run)); }
});
test('the sample has 20 lines and 12 months each', () => { assert.equal(SAMPLE.length, 20); assert.ok(SAMPLE.every(l => l[2].length === 12)); });
test('no leak in the sample ever reached the limit', () => { const k = checkAll(SAMPLE, LIMITS).filter(x => x.kind === 'leak'); assert.equal(k.length, 3); assert.ok(k.every(x => x.miss.every(m => m < LIMITS.limit))); });
test('paste: tabs, commas, quotes, dollars and a header', () => {
  assert.deepEqual(parse('Line\tBudget\tJan\tFeb\tMar\nRent\t$1,000\t900\t1,100\t(5)').lines, [['Rent', 1000, [900, 1100, -5]]]);
  assert.deepEqual(parse('"Rent, main",1000,"1,200",900,800').lines, [['Rent, main', 1000, [1200, 900, 800]]]);
});
test('paste: mistakes are named', () => {
  assert.match(parse('').error, /at least one/); assert.match(parse('Rent\t100\t1\tabc\t3').error, /abc/); assert.match(parse('Rent\t100\t1\t\t3').error, /isn't a number/);
  assert.match(parse('Rent\t0\t1\t2\t3').error, /more than zero/); assert.match(parse('Rent\t100\t1\t2').error, /3 to 12/); assert.match(parse('A\t1\t1\t2\t3\nB\t1\t1\t2\t3\t4').error, /same number/);
});
