// NFC tap links, tag writing, QR codes and Web NFC.
//
// Two link shapes are supported:
//
//   Stable tag link (recommended, written once and never changed):
//     https://your-node/#t=<TAG_ID>&k=<TAG_KEY>
//   The room name and password are derived per day from the tag key, so the
//   room rotates without anyone touching the tag again.
//
//   Classic room link (legacy, kept working):
//     https://your-node/#room=520&pwd=1314&name=Alex
//
// Everything after "#" stays in the browser and is never sent to the server.

import { t } from './util.i18n.js';
import { isValidOwnerSecret, saveOwnerSecret } from './util.roomkeys.js';
import {
	parseTagHash, buildTagLink, fetchTagInfo, localDayIndex,
	newTagId, newTagKey, isValidTagId, isValidTagKey, deriveTagRoom
} from './util.tags.js';

const MAX_FIELD = 15;        // must match the login form maxlength
const NTAG213_BYTES = 144;   // user memory of NTAG213
const NTAG215_BYTES = 504;   // user memory of NTAG215

// NFC Forum URI well-known record prefix identifiers (subset we may emit).
const URI_PREFIXES = [
	[0x01, 'http://www.'],
	[0x02, 'https://www.'],
	[0x03, 'http://'],
	[0x04, 'https://'],
	[0x05, 'tel:'],
	[0x06, 'mailto:']
];

let stylesInjected = false;
let deniedListenerBound = false;

function injectStyles() {
	if (stylesInjected) return;
	stylesInjected = true;
	const style = document.createElement('style');
	style.id = 'nfc-styles';
	style.textContent = `
		.nfc-copy-btn {
			background: #1d1d1f; color: #fff; border: 0; border-radius: 999px;
			padding: 8px 18px; font-size: 13px; font-weight: 600; cursor: pointer;
			font-family: inherit; transition: opacity .2s ease;
		}
		.nfc-copy-btn:hover { opacity: .78; }
		.nfc-copy-btn:disabled { opacity: .45; cursor: default; }
		.nfc-preview {
			margin-top: 10px; padding: 10px 12px; border-radius: 8px;
			background: #f5f5f7; color: #1d1d1f;
			font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
			font-size: 12px; line-height: 1.5; word-break: normal; overflow-wrap: anywhere;
		}
		.nfc-preview b { font-family: inherit; }
		.nfc-warn { color: #b3261e; }
		.nfc-banner {
			position: fixed; top: calc(76px + env(safe-area-inset-top)); left: 50%; transform: translateX(-50%);
			z-index: 99999; background: #1d1d1f; color: #fff;
			padding: 10px 18px; border-radius: 999px; font-size: 13px;
			box-shadow: 0 6px 24px rgba(0,0,0,.18);
			animation: nfcIn .22s ease-out;
		}
		@keyframes nfcIn { from { opacity: 0; transform: translateX(-50%) translateY(-6px); } }
		.nfc-qr {
			margin-top: 10px; display: flex; justify-content: center;
			background: #fff; padding: 10px; border-radius: 8px;
		}
		.nfc-qr canvas, .nfc-qr svg { max-width: 220px; height: auto; }
		.nfc-row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
	`;
	document.head.appendChild(style);
}

// Parse a classic #room=... link.
export function parseNfcHash(rawHash) {
	const hash = rawHash === undefined ? window.location.hash : rawHash;
	if (!hash || hash.length < 2) return null;
	let params;
	try {
		params = new URLSearchParams(hash.slice(1));
	} catch (e) {
		return null;
	}
	const room = (params.get('room') || '').trim();
	if (!room) return null;
	const pwd = (params.get('pwd') || '').trim();
	let name = (params.get('name') || '').trim();
	const ownerRaw = (params.get('owner') || '').trim();
	const ownerSecret = isValidOwnerSecret(ownerRaw) ? ownerRaw : null;
	if (!name) {
		name = 'Guest_' + Math.random().toString(36).slice(2, 6).toUpperCase();
	}
	return { room, pwd, name, ownerSecret };
}

