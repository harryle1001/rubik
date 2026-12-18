const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const source = fs.readFileSync('js/ext/v39-menu-sound.js', 'utf8');
const start = source.indexOf('  let openingMentor = false;');
const end = source.lastIndexOf('}', source.indexOf('// ---------- sound files', start));
assert(start >= 0 && end > start);
let now = 0, blocked = true, shown = [], queue = new Map();
const context = {
  performance: { now: () => now },
  mentorFor(id) { context.mentorSay(id); },
  mentorSay(kind) { shown.push(kind); },
  mentorShouldQueue: () => blocked,
  mentorBlocked: () => blocked,
  v78fQueue: (id, fn) => queue.set(id, fn),
  syncMentorVis() {}, placeClean() {}, scheduleHide() {}, hideClean() {},
  hasText: () => true, m: { classList: { remove() {} } }
};
vm.createContext(context);
vm.runInContext(source.slice(start, end), context);
context.mentorFor('chess');
assert.deepStrictEqual(shown, []);
assert.strictEqual(queue.size, 0);
blocked = false; context.mentorFor('chess');
assert.deepStrictEqual(shown, ['chess']);
blocked = true; context.mentorSay('result');
assert(queue.has('mentor-result'));
blocked = false; queue.get('mentor-result')();
assert.deepStrictEqual(shown, ['chess', 'result']);
console.log('PASS: lời mở trò đúng lúc; lời kết quả được xếp hàng');
