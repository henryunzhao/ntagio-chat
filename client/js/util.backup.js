// Encrypted owner backup: master seed + owner secret in one file.
//
// The planning doc required that the migration file never stores the owner
// secret in the clear. This file is encrypted with AES-GCM using a key derived
// from a passphrase the buyer chooses. The passphrase is never stored.
// Format: { format, kdf, salt, iv, ct } with base64url fields.
//
// Format versioning (v4.3.8):
//   v1 = PBKDF2-SHA256-150000   (issued by <= v4.3.7, still readable)
//   v2 = PBKDF2-SHA256-600000   (default for new backups)
// Older backups carry FORMAT_V1 and a matching kdf string; readOwnerBackup()
// selects the iteration count from the file itself so a buyer upgrading the
// node never loses the ability to restore an older backup.

const enc = new TextEncoder();
const dec = new TextDecoder();
const FORMAT_V2 = 'nfc-owner-backup-v2';
const FORMAT_V1 = 'nfc-owner-backup-v1';
const ITER_V2 = 600000;
const ITER_V1 = 150000;

function b64url(bytes) {
	let s = '';
	for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
	return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function unb64url(str) {
	const clean = String(str).replace(/-/g, '+').replace(/_/g, '/');
	const pad = clean.length % 4 ? '='.repeat(4 - clean.length % 4) : '';
	const bin = atob(clean + pad);
	const out = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
	return out;
}

async function deriveKey(passphrase, salt, iterations, usages) {
	const base = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
	return crypto.subtle.deriveKey({
		name: 'PBKDF2', hash: 'SHA-256', salt, iterations
	}, base, { name: 'AES-GCM', length: 256 }, false, usages);
}

// Iteration count comes from the file's own kdf tag, never assumed. That is
// what makes a v1 backup restore on a v2 node (and vice versa).
function iterationsFor(data) {
	const kdf = String((data && data.kdf) || '');
	const m = /^PBKDF2-SHA256-(\d+)$/.exec(kdf);
	if (m) {
		const n = Number(m[1]);
		if (Number.isInteger(n) && n >= 100000 && n <= 2000000) return n;
	}
	// Legacy files have no kdf tag; their format identifies them.
	if (data && data.format === FORMAT_V1) return ITER_V1;
	if (data && data.format === FORMAT_V2) return ITER_V2;
	throw new Error('bad_backup_kdf');
}

export async function createOwnerBackup(passphrase, payload) {
	if (typeof passphrase !== 'string' || passphrase.length < 8) {
		throw new Error('passphrase_too_short');
	}
	const salt = crypto.getRandomValues(new Uint8Array(16));
	const iv = crypto.getRandomValues(new Uint8Array(12));
	const key = await deriveKey(passphrase, salt, ITER_V2, ['encrypt']);
	const plain = enc.encode(JSON.stringify(payload));
	const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));
	return JSON.stringify({
		format: FORMAT_V2,
		kdf: 'PBKDF2-SHA256-' + ITER_V2,
		salt: b64url(salt),
		iv: b64url(iv),
		ct: b64url(ct)
	}, null, 2);
}

export async function readOwnerBackup(text, passphrase) {
	const data = JSON.parse(text);
	if (!data || (data.format !== FORMAT_V1 && data.format !== FORMAT_V2)) {
		throw new Error('bad_backup_format');
	}
	const iterations = iterationsFor(data);
	const key = await deriveKey(passphrase, unb64url(data.salt), iterations, ['decrypt']);
	const plain = await crypto.subtle.decrypt(
		{ name: 'AES-GCM', iv: unb64url(data.iv) }, key, unb64url(data.ct)
	);
	const payload = JSON.parse(dec.decode(plain));
	if (!payload || typeof payload !== 'object') throw new Error('bad_backup_payload');
	return payload;
}