// Strip the fragment as soon as it is read, so the tag key never sits in the
// address bar, in a screenshot, or in the browser's history entry.
export function stripHash() {
	if (!window.location.hash) return;
	try {
		window.history.replaceState(null, '', window.location.pathname + window.location.search);
	} catch (e) {
		// some browsers refuse replaceState on file:// — harmless
	}
}

// Classic link builder, kept for rooms that are not tag-derived.
export function buildNfcLink(room, pwd, base) {
	const origin = (base || window.location.origin).replace(/\/+$/, '');
	let url = `${origin}/#room=${encodeURIComponent(room || '')}`;
	if (pwd) url += `&pwd=${encodeURIComponent(pwd)}`;
	return url;
}

// Exact on-tag size of a single NDEF URI record, including TLV framing.
export function nfcTagBytes(url) {
	let prefixCode = 0;
	let rest = url || '';
	for (const [code, prefix] of URI_PREFIXES) {
		if (rest.startsWith(prefix)) {
			prefixCode = code;
			rest = rest.slice(prefix.length);
			break;
		}
	}
	const restBytes = new TextEncoder().encode(rest).length;
	const payloadLen = 1 + restBytes;
	const ndefLen = 4 + payloadLen;
	const tagBytes = ndefLen + 3;
	return { prefixCode, restBytes, ndefLen, tagBytes };
}

export function nfcLinkBudget(url) {
	const { tagBytes } = nfcTagBytes(url);
	return {
		chars: (url || '').length,
		bytes: tagBytes,
		tagBytes,
		fitsNtag213: tagBytes <= NTAG213_BYTES,
		fitsNtag215: tagBytes <= NTAG215_BYTES
	};
}

export function showBanner(text) {
	injectStyles();
	document.querySelectorAll('.nfc-banner').forEach((el) => el.remove());
	const el = document.createElement('div');
	el.className = 'nfc-banner';
	el.textContent = text;
	document.body.appendChild(el);
	setTimeout(() => el.remove(), 6500);
	return el;
}

function fillField(id, value) {
	const el = document.getElementById(id);
	if (!el) return;
	el.value = value;
	el.readOnly = true;
	el.style.background = '#f5f5f5';
	el.style.color = '';
}

export function bindDeniedBanner() {
	if (deniedListenerBound) return;
	deniedListenerBound = true;
	window.addEventListener('nodecrypt:room-denied', (e) => {
		showBanner((e && e.detail && e.detail.text) || t('system.room_denied', 'This node does not allow that room. Check the room name on your tag.'));
	});
	window.addEventListener('nodecrypt:key-mismatch', () => {
		showBanner(t('system.key_changed_short', 'The node security key changed, so the connection was refused.'));
	});
}

// ---- Entry point ------------------------------------------------------------

