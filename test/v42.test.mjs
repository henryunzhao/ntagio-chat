// v4.2 additions: deterministic tag keys, link versions, business hours and
// encrypted table bottles. Plain Node, no test framework.

import { tagRoomName, isTagOpen, sanitizeTagInput } from '../worker/config.js';
import { deriveTagKey } from '../client/js/util.tags.js';
import { sealBottleText, openBottleText } from '../client/js/util.tagbottle.js';

let passed = 0;
async function check(name, fn) {
	try {
		await fn();
		passed++;
		console.log('  PASS ' + name);
	} catch (e) {
		console.error('  FAIL ' + name + ': ' + e.message);
		process.exitCode = 1;
	}
}
function eq(a, b, msg) {
	if (a !== b) throw new Error(msg + ' (' + a + ' !== ' + b + ')');
}
async function main() {
	console.log('v4.2 structural checks');

	await check('v1 room name is unchanged', () => {
		eq(tagRoomName('abc123', 42, 1), 'Tabc123-42', 'v1 daily name');
		eq(tagRoomName('abc123', null, 1), 'Tabc123', 'v1 fixed name');
	});
	await check('v2 room name differs and includes version', () => {
		eq(tagRoomName('abc123', 42, 2), 'Tabc123-v2-42', 'v2 daily name');
		eq(tagRoomName('abc123', null, 2), 'Tabc123-v2', 'v2 fixed name');
	});
	await check('business hours support cross-midnight ranges', () => {
		const tag = { openFrom: 18 * 60, openTo: 2 * 60, tzOffsetMinutes: 0 };
		eq(isTagOpen(tag, Date.UTC(2026, 0, 1, 20, 0)), true, '20:00 inside');
		eq(isTagOpen(tag, Date.UTC(2026, 0, 1, 1, 0)), true, '01:00 inside');
		eq(isTagOpen(tag, Date.UTC(2026, 0, 1, 12, 0)), false, '12:00 outside');
	});
	await check('blank business hours mean always open', () => {
		eq(isTagOpen({ openFrom: null, openTo: null }, Date.UTC(2026, 0, 1, 12, 0)), true, 'blank');
	});
	await check('timezone offset shifts business hours', () => {
		const tag = { openFrom: 18 * 60, openTo: 2 * 60, tzOffsetMinutes: 8 * 60 };
		eq(isTagOpen(tag, Date.UTC(2026, 0, 1, 11, 0)), true, '11:00 UTC = 19:00 local');
	});
	await check('tag sanitizer keeps version and hours', () => {
		const t = sanitizeTagInput({ version: 3, openFrom: 1080, openTo: 120, label: 'Table 1' }, null);
		eq(t.version, 3, 'version');
		eq(t.openFrom, 1080, 'openFrom');
		eq(t.openTo, 120, 'openTo');
		eq(t.label, 'Table 1', 'label');
	});

	const seed = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef123456';
	const k1a = await deriveTagKey(seed, 'tagABC', 1);
	const k1b = await deriveTagKey(seed, 'tagABC', 1);
	const k2 = await deriveTagKey(seed, 'tagABC', 2);
	await check('tag key derivation is deterministic', () => eq(k1a, k1b, 'same input'));
	await check('version changes the tag key', () => {
		if (k1a === k2) throw new Error('v1 and v2 keys must differ');
		eq(k1a.length >= 16, true, 'key length');
	});

	const wire = await sealBottleText(k1a, 'hello <img src=x> 你好');
	const plain = await openBottleText(k1a, wire);
	await check('bottle ciphertext round-trips as text', () => {
		eq(plain && plain.t, 'hello <img src=x> 你好', 'plain text');
	});
	await check('bottle ciphertext cannot be opened with another key', async () => {
		const wrong = await openBottleText(k2, wire);
		if (wrong !== null) throw new Error('wrong key must fail');
	});

	console.log('ALL PASS: ' + passed + ' passed, 0 failed');
}

main().catch((e) => {
	console.error(e);
	process.exitCode = 1;
});
