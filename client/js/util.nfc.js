// NFC tap-link support for NodeCrypt
// NodeCrypt 的 NFC 碰一碰链接支持
//
// Link format (everything after "#" stays in the browser, never sent to the server):
//   https://your-domain/#room=520&pwd=1314&name=Alex
//
// - room : room name, required, max 15 chars (login form limit)
// - pwd  : room password, optional, max 15 chars
// - name : display name, optional, auto-generated when missing
//
// Written by the BIANTIE LA geek-kit fork. Upstream: shuaiplus/nodecrypt (ISC).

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
	`;
	document.head.appendChild(style);
}

// Parse window.location.hash into room / pwd / name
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
	const owner = params.get('owner') === '1' || params.get('role') === 'owner'
		|| /^owner$/i.test(name);
	if (!name) {
		name = 'Guest_' + Math.random().toString(36).slice(2, 6).toUpperCase();
	}
	return { room, pwd, name, owner };
}

// Strip the fragment as soon as it is read, so the password never sits in the
// address bar, in a screenshot, or in the browser's history entry.
export function stripHash() {
	if (!window.location.hash) return;
	try {
		window.history.replaceState(null, '', window.location.pathname + window.location.search);
	} catch (e) {
		// some browsers refuse replaceState on file:// — harmless
	}
}

// Build the link that goes onto the NFC tag
export function buildNfcLink(room, pwd, base) {
	const origin = (base || window.location.origin).replace(/\/+$/, '');
	let url = `${origin}/#room=${encodeURIComponent(room || '')}`;
	if (pwd) url += `&pwd=${encodeURIComponent(pwd)}`;
	return url;
}

// Exact on-tag size of a single NDEF URI record, including TLV framing.
//   NDEF record: flags(1) + type length(1) + payload length(1) + 'U'(1)
//                + URI prefix code(1) + UTF-8 bytes of the abbreviated URI
//   Tag framing: NDEF TLV tag(1) + TLV length(1) + NDEF + terminator(1)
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

// Capacity check against real tag user memory.
export function nfcLinkBudget(url) {
	const { tagBytes } = nfcTagBytes(url);
	return {
		chars: (url || '').length,
		bytes: tagBytes,          // displayed on-tag size (NDEF + TLV)
		tagBytes,
		fitsNtag213: tagBytes <= NTAG213_BYTES,
		fitsNtag215: tagBytes <= NTAG215_BYTES
	};
}

function showBanner(text) {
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

// Read the tap link, jump straight into the room, and report the result.
// Returns true when a tap link was present and a join was attempted.
export function applyNfcHash() {
	injectStyles();
	const data = parseNfcHash();
	if (!data) return false;

	// Erase the fragment before anything else happens.
	stripHash();

	// The login form allows at most 15 characters. A longer link used to be cut
	// silently, which put the visitor in a different room than the tag names.
	if (data.room.length > MAX_FIELD || data.pwd.length > MAX_FIELD) {
		showBanner('This tag link is not valid: room name and password can have at most ' + MAX_FIELD + ' characters.');
		return false;
	}

	const room = data.room;
	const pwd = data.pwd;
	const name = data.name.slice(0, MAX_FIELD);

	if (!deniedListenerBound) {
		deniedListenerBound = true;
		window.addEventListener('ntagio:room-denied', () => {
			showBanner('This node does not allow that room. Check the room name on your tag.');
		});
	}

	fillField('userName', name);
	fillField('roomName', room);
	fillField('password', pwd);

	const loginContainer = document.getElementById('login-container');
	if (loginContainer) loginContainer.style.display = 'none';
	const banner = showBanner(`Tapped — joining #${room} …`);

	if (typeof window.joinRoom !== 'function') {
		if (banner) banner.textContent = 'This build cannot join rooms.';
		return false;
	}

	let settled = false;
	window.joinRoom(name, room, pwd, null, (ok) => {
		settled = true;
		if (!ok) {
			if (banner) banner.textContent = 'Could not join — check the link on your tag.';
			if (loginContainer) loginContainer.style.display = '';
		} else {
			if (banner) banner.textContent = `Connected to #${room}`;
		}
	}, data.owner);

	// Safety net: if the server never answers, put the login form back so the
	// buyer is not stuck on a blank screen.
	setTimeout(() => {
		if (!settled) {
			if (banner) banner.textContent = 'No response — check your connection.';
			if (loginContainer) loginContainer.style.display = '';
		}
	}, 8000);

	return true;
}

// Settings panel block: shows the tap link of the active room and copies it.
export function nfcSettingsSectionHtml() {
	return `
		<div class="settings-section">
			<div class="settings-section-title">NFC Tap Link</div>
			<div class="settings-item">
				<div class="settings-item-label">
					<div>Write this link to your NFC tag</div>
				</div>
				<button type="button" id="settings-nfc-copy" class="nfc-copy-btn">Copy</button>
			</div>
			<div id="settings-nfc-preview" class="nfc-preview">Open a room first.</div>
		</div>
	`;
}

// Bind the copy button. Called right after the settings panel is rendered.
export function bindNfcSettings(root) {
	const btn = root ? root.querySelector('#settings-nfc-copy') : null;
	const preview = root ? root.querySelector('#settings-nfc-preview') : null;
	if (!btn || !preview) return;

	const rd = typeof window.__ncGetActiveRoom === 'function' ? window.__ncGetActiveRoom() : null;
	if (!rd || !rd.roomName) {
		btn.disabled = true;
		preview.textContent = 'Open a room first, then come back here.';
		return;
	}

	const url = buildNfcLink(rd.roomName, rd.password || '');
	const budget = nfcLinkBudget(url);

	preview.textContent = '';
	const lines = document.createElement('div');
	lines.textContent = url;
	preview.appendChild(lines);

	const meta = document.createElement('div');
	meta.style.marginTop = '6px';
	if (budget.fitsNtag213) {
		meta.innerHTML = `<b>${budget.tagBytes}</b> tag bytes (${budget.chars} URL chars) — fits NTAG213 (144 B) and NTAG215 (504 B).`;
	} else if (budget.fitsNtag215) {
		meta.innerHTML = `<b>${budget.tagBytes}</b> tag bytes (${budget.chars} URL chars) — <span class="nfc-warn">too long for NTAG213, use NTAG215</span>.`;
	} else {
		meta.innerHTML = `<b>${budget.tagBytes}</b> tag bytes (${budget.chars} URL chars) — <span class="nfc-warn">too long for both tags, shorten the room name</span>.`;
	}
	preview.appendChild(meta);

	const verify = document.createElement('div');
	verify.style.marginTop = '6px';
	verify.textContent = 'After writing, read the tag back with NFC Tools and compare it with the link above.';
	preview.appendChild(verify);

	btn.onclick = async () => {
		try {
			await navigator.clipboard.writeText(url);
		} catch (e) {
			const ta = document.createElement('textarea');
			ta.value = url;
			document.body.appendChild(ta);
			ta.select();
			try { document.execCommand('copy'); } catch (err) { /* ignore */ }
			ta.remove();
		}
		btn.textContent = 'Copied';
		setTimeout(() => { btn.textContent = 'Copy'; }, 1500);
	};
}
