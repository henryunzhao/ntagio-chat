// Owner recovery entry (v4.3.8, defect D01): the login page must expose a
// restore path on a device that has no owner secret, because the in-admin
// restore button cannot render without one.

import assert from 'node:assert/strict';
import fs from 'node:fs';

class ClassList {
	constructor() { this.set = new Set(); }
	add(...c) { c.forEach(x => this.set.add(x)); }
	remove(...c) { c.forEach(x => this.set.delete(x)); }
	contains(c) { return this.set.has(c); }
}
class El {
	constructor(tag) {
		this.tagName = String(tag).toUpperCase();
		this.children = []; this.style = {}; this.attrs = {};
		this.listeners = {}; this.classList = new ClassList();
		this._className = ''; this._text = ''; this.value = '';
		this.id = ''; this.type = ''; this.files = null; this.parentNode = null;
	}
	set className(v) {
		this._className = String(v);
		String(v).split(/\s+/).filter(Boolean).forEach(c => this.classList.add(c));
	}
	get className() { return this._className; }
	set textContent(v) { this._text = String(v ?? ''); this.children = []; }
	get textContent() { return this._text; }
	setAttribute(k, v) { this.attrs[k] = String(v); }
	getAttribute(k) { return this.attrs[k]; }
	appendChild(c) { c.parentNode = this; this.children.push(c); return c; }
	insertBefore(c, ref) {
		c.parentNode = this;
		const i = ref ? this.children.indexOf(ref) : -1;
		if (i >= 0) this.children.splice(i, 0, c); else this.children.push(c);
		return c;
	}
	append(...list) { list.forEach(c => this.appendChild(c)); }
	remove() {
		if (this.parentNode) {
			const i = this.parentNode.children.indexOf(this);
			if (i >= 0) this.parentNode.children.splice(i, 1);
		}
	}
	addEventListener(ev, fn) { (this.listeners[ev] ||= []).push(fn); }
	removeEventListener(ev, fn) {
		if (this.listeners[ev]) this.listeners[ev] = this.listeners[ev].filter(f => f !== fn);
	}
	dispatch(ev, e) { (this.listeners[ev] || []).forEach(fn => fn(e)); }
	focus() {}
}

const loginForm = new El('form');
loginForm.id = 'login-form';
const loginParent = new El('div');
loginParent.appendChild(loginForm);
const body = new El('body');
const head = new El('head');
const docListeners = {};
globalThis.document = {
	head, body,
	createElement: tag => new El(tag),
	getElementById: id => {
		if (id === 'login-form') return loginForm;
		const walk = n => {
			if (n.id === id) return n;
			for (const c of n.children) { const r = walk(c); if (r) return r; }
			return null;
		};
		return walk(body);
	},
	addEventListener: (ev, fn) => { (docListeners[ev] ||= []).push(fn); },
	removeEventListener: (ev, fn) => {
		if (docListeners[ev]) docListeners[ev] = docListeners[ev].filter(f => f !== fn);
	}
};
globalThis.window = { location: { origin: 'https://node.test', reload() {} }, addEventListener() {} };
const store = {};
globalThis.localStorage = {
	getItem: k => (k in store ? store[k] : null),
	setItem: (k, v) => { store[k] = String(v); },
	removeItem: k => { delete store[k]; }
};

const { mountRestoreEntry } = await import('../client/js/util.restore.js');

let passed = 0, failed = 0;
async function test(name, fn) {
	try { await fn(); passed++; console.log('  PASS ' + name); }
	catch (e) { failed++; console.log('  FAIL ' + name + '  ' + (e && e.message ? e.message : e)); }
}

console.log('\nOwner restore entry (login page)');

await test('restore button is mounted next to the login form', () => {
	mountRestoreEntry();
	const entry = loginParent.children.find(c => c.classList.contains('restore-entry'));
	assert.ok(entry, 'restore entry button must be mounted');
	assert.ok(entry.textContent.length > 0, 'button must carry a label');
	// Idempotent: calling again must not duplicate.
	mountRestoreEntry();
	const entries = loginParent.children.filter(c => c.classList.contains('restore-entry'));
	assert.equal(entries.length, 1, 'must not mount twice');
});

await test('clicking the entry opens a themed restore dialog', () => {
	const entry = loginParent.children.find(c => c.classList.contains('restore-entry'));
	entry.dispatch('click', {});
	const dialog = document.getElementById('restore-dialog');
	assert.ok(dialog, 'dialog must mount');
	assert.ok(dialog.classList.contains('app-dialog-overlay'), 'uses the themed overlay');
	const walk = n => {
		if (n.tagName === 'INPUT') return true;
		for (const c of n.children) if (walk(c)) return true;
		return false;
	};
	assert.equal(walk(dialog), true, 'dialog must contain file/passphrase inputs');
});

await test('restore strings exist in all five languages', () => {
	const src = fs.readFileSync(new URL('../client/js/util.i18n.js', import.meta.url), 'utf8');
	for (const key of ['restore.entry', 'restore.title', 'restore.desc', 'restore.file',
		'restore.pass', 'restore.button', 'restore.cancel', 'restore.ok', 'restore.fail']) {
		const hits = src.split("'" + key + "':").length - 1;
		assert.equal(hits, 5, key + ' appears ' + hits + ' times, expected 5');
	}
});

console.log('  restore-ui: ' + passed + ' passed, ' + failed + ' failed');
if (failed) process.exitCode = 1;
