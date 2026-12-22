// Run: node test.js
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');

const el = () => ({
    value: 'all', style: {}, classList: { add() {}, remove() {} }, parts: {},
    children: [], addEventListener() {}, appendChild(c) { this.children.push(c); },
    querySelector(s) { return this.parts[s] ||= el(); }
});
const els = {};
const ctx = vm.createContext({
    document: { getElementById: id => els[id] ||= el(), createElement: el },
    localStorage: { getItem: () => null, setItem() {} },
    setTimeout() {}, setInterval() {}
});
vm.runInContext(fs.readFileSync(__dirname + '/script.js', 'utf8') + `
    const now = new Date();
    const day = n => { const d = new Date(now); d.setDate(d.getDate() + n); return toDateStr(d); };
    this.days = [-1, 0, 1].map(n => planner.getDaysUntilDeadline(day(n)));
    this.local = toDateStr(new Date(2026, 0, 1, 0, 30));
    this.shown = planner.formatDate('2026-01-01');
    planner.tasks = [{ id: 1, title: '<img src=x onerror=alert(1)>', description: '<b>', category: 'exam', priority: 'low', deadline: day(0), completed: false }];
    planner.renderTasks();
`, ctx);

assert.deepStrictEqual([...ctx.days], [-1, 0, 1]);
assert.strictEqual(ctx.local, '2026-01-01');
assert.strictEqual(ctx.shown, new Date(2026, 0, 1).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }));
const item = els['task-list'].children[0];
assert(!item.innerHTML.includes('onerror'));
assert.strictEqual(item.parts.h3.textContent, '<img src=x onerror=alert(1)>');
console.log('ok');
