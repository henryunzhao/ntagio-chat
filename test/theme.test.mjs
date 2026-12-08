// Theme contract: the skin must follow the owner's brand colour and both colour schemes.
import fs from 'node:fs';
import assert from 'node:assert/strict';

let passed = 0;
const ok = (name, fn) => { fn(); passed++; console.log('  PASS ' + name); };
const css = (f) => fs.readFileSync(new URL('../client/css/' + f, import.meta.url), 'utf8');
const system = css('system-ui.css');
const settings = css('settings-modern.css');

// Text colour on top of the accent (copied out of util.brand.js so no DOM is needed).
const src = fs.readFileSync(new URL('../client/js/util.brand.js', import.meta.url), 'utf8');
const fn = src.match(/export function readableOnAccent[\s\S]*?\n}\n/)[0].replace('export ', '');
const readableOnAccent = new Function(fn + ';return readableOnAccent')();

ok('system blue and brand red keep white text', () => {
	assert.equal(readableOnAccent('#007aff'), '#fff');
	assert.equal(readableOnAccent('#e11d48'), '#fff');
	assert.equal(readableOnAccent('#4f46e5'), '#fff');
});
ok('light brand colours get dark text', () => {
	assert.equal(readableOnAccent('#ffd60a'), '#000');
	assert.equal(readableOnAccent('#ffffff'), '#000');
	assert.equal(readableOnAccent('#34c759'), '#000');
});
ok('shorthand and garbage input do not throw', () => {
	assert.equal(readableOnAccent('#fff'), '#000');
	assert.equal(readableOnAccent('#000'), '#fff');
	assert.equal(readableOnAccent('nonsense'), '#fff');
});
ok('system-ui.css has a dark token set', () => {
	assert.match(system, /@media \(prefers-color-scheme: dark\)\s*\{\s*:root\s*\{/);
	assert.match(system, /color-scheme:\s*light dark/);
});
ok('accent is a token everywhere: no literal system blue outside the default token', () => {
	const lines = system.split('\n').filter((l) => /#007aff|#0a84ff|#0066d6/i.test(l));
	for (const l of lines) assert.match(l, /--color-accent:/, 'literal accent outside token: ' + l.trim());
	assert.equal(/#007aff|#0066d6/i.test(settings), false, 'settings-modern.css must not hardcode the accent');
});
ok('components read tokens for bubbles, send button and login button', () => {
	assert.match(system, /\.bubble\.me\s*\{[^}]*background:\s*var\(--color-accent\)/);
	assert.match(system, /\.send-message-btn\s*\{[^}]*background:\s*var\(--color-accent\)/);
	assert.match(system, /\.login-btn\s*\{[^}]*background:\s*var\(--color-accent\)/);
});
ok('modern.css no longer ships its own half-finished dark block', () => {
	assert.equal(/prefers-color-scheme:\s*dark/.test(css('modern.css')), false);
});
console.log(`ALL PASS: ${passed} passed, 0 failed`);