// Read whatever link the page was opened with and join the right room.
// Returns true when a link was present and a join was attempted.
export async function applyNfcHash() {
	injectStyles();

	// A claim token in the fragment means "I am the person who just deployed
	// this node". It is consumed here and never stored in the URL.
	const claim = readClaimToken();
	if (claim) {
		stripHash();
		return applyClaimToken(claim);
	}

	// Stable tag link: the preferred shape.
	const tagData = parseTagHash();
	if (tagData) {
		stripHash();
		return joinFromTag(tagData);
	}

	// Classic room link.
	const data = parseNfcHash();
	if (!data) return false;
	stripHash();

	if (data.room.length > MAX_FIELD || data.pwd.length > MAX_FIELD) {
		showBanner(t('nfc.link_invalid', 'This tag link is not valid: room name and password can have at most {n} characters.').replace('{n}', MAX_FIELD));
		return false;
	}

	const room = data.room;
	const pwd = data.pwd;
	const name = data.name.slice(0, MAX_FIELD);

	bindDeniedBanner();
	fillField('userName', name);
	fillField('roomName', room);
	fillField('password', pwd);

	const loginContainer = document.getElementById('login-container');
	if (loginContainer) loginContainer.style.display = 'none';
	const banner = showBanner(t('nfc.joining', 'Tapped — joining #{room} …').replace('{room}', room));

	if (typeof window.joinRoom !== 'function') {
		if (banner) banner.textContent = t('nfc.cannot_join', 'This build cannot join rooms.');
		return false;
	}

	let settled = false;
	window.joinRoom(name, room, pwd, null, (ok) => {
		settled = true;
		if (!ok) {
			if (banner) banner.textContent = t('nfc.join_failed', 'Could not join — check the link on your tag.');
			if (loginContainer) loginContainer.style.display = '';
		} else if (banner) {
			banner.textContent = t('nfc.connected', 'Connected to #{room}').replace('{room}', room);
		}
	}, data.ownerSecret, true);

	setTimeout(() => {
		if (!settled) {
			if (banner) banner.textContent = t('nfc.no_response', 'No response — check your connection.');
			if (loginContainer) loginContainer.style.display = '';
		}
	}, 8000);

	return true;
}

// Join a tag-derived room. The server supplies the day index so every phone
// agrees on which room is "today" even with a skewed clock.
async function joinFromTag(tagData) {
	bindDeniedBanner();

	const loginContainer = document.getElementById('login-container');
	if (loginContainer) loginContainer.style.display = 'none';
	const banner = showBanner(t('nfc.joining_tag', 'Tapped — opening today’s room …'));

	const info = await fetchTagInfo(tagData.tagId);
	if (!info.ok) {
		if (banner) {
			banner.textContent = info.status === 404
				? t('system.tag_unknown', 'This tag is not registered on this node.')
				: t('nfc.no_response', 'No response — check your connection.');
		}
		if (loginContainer) loginContainer.style.display = '';
		return false;
	}

	const tag = info.tag;
	const dayIndex = tag.mode === 'fixed' ? null : tag.dayIndex;

	if (tag.hoursOpen === false) {
		if (banner) banner.textContent = t('system.tag_closed_hours',
			'This table is outside opening hours. Please come back during business hours.');
		if (loginContainer) loginContainer.style.display = '';
		return false;
	}

	if (typeof window.joinTagRoom !== 'function') {
		if (banner) banner.textContent = t('nfc.cannot_join', 'This build cannot join rooms.');
		if (loginContainer) loginContainer.style.display = '';
		return false;
	}

	let settled = false;
	const ok = await window.joinTagRoom(tagData.name, tagData.tagId, tagData.tagKey, dayIndex, (result) => {
		settled = true;
		if (!result) {
			if (banner) banner.textContent = t('nfc.join_failed', 'Could not join — check the link on your tag.');
			if (loginContainer) loginContainer.style.display = '';
		} else if (banner) {
			banner.textContent = t('nfc.connected_tag', 'Connected');
		}
	}, tagData.ownerSecret, tag.version || 1);

	if (!ok && !settled) {
		if (banner) banner.textContent = t('nfc.join_failed', 'Could not join — check the link on your tag.');
		if (loginContainer) loginContainer.style.display = '';
	}

	setTimeout(() => {
		if (!settled) {
			if (banner) banner.textContent = t('nfc.no_response', 'No response — check your connection.');
			if (loginContainer) loginContainer.style.display = '';
		}
	}, 8000);

	return true;
}

// ---- Claim token ------------------------------------------------------------

