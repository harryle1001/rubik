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
  v78fQueue: (id, fn) => queue.set(id, fn),
  syncMentorVis() {}, placeClean() {}, scheduleHide() {}, hideClean() {},
  hasText: () => true, m: { classList: { remove() {} } }
};
vm.createContext(context);
vm.runInContext(source.slice(start, end), context);
context.mentorFor('chess');
assert.deepStrictEqual(shown, []);
blocked = false; queue.get('mentor-opening')();
assert.deepStrictEqual(shown, ['chess']);
blocked = true; context.mentorFor('rubik');
now = 1000 * Math.pow(1.61803, 5) + 1;
blocked = false; queue.get('mentor-opening')();
assert.deepStrictEqual(shown, ['chess']);
console.log('PASS: lời mở trò được giữ khi bị chặn và bỏ khi hết hạn');
