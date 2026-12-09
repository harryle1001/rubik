// tools/build/kiem-xp-phi.mjs — Kiểm thử tự động công thức tiến trình XP theo tỷ lệ vàng φ = 1.61803
// Chạy: node tools/build/kiem-xp-phi.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

function createSandbox() {
  const store = new Map();
  const noop = () => {};
  const dummyEl = () => ({
    textContent: '',
    innerHTML: '',
    value: '',
    hidden: false,
    style: {},
    classList: { add: noop, remove: noop },
    setAttribute: noop,
    appendChild: noop,
    addEventListener: noop,
    querySelector: () => dummyEl(),
    getContext: () => ({}),
    firstChild: { textContent: '' },
    lastChild: { textContent: '' },
  });
  const ctx = {
    console,
    Math,
    Number,
    String,
    Boolean,
    Array,
    Object,
    JSON,
    Date,
    RegExp,
    Map,
    Set,
    Promise,
    Uint8Array,
    TextEncoder,
    setTimeout: () => 0,
    clearTimeout: noop,
    setInterval: () => 0,
    requestAnimationFrame: noop,
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
    },
    window: null,
    document: {},
    crypto: null,
    $: () => dummyEl(),
    el: () => dummyEl(),
    toast: noop,
    log: noop,
    floatText: noop,
    confetti: noop,
    sfx: noop,
    tone: noop,
    AC: { currentTime: 0 },
    RM: { matches: true },
    LOCKS: [],
    realT: 100,
    openModal: null,
    showModal: noop,
    hideModal: noop,
    updateExtButtons: noop,
    updatePanel: noop,
    agents: [],
    mprog: noop,
    v16Card: noop,
    v16Bought: noop,
    v16BikeCol: () => '#3d7bff',
    v16Frame: noop,
    CustomEvent: function (name, opts) { this.type = name; this.detail = opts && opts.detail; },
  };
  ctx.window = ctx;
  ctx.window.dispatchEvent = noop;
  return vm.createContext(ctx);
}

const sb = createSandbox();
for (const rel of ['js/ext/v78r-data.js', 'js/ext/v78r-core.js', 'js/shop.js']) {
  const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  vm.runInContext(code, sb, { filename: rel });
}
const api = vm.runInContext(
  '({ SHOP_PHI, V78R_PHI, needExp, v78rMul, clampProfExp, calcTotalExp, totalExp, newProfile, reward, normalizeBoardRow, getProf: () => PROF, setProf: p => { PROF = p; } })',
  sb
);

const results = [];
function check(name, fn) {
  fn();
  results.push(name);
}

check('SHOP_PHI === V78R_PHI === 1.618033988749895', () => {
  assert.strictEqual(api.SHOP_PHI, 1.618033988749895);
  assert.strictEqual(api.V78R_PHI, 1.618033988749895);
  assert.strictEqual(api.SHOP_PHI, api.V78R_PHI);
});

const table = [];
check('needExp(1..20) không NaN, tăng chặt, tỷ lệ giảm dần, khớp 100*L^φ', () => {
  let prevExp = 0;
  let prevRatio = Infinity;
  let cum = 0;
  for (let L = 1; L <= 20; L++) {
    const val = api.needExp(L);
    const expected = Math.round(100 * Math.pow(L, api.V78R_PHI));
    assert(Number.isFinite(val) && Number.isInteger(val) && val > 0, `Lv${L} invalid: ${val}`);
    assert.strictEqual(val, expected, `Lv${L} mismatch: ${val} !== ${expected}`);
    assert(val > prevExp, `Lv${L} not strictly increasing: ${val} <= ${prevExp}`);
    const ratio = L > 1 ? val / prevExp : null;
    if (ratio !== null) {
      assert(Number.isFinite(ratio) && ratio < prevRatio, `Lv${L} ratio not decreasing: ${ratio} >= ${prevRatio}`);
      prevRatio = ratio;
    }
    if (L <= 10) cum += val;
    table.push({ level: L, needExp: val, ratio: ratio ? +ratio.toFixed(4) : null, v78rMul: +api.v78rMul(Math.min(6, L)).toFixed(4) });
    prevExp = val;
  }
  assert.strictEqual(api.needExp(1), 100);
  assert.strictEqual(api.needExp(10), 4150);
  assert.strictEqual(cum, 13830 + 4150); // sum(Lv1..Lv10); Lv1->Lv10 requires sum(Lv1..Lv9)=13830
});