// The Deploy-button path never runs deploy.cmd, so no claim link is printed.
// Show a one-field panel on an unclaimed node instead of silently locking the
// buyer out. It is only shown when the page has no room/tag fragment, so real
// visitors tapping a tag never see it.
export async function maybePromptClaim() {
	if (window.location.hash) return;
	try {
		const res = await fetch('/api/status', { cache: 'no-store' });
		const data = await res.json();
		if (!data || data.claimed !== false || document.getElementById('claim-panel')) return;
	} catch (e) {
		return;
	}

	const panel = document.createElement('div');
	panel.id = 'claim-panel';
	panel.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147482999;'
		+ 'width:min(420px,calc(100vw - 32px));padding:24px;border-radius:18px;background:#fff;'
		+ 'box-shadow:0 24px 64px rgba(0,0,0,.22);font-family:inherit;color:#101828';
	const title = document.createElement('h2');
	title.textContent = t('claim.panel_title', 'Claim this node');
	title.style.cssText = 'margin:0 0 8px;font-size:19px';
	const desc = document.createElement('p');
	desc.textContent = t('claim.panel_desc', 'Paste the claim token printed by deploy.cmd, or the CLAIM_TOKEN you set in Cloudflare.');
	desc.style.cssText = 'margin:0 0 14px;font-size:13px;line-height:1.55;color:#667085';
	const input = document.createElement('input');
	input.type = 'text';
	input.placeholder = t('claim.panel_input', 'Claim token');
	input.style.cssText = 'width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #d0d5dd;border-radius:10px;font:inherit;font-size:14px';
	const button = document.createElement('button');
	button.type = 'button';
	button.textContent = t('claim.panel_button', 'Claim node');
	button.style.cssText = 'margin-top:12px;border:0;border-radius:10px;background:#4f46e5;color:#fff;padding:10px 18px;font:inherit;font-size:14px;cursor:pointer';
	button.onclick = () => {
		const token = input.value.trim();
		if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) {
			button.textContent = t('nfc.link_invalid', 'This claim token is not valid.');
			return;
		}
		window.location.hash = '#claim=' + encodeURIComponent(token);
		window.location.reload();
	};
	const hint = document.createElement('p');
	hint.textContent = t('claim.panel_hint', 'Nobody else can claim this node until you do.');
	hint.style.cssText = 'margin:12px 0 0;font-size:12px;color:#667085';
	panel.append(title, desc, input, button, hint);
	document.body.appendChild(panel);
}

function readClaimToken() {
	const hash = window.location.hash;
	if (!hash || hash.length < 2) return null;
	try {
		const params = new URLSearchParams(hash.slice(1));
		const v = (params.get('claim') || '').trim();
		return /^[A-Za-z0-9_-]{16,64}$/.test(v) ? v : null;
	} catch (e) {
		return null;
	}
}

// The deploy script prints a one-time claim link. Opening it turns this browser
// into the node owner, which closes the window where a stranger could claim a
// freshly deployed node first.
async function applyClaimToken(token) {
	const banner = showBanner(t('claim.working', 'Claiming this node …'));
	try {
		const res = await fetch('/api/claim', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ token })
		});
		const data = await res.json().catch(() => null);
		if (!res.ok || !data || !isValidOwnerSecret(data.ownerSecret)) {
			throw new Error((data && data.error) || 'claim_failed');
		}
		// The server redeems the token and returns a fresh random owner secret.
		// The token itself is never used as a credential again.
		saveOwnerSecret(data.ownerSecret);
		if (banner) banner.textContent = t('claim.done', 'This node is now yours. Create your first room to finish.');
		window.dispatchEvent(new CustomEvent('nodecrypt:claimed', { detail: { ok: true } }));
		return true;
	} catch (e) {
		const code = String(e && e.message || '');
		const text = code === 'already_claimed'
			? t('claim.already', 'This node is already claimed.')
			: code === 'claim_token_required'
				? t('claim.no_token', 'This node has no claim token configured.')
				: t('claim.failed', 'Could not claim this node.');
		if (banner) banner.textContent = text;
		return false;
	}
}

// ---- QR code ----------------------------------------------------------------

