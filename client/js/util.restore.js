// Owner access recovery entry point (v4.3.8, defect D01).
//
// A buyer on a new phone has no owner secret in localStorage, so the Node Admin
// tab (and the "Restore from backup" button inside it) never renders. That is
// a dead end: the one device that needs recovery cannot reach the recovery UI.
// This module mounts a small, themed recovery entry on the login page itself.
// It only reads a local backup file — no new server endpoint and no trust
// changes. On success it writes the master seed + owner secret locally and
// reloads, exactly like the in-admin restore does.

import { t } from './util.i18n.js';
import { showAlert } from './util.dialog.js';
import { readOwnerBackup } from './util.backup.js';
import { setMasterSeed, isValidMasterSeed } from './util.seed.js';
import { saveOwnerSecret, isValidOwnerSecret } from './util.roomkeys.js';

let mounted = false;

function field(label, input) {
	const wrap = document.createElement('label');
	wrap.className = 'admin-form-row';
	wrap.style.cssText = 'display:block;margin:10px 0';
	const cap = document.createElement('span');
	cap.className = 'admin-form-label';
	cap.textContent = label;
	cap.style.cssText = 'display:block;margin-bottom:4px';
	wrap.appendChild(cap);
	wrap.appendChild(input);
	return wrap;
}

export function mountRestoreEntry() {
	if (mounted || typeof document === 'undefined') return;
	const form = document.getElementById('login-form');
	if (!form || !form.parentNode) return;
	mounted = true;

	// A discreet text button under the login form; no brand, no server call.
	const entry = document.createElement('button');
	entry.type = 'button';
	entry.className = 'ui-btn-neutral restore-entry';
	entry.textContent = t('restore.entry', 'Restore owner access');
	entry.style.cssText = 'width:100%;margin-top:10px';
	entry.addEventListener('click', () => openRestoreDialog());
	form.parentNode.insertBefore(entry, form.nextSibling);
}

function openRestoreDialog() {
	if (document.getElementById('restore-dialog')) return;
	const overlay = document.createElement('div');
	overlay.id = 'restore-dialog';
	overlay.className = 'app-dialog-overlay';
	const panel = document.createElement('div');
	panel.className = 'app-dialog';
	panel.setAttribute('role', 'dialog');
	panel.setAttribute('aria-modal', 'true');
	panel.style.cssText = 'width:min(420px,calc(100vw - 32px));box-sizing:border-box;padding:20px';

	const head = document.createElement('div');
	head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px';
	const title = document.createElement('h2');
	title.textContent = t('restore.title', 'Restore owner access');
	title.style.cssText = 'margin:0;font-size:18px';
	const close = document.createElement('button');
	close.type = 'button';
	close.textContent = '×';
	close.setAttribute('aria-label', t('action.close', 'Close'));
	close.style.cssText = 'border:0;background:transparent;font-size:22px;line-height:1;cursor:pointer;opacity:.65';
	head.append(title, close);

	const desc = document.createElement('p');
	desc.className = 'app-dialog-message';
	desc.textContent = t('restore.desc', 'On a new device? Choose your encrypted backup file and enter its passphrase.');

	const file = document.createElement('input');
	file.type = 'file';
	file.accept = '.json,application/json';
	file.className = 'ui-field';
	file.style.cssText = 'width:100%';
	const pass = document.createElement('input');
	pass.type = 'password';
	pass.className = 'ui-field';
	pass.placeholder = t('restore.pass', 'Backup passphrase');
	pass.style.cssText = 'width:100%;box-sizing:border-box';

	const actions = document.createElement('div');
	actions.className = 'nfc-row';
	actions.style.cssText = 'display:flex;gap:8px;margin-top:14px';
	const cancel = document.createElement('button');
	cancel.type = 'button';
	cancel.className = 'ui-btn-neutral';
	cancel.textContent = t('restore.cancel', 'Cancel');
	const go = document.createElement('button');
	go.type = 'button';
	go.className = 'ui-btn-primary';
	go.textContent = t('restore.button', 'Restore access');
	actions.append(go, cancel);

	panel.append(head, desc, field(t('restore.file', 'Encrypted backup file'), file), field(t('restore.pass', 'Backup passphrase'), pass), actions);
	overlay.appendChild(panel);
	document.body.appendChild(overlay);
	overlay.classList.add('show');

	const closeDialog = () => {
		overlay.remove();
		document.removeEventListener('keydown', onKey);
	};
	const onKey = (e) => { if (e.key === 'Escape') closeDialog(); };
	close.onclick = closeDialog;
	cancel.onclick = closeDialog;
	overlay.addEventListener('click', (e) => { if (e.target === overlay) closeDialog(); });
	document.addEventListener('keydown', onKey);

	go.onclick = async () => {
		const chosen = file.files && file.files[0];
		if (!chosen) { await showAlert(t('restore.fail', 'Could not restore. Check the file and passphrase.')); return; }
		go.disabled = true;
		try {
			const payload = await readOwnerBackup(await chosen.text(), pass.value);
			if (!isValidMasterSeed(payload.masterSeed)) throw new Error('bad_seed');
			if (!isValidOwnerSecret(payload.ownerSecret)) throw new Error('bad_owner');
			if (!setMasterSeed(payload.masterSeed)) throw new Error('save_failed');
			saveOwnerSecret(payload.ownerSecret);
			const note = t('restore.ok', 'Owner access restored. Reloading…');
			desc.textContent = note;
			setTimeout(() => window.location.reload(), 400);
		} catch (e) {
			go.disabled = false;
			await showAlert(t('restore.fail', 'Could not restore. Check the file and passphrase.'));
		}
	};
}