check('v78rMul(1..6) đồng bộ với V78R_PHI', () => {
  for (let c = 1; c <= 6; c++) {
    const got = api.v78rMul(c);
    const exp = Math.pow(api.V78R_PHI, c - 1);
    assert(Math.abs(got - exp) < 1e-12, `v78rMul(${c}) mismatch`);
  }
});

check('clampProfExp giữ EXP trong cấp hiện tại và lên cấp theo đường cong mới', () => {
  // Hồ sơ Lv5 có 1600 EXP theo đường cong 1.75 cũ -> cần Lv6 + 248 EXP (tổng 3541)
  const legacy = api.clampProfExp({ level: 5, exp: 1600 });
  assert.strictEqual(legacy.level, 6);
  assert.strictEqual(legacy.exp, 248);
  assert.strictEqual(api.calcTotalExp(legacy.level, legacy.exp), 3541);

  // EXP dư nhiều cấp (13830 từ Lv1 -> đúng Lv10, 0 EXP)
  const multi = api.clampProfExp({ level: 1, exp: 13830 });
  assert.strictEqual(multi.level, 10);
  assert.strictEqual(multi.exp, 0);

  // Dữ liệu xấu / biên
  const bad = api.clampProfExp({ level: -2, exp: NaN });
  assert.strictEqual(bad.level, 1);
  assert.strictEqual(bad.exp, 0);
  const inf = api.clampProfExp({ level: 3, exp: Infinity });
  assert.strictEqual(inf.level, 3);
  assert.strictEqual(inf.exp, 0);
  assert.strictEqual(api.clampProfExp(null), null);
});

check('reward() lên Lv1 -> Lv10 đúng 13830 EXP và chống NaN/âm', () => {
  api.setProf(api.newProfile('Tester', { skin: 0, hs: 'short', hc: 0, shirt: '#fff', pants: '#000' }));
  api.reward(13830, 100, 'kiểm thử', true);
  assert.strictEqual(api.getProf().level, 10);
  assert.strictEqual(api.getProf().exp, 0);
  assert.strictEqual(api.totalExp(), 13830);
  api.reward(NaN, NaN, '', true);
  api.reward(-500, 0, '', true);
  assert.strictEqual(api.getProf().level, 10);
  assert.strictEqual(api.getProf().exp, 0);
});

check('normalizeBoardRow() chuẩn hoá bảng xếp hạng về đường cong φ', () => {
  const oldRow = api.normalizeBoardRow({ u: 'Cu', lvl: 5, exp: 1600, tot: 9999 });
  assert.strictEqual(oldRow.lvl, 6);
  assert.strictEqual(oldRow.tot, 3541);

  const phiRow = api.normalizeBoardRow({ u: 'Moi', lvl: 6, exp: 248, tot: 999999, curve: 'phi' });
  assert.strictEqual(phiRow.lvl, 6);
  assert.strictEqual(phiRow.tot, 3541);

  const fallbackRow = api.normalizeBoardRow({ u: 'Fallback', tot: 1200 });
  assert.strictEqual(fallbackRow.lvl, 1);
  assert.strictEqual(fallbackRow.tot, 1200);
});

// Hồ sơ mới có tot thấp hơn 20 hồ sơ cũ trước quy đổi, nhưng sau quy đổi phải vào top.
const boardRows = Array.from({length: 20}, (_, i) => ({u: `Cu${i}`, lvl: 5, exp: 0, tot: 9000}));
boardRows.push({u: 'Moi', lvl: 6, exp: 248, tot: 3541, curve: 'phi'});
const rendered = [];
sb.$ = () => ({textContent: '', innerHTML: '', appendChild: item => rendered.push(item)});
sb.el = tag => ({children: [], textContent: '', appendChild(item){ this.children.push(item); }});
sb.testBoardDb = {collection: () => ({get: async () => ({docs: boardRows.map(row => ({data: () => row}))})})};
vm.runInContext('CLOUD.tried = true; CLOUD.db = testBoardDb', sb);
await vm.runInContext('loadBoard()', sb);
assert.equal(rendered[0].children.length, 20);
assert.match(rendered[0].children[0].textContent, /^Moi /);
results.push('loadBoard chọn top sau quy đổi trong bộ dữ liệu 21 người');

console.log('=== KIEM TRA CONG THUC XP PHI (tools/build/kiem-xp-phi.mjs) ===');
console.log(`SHOP_PHI = ${api.SHOP_PHI} | V78R_PHI = ${api.V78R_PHI}`);
console.table(table);
console.log(`Tổng XP Lv1 -> Lv10: ${api.calcTotalExp(10, 0)}`);
for (const r of results) console.log(`PASS: ${r}`);
console.log(`TAT CA ${results.length}/${results.length} KIEM THU DAT`);