// A compact QR encoder is bundled separately (util.qr.js) so this file stays
// readable. If it is unavailable the button is simply not shown.
export async function renderQr(container, text) {
	try {
		const mod = await import('./util.qr.js');
		if (!mod || typeof mod.renderQrTo !== 'function') return false;
		container.textContent = '';
		const canvas = mod.renderQrTo(text, { size: 220 });
		container.appendChild(canvas);
		return true;
	} catch (e) {
		return false;
	}
}

// ---- Web NFC writing --------------------------------------------------------

// Chrome on Android can write an NDEF URI record directly, which removes the
// "install NFC Tools first" step for most buyers. Everything else falls back to
// copying the link.
export function webNfcSupported() {
	return typeof window !== 'undefined' && 'NDEFReader' in window;
}

export async function writeTagWithWebNfc(url) {
	if (!webNfcSupported()) {
		return { ok: false, reason: 'unsupported' };
	}
	try {
		const reader = new window.NDEFReader();
		await reader.write({ records: [{ recordType: 'url', data: url }] });
		return { ok: true };
	} catch (e) {
		return { ok: false, reason: (e && e.name) || 'write_failed', message: (e && e.message) || '' };
	}
}

// ---- Settings panel blocks --------------------------------------------------

export function nfcSettingsSectionHtml() {
	return `
		<div class="settings-section">
			<div class="settings-section-title">${t('nfc.title', 'NFC Tap Link')}</div>
			<div class="settings-item">
				<div class="settings-item-label">
					<div>${t('nfc.write_this', 'Write this link to your NFC tag')}</div>
				</div>
				<button type="button" id="settings-nfc-copy" class="nfc-copy-btn">${t('nfc.copy', 'Copy')}</button>
			</div>
			<div id="settings-nfc-preview" class="nfc-preview">${t('nfc.open_room_first', 'Open a room first.')}</div>
			<div class="nfc-row">
				<button type="button" id="settings-nfc-write" class="nfc-copy-btn" hidden>${t('nfc.write_tag', 'Write to tag')}</button>
				<button type="button" id="settings-nfc-qr" class="nfc-copy-btn">${t('nfc.show_qr', 'Show QR code')}</button>
			</div>
			<div id="settings-nfc-qrbox" class="nfc-qr" hidden></div>
			<div class="settings-item" style="margin-top:14px">
				<div class="settings-item-label">
					<div>${t('nfc.owner_link', 'Owner link')}</div>
					<div class="settings-item-desc">${t('nfc.owner_link_desc', 'Keep it private. Opening it on another phone gives that phone the owner controls.')}</div>
				</div>
				<button type="button" id="settings-owner-copy" class="nfc-copy-btn">${t('nfc.copy', 'Copy')}</button>
			</div>
		</div>
	`;
}

