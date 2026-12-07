// White-label brand configuration.
//
// Everything the buyer sees that used to be hard-coded to the original author's
// brand now comes from here. The values are resolved in this order:
//   1. what the node owner saved in the admin panel (served at /api/brand),
//   2. dist/brand.json, which the build writes with neutral defaults,
//   3. the neutral fallbacks in this file.
//
// The buyer never has to fill anything in at deploy time: a fresh node works
// with neutral text, and the owner renames it afterwards from the admin panel
// without redeploying or rewriting any NFC tag.

const NEUTRAL = {
	name: 'Private Chat',
	shortName: 'Chat',
	tagline: 'Tap to open a private, end-to-end encrypted room.',
	footer: '',
	accentColor: '',
	logoUrl: '',
	// Shown in the "what is this" help block. Keep it generic so it does not
	// name any vendor.
	aboutTitle: 'What is this?',
	aboutBody: 'A private, end-to-end encrypted chat room. Messages are encrypted on your device and the server only relays ciphertext, so it never sees what you write.',
	// Contact shown to visitors for abuse reports. Empty means "use the report
	// button", which is the recommended setup.
	contactEmail: '',
	privacyUrl: '',
	termsUrl: '',
	// Optional build-time pin for the server signing key (see NodeCrypt).
	pinnedServerKeyFingerprint: ''
};

let current = Object.assign({}, NEUTRAL);
let loaded = false;
const listeners = [];

export function brand() {
	return current;
}

export function brandValue(key, fallback) {
	const v = current[key];
	return (v === undefined || v === null || v === '') ? (fallback === undefined ? '' : fallback) : v;
}

export function onBrandChange(fn) {
	if (typeof fn === 'function') listeners.push(fn);
}

function notify() {
	for (const fn of listeners) {
		try { fn(current); } catch (e) { /* a broken listener must not break the app */ }
	}
	window.dispatchEvent(new CustomEvent('brandChange', { detail: current }));
}

// Fetch the effective brand. Never throws: a node that is not upgraded yet, or
// a network hiccup, simply keeps the neutral defaults.
export async function loadBrand() {
	if (loaded) return current;
	loaded = true;

	// Build-time defaults (optional file).
	try {
		const res = await fetch('./brand.json', { cache: 'no-store' });
		if (res.ok) {
			const data = await res.json();
			if (data && typeof data === 'object') {
				current = Object.assign({}, NEUTRAL, sanitize(data));
			}
		}
	} catch (e) { /* no brand.json: fine */ }

	// Owner-configured values win, so renaming needs no redeploy.
	try {
		const res = await fetch('/api/brand', { cache: 'no-store' });
		if (res.ok) {
			const data = await res.json();
			if (data && data.ok && data.brand) {
				current = Object.assign({}, current, sanitize(data.brand));
			}
		}
	} catch (e) { /* offline or old node: keep what we have */ }

	applyBrandToDocument();
	notify();
	return current;
}

// Only accept plain strings of a sane length. This is operator-supplied data
// that ends up in the DOM, so it is validated here once.
const ALLOWED_KEYS = Object.keys(NEUTRAL);
const MAX_LEN = 400;

function sanitize(obj) {
	const out = {};
	for (const key of ALLOWED_KEYS) {
		const v = obj[key];
		if (typeof v !== 'string') continue;
		const trimmed = v.trim();
		if (!trimmed) continue;
		out[key] = trimmed.slice(0, MAX_LEN);
	}
	return out;
}

// Push the brand into the document: title, meta tags, footer, help text.
// Text is always assigned via textContent, never innerHTML.
export function applyBrandToDocument() {
	const name = brandValue('name', NEUTRAL.name);
	const tagline = brandValue('tagline', NEUTRAL.tagline);

	document.title = name;

	setMeta('name', 'description', tagline);
	setMeta('name', 'keywords', 'private chat, end-to-end encryption, nfc tag, tap to chat');
	setMeta('name', 'author', name);
	setMeta('property', 'og:title', name);
	setMeta('property', 'og:description', tagline);
	setMeta('property', 'og:type', 'website');
	// og:url deliberately points at this node, never at a vendor domain.
	setMeta('property', 'og:url', window.location.origin);
	setMeta('name', 'twitter:card', 'summary');
	setMeta('name', 'twitter:title', name);
	setMeta('name', 'twitter:description', tagline);

	// Footer: only rendered when the owner set one. An empty footer means the
	// page shows no attribution at all.
	const footer = document.querySelector('.powered-by');
	if (footer) {
		const text = brandValue('footer', '');
		footer.textContent = text;
		footer.style.display = text ? '' : 'none';
	}

	// Accent colour, if the owner chose one.
	const accent = brandValue('accentColor', '');
	if (accent && /^#[0-9a-fA-F]{3,8}$/.test(accent)) {
		// --brand-accent was written but never consumed anywhere, so the
		// colour picker did nothing. --color-accent is the token the actual
		// interface reads (focus rings, links, active states, flow buttons).
		document.documentElement.style.setProperty('--brand-accent', accent);
		document.documentElement.style.setProperty('--color-accent', accent);
	}

	// Login heading.
	const loginTitle = document.getElementById('login-title');
	if (loginTitle && loginTitle.dataset.brandManaged === '1') {
		loginTitle.textContent = name;
	}

	// Help block: swap the vendor-specific copy for the neutral one.
	for (const el of document.querySelectorAll('[data-brand="aboutTitle"]')) {
		el.textContent = brandValue('aboutTitle', NEUTRAL.aboutTitle);
	}
	for (const el of document.querySelectorAll('[data-brand="aboutBody"]')) {
		el.textContent = brandValue('aboutBody', NEUTRAL.aboutBody);
	}
}

function setMeta(attr, key, content) {
	let el = document.querySelector(`meta[${attr}="${key}"]`);
	if (!el) {
		el = document.createElement('meta');
		el.setAttribute(attr, key);
		document.head.appendChild(el);
	}
	el.setAttribute('content', content);
}

// Replace {brand} placeholders in a translated string.
export function withBrand(text) {
	return String(text || '').replace(/\{brand\}/g, brandValue('name', NEUTRAL.name));
}

export const NEUTRAL_BRAND = NEUTRAL;
