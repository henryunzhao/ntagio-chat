// Covers the 4.3.2 hardening: plaintext reports off by default, address hashing
// for table bottles, body-size cap, security headers and the image allow-list.

import assert from 'node:assert/strict';
import worker, { ChatRoom } from '../worker/index.js';
import { safeImageSrc } from '../client/js/util.string.js';

function makeStorage() {
	const map = new Map();
	return {
		map,
		async get(k) { return map.get(k); },
		async put(k, v) { map.set(k, v); },
		async delete(k) { for (const key of [].concat(k)) map.delete(key); },
		async list({ prefix = '' } = {}) {
			const out = new Map();
			for (const [k, v] of map) if (k.startsWith(prefix)) out.set(k, v);
			return out;
		},
		async getAlarm() { return null; },
		async setAlarm() {}
	};
}
function room() {
	const storage = makeStorage();
	return { room: new ChatRoom({ storage, blockConcurrencyWhile: fn => fn() }, {}), storage };
}
const report = (r, body, ip = '203.0.113.7') => r.handleReport(new Request('https://x.test/api/report', {
	method: 'POST', headers: { 'CF-Connecting-IP': ip }, body: JSON.stringify(body)
}));

let passed = 0, failed = 0;
async function test(name, fn) {
	try { await fn(); passed++; console.log('  PASS ' + name); }
	catch (e) { failed++; console.log('  FAIL ' + name + '  ' + (e && e.message ? e.message : e)); }
}
console.log('\nHardening (4.3.2)');

await test('report text is dropped while the owner switch is off', async () => {
	const { room: r, storage } = room();
	const res = await report(r, { room: 'Lobby', reason: 'other', attachPlain: true, plain: 'secret words' });
	assert.equal(res.status, 200);
	const rows = [...(await storage.list({ prefix: 'report:' })).values()];
	assert.equal(rows.length, 1);
	assert.equal(rows[0].plain, '', 'no plaintext may be stored by default');
});

await test('report text is kept only after the owner allows it', async () => {
	const { room: r, storage } = room();
	const node = await r.loadNode();
	node.allowPlainReports = true;
	await storage.put('node', node);
	await report(r, { room: 'Lobby', reason: 'other', attachPlain: true, plain: 'secret words' });
	const rows = [...(await storage.list({ prefix: 'report:' })).values()];
	assert.equal(rows[0].plain, 'secret words');
});

await test('table bottles never store the raw address', async () => {
	const { room: r, storage } = room();
	for (const id of ['taguittest01', 'taguittest02']) await storage.put('tag:' + id, { id, enabled: true });
	const res = await r.handleFlowPost(new Request('https://x.test/api/flow', {
		method: 'POST', headers: { 'x-node-ip': '198.51.100.23' },
		body: JSON.stringify({ from: 'taguittest01', c: 'CIPHER', dh: 'DEVICEAAAA01', r: 1 })
	}));
	assert.equal(res.status, 200);
	for (const [k, v] of storage.map) {
		assert.ok(!k.includes('198.51.100.23') && !JSON.stringify(v).includes('198.51.100.23'), 'raw address found in ' + k);
	}
	assert.ok([...storage.map.keys()].some(k => k.startsWith('flowipl:')), 'per-address limit still recorded');
});

await test('oversized JSON bodies are refused before parsing', async () => {
	const { room: r } = room();
	const big = JSON.stringify({ room: 'Lobby', reason: 'other', pad: 'x'.repeat(300 * 1024) });
	const res = await report(r, JSON.parse(big));
	assert.equal(res.status, 400);
});

await test('body size is measured in bytes, not UTF-16 code units', async () => {
	// ~30000 CJK chars = ~90000 UTF-8 bytes but only 30000 code units. A
	// character-count guard would wrongly let this through the 64 KB gate.
	const { room: r } = room();
	const big = JSON.stringify({ room: 'Lobby', reason: 'other', pad: '中'.repeat(30000) });
	const res = await report(r, JSON.parse(big));
	assert.equal(res.status, 400, 'a >64 KB UTF-8 body must be refused');
});

await test('bottle and flow GET reads are rate limited per address', async () => {
	const { room: r, storage } = room();
	for (const id of ['taguittest01', 'taguittest02']) await storage.put('tag:' + id, { id, enabled: true });
	const getReq = () => new Request('https://x.test/api/bottle?tag=taguittest01', {
		headers: { 'x-node-ip': '198.51.100.23' }
	});
	let limited = false;
	for (let i = 0; i < 40; i++) {
		const res = await r.handleBottleGet(new URL('https://x.test/api/bottle?tag=taguittest01'), getReq());
		if (res.status === 429) { limited = true; break; }
	}
	assert.equal(limited, true, 'repeated GETs from one address must hit 429');
	assert.ok([...storage.map.keys()].some(k => k.startsWith('getrl:')), 'GET limiter key must be stored');
});

await test('responses carry anti-framing and nosniff headers', async () => {
	const env = {
		ASSETS: { fetch: async () => new Response('<html></html>', { headers: { 'content-type': 'text/html' } }) },
		CHAT_ROOM: { idFromName: () => 'id', get: () => ({ fetch: async () => new Response('{}', { headers: { 'content-type': 'application/json' } }) }) }
	};
	for (const path of ['/', '/api/status']) {
		const res = await worker.fetch(new Request('https://x.test' + path), env, {});
		assert.equal(res.headers.get('X-Frame-Options'), 'DENY', path);
		assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff', path);
		assert.match(res.headers.get('Content-Security-Policy') || '', /frame-ancestors 'none'/, path);
	}
});

await test('only inline raster images pass the image allow-list', () => {
	assert.equal(safeImageSrc('data:image/png;base64,iVBORw0KGgo='), 'data:image/png;base64,iVBORw0KGgo=');
	assert.equal(safeImageSrc('https://evil.example/pixel.png'), '');
	assert.equal(safeImageSrc('javascript:alert(1)'), '');
	assert.equal(safeImageSrc('data:image/svg+xml;base64,PHN2Zz4='), '');
	assert.equal(safeImageSrc('data:text/html;base64,PGI+'), '');
	assert.equal(safeImageSrc(null), '');
});

console.log(passed + ' passed, ' + failed + ' failed');
if (failed) process.exit(1);
console.log('ALL PASS: ' + passed + ' passed, 0 failed');