export function bindNfcSettings(root) {
	const btn = root ? root.querySelector('#settings-nfc-copy') : null;
	const ownerBtn = root ? root.querySelector('#settings-owner-copy') : null;
	const preview = root ? root.querySelector('#settings-nfc-preview') : null;
	const writeBtn = root ? root.querySelector('#settings-nfc-write') : null;
	const qrBtn = root ? root.querySelector('#settings-nfc-qr') : null;
	const qrBox = root ? root.querySelector('#settings-nfc-qrbox') : null;
	if (!btn || !preview) return;

	const rd = typeof window.__ncGetActiveRoom === 'function' ? window.__ncGetActiveRoom() : null;
	if (!rd || !rd.roomName) {
		btn.disabled = true;
		if (ownerBtn) ownerBtn.disabled = true;
		if (writeBtn) writeBtn.disabled = true;
		if (qrBtn) qrBtn.disabled = true;
		preview.textContent = t('nfc.open_room_first2', 'Open a room first, then come back here.');
		return;
	}

	// A tag-derived room shows its stable tag link; a classic room shows the
	// classic link. The tag link is the one that never needs rewriting.
	// The tag key lives only in the tab that opened the tag link, so a room
	// reached some other way cannot rebuild it — fall back to the derived
	// room link rather than printing a link that would never work.
	const isTagRoom = !!(rd.tag && rd.tag.tagId);
	const hasTagKey = isTagRoom && !!rd.tag.tagKey;
	const url = hasTagKey
		? buildTagLink(rd.tag.tagId, rd.tag.tagKey)
		: buildNfcLink(rd.roomName, rd.password || '');
	const budget = nfcLinkBudget(url);

	preview.textContent = '';
	const lines = document.createElement('div');
	lines.textContent = url;
	preview.appendChild(lines);

	const meta = document.createElement('div');
	meta.style.marginTop = '6px';
	const bytes = `<b>${budget.tagBytes}</b>`;
	if (budget.fitsNtag213) {
		meta.innerHTML = `${bytes} ${t('nfc.bytes_ok', 'tag bytes — fits NTAG213 (144 B) and NTAG215 (504 B).')}`;
	} else if (budget.fitsNtag215) {
		meta.innerHTML = `${bytes} ${t('nfc.bytes_215', 'tag bytes —')} <span class="nfc-warn">${t('nfc.use_215', 'too long for NTAG213, use NTAG215')}</span>.`;
	} else {
		meta.innerHTML = `${bytes} ${t('nfc.bytes_long', 'tag bytes —')} <span class="nfc-warn">${t('nfc.too_long', 'too long for both tags, shorten the room name')}</span>.`;
	}
	preview.appendChild(meta);

	const verify = document.createElement('div');
	verify.style.marginTop = '6px';
	verify.textContent = t('nfc.verify', 'After writing, read the tag back with NFC Tools and compare it with the link above.');
	preview.appendChild(verify);

	const copy = async (text, button) => {
		try {
			await navigator.clipboard.writeText(text);
		} catch (e) {
			const ta = document.createElement('textarea');
			ta.value = text;
			document.body.appendChild(ta);
			ta.select();
			try { document.execCommand('copy'); } catch (err) { /* ignore */ }
			ta.remove();
		}
		button.textContent = t('nfc.copied', 'Copied');
		setTimeout(() => { button.textContent = t('nfc.copy', 'Copy'); }, 1500);
	};

	btn.onclick = () => copy(url, btn);
	if (ownerBtn) {
		if (rd.ownerSecret) {
			ownerBtn.onclick = () => copy(url + '&owner=' + encodeURIComponent(rd.ownerSecret), ownerBtn);
		} else {
			ownerBtn.disabled = true;
		}
	}

	if (writeBtn) {
		if (webNfcSupported()) {
			writeBtn.hidden = false;
			writeBtn.onclick = async () => {
				writeBtn.disabled = true;
				const res = await writeTagWithWebNfc(url);
				writeBtn.disabled = false;
				if (res.ok) {
					writeBtn.textContent = t('nfc.written', 'Written — tap it to test');
				} else if (res.reason === 'NotAllowedError' || res.reason === 'NotSupportedError') {
					writeBtn.textContent = t('nfc.write_unsupported', 'Not supported here — copy the link instead');
				} else {
					writeBtn.textContent = t('nfc.write_failed', 'Write failed — copy the link instead');
				}
				setTimeout(() => { writeBtn.textContent = t('nfc.write_tag', 'Write to tag'); }, 4000);
			};
		} else {
			writeBtn.hidden = true;
		}
	}

	if (qrBtn && qrBox) {
		qrBtn.onclick = async () => {
			if (!qrBox.hidden) { qrBox.hidden = true; qrBtn.textContent = t('nfc.show_qr', 'Show QR code'); return; }
			const ok = await renderQr(qrBox, url);
			if (ok) {
				qrBox.hidden = false;
				qrBtn.textContent = t('nfc.hide_qr', 'Hide QR code');
			} else {
				qrBtn.textContent = t('nfc.qr_unavailable', 'QR code unavailable');
			}
		};
	}
}

export { newTagId, newTagKey, isValidTagId, isValidTagKey, buildTagLink, deriveTagRoom, localDayIndex };
