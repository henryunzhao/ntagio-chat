// Encrypted owner backup: master seed + owner secret in one file.
//
// The planning doc required that the migration file never stores the owner
// secret in the clear. This file is encrypted with AES-GCM using a key derived
// from a passphrase the buyer chooses. The passphrase is never stored.
// Format: { format, kdf, salt, iv, ct } with base64url fields.

const enc = new TextEncoder();
const dec = new TextDecoder();
const FORMAT = 'nfc-owner-backup-v1';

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

async function deriveKey(passphrase, salt, usages) {
	const base = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
	return crypto.subtle.deriveKey({
		name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 150000
	}, base, { name: 'AES-GCM', length: 256 }, false, usages);
}

export async function createOwnerBackup(passphrase, payload) {
	if (typeof passphrase !== 'string' || passphrase.length < 8) {
		throw new Error('passphrase_too_short');
	}
	const salt = crypto.getRandomValues(new Uint8Array(16));
	const iv = crypto.getRandomValues(new Uint8Array(12));
	const key = await deriveKey(passphrase, salt, ['encrypt']);
	const plain = enc.encode(JSON.stringify(payload));
	const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));
	return JSON.stringify({
		format: FORMAT,
		kdf: 'PBKDF2-SHA256-150000',
		salt: b64url(salt),
		iv: b64url(iv),
		ct: b64url(ct)
	}, null, 2);
}

export async function readOwnerBackup(text, passphrase) {
	const data = JSON.parse(text);
	if (!data || data.format !== FORMAT) throw new Error('bad_backup_format');
	const key = await deriveKey(passphrase, unb64url(data.salt), ['decrypt']);
	const plain = await crypto.subtle.decrypt(
		{ name: 'AES-GCM', iv: unb64url(data.iv) }, key, unb64url(data.ct)
	);
	const payload = JSON.parse(dec.decode(plain));
	if (!payload || typeof payload !== 'object') throw new Error('bad_backup_payload');
	return payload;
}
