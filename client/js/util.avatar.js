// Avatar utilities: photorealistic photos by default, DiceBear illustration optional.
// 头像工具：默认真人照片，可切换 DiceBear 插画。
import * as dicebearCore from '@dicebear/core';
import * as dicebearMicah from '@dicebear/micah';

// Predefined background colors for the illustration fallback
// 插画模式预设背景色
const bgColors = ["f87171", "fb923c", "09acf4", "fb923c", "f472b6", "a78bfa", "34d399"];
const AVATAR_COUNT = 12;

// Stable string hash (same name always maps to the same avatar)
// 稳定字符串哈希（同一昵称永远对应同一张头像）
function hashString(str) {
	let hash = 0;
	for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
	return Math.abs(hash);
}

function pickColor(seed) {
	return bgColors[hashString(seed) % bgColors.length];
}

// Which avatar style is active: 'photo' (default) or 'illustration'
// 当前头像风格：'photo'（默认）或 'illustration'
export function getAvatarStyle() {
	try {
		const settings = JSON.parse(localStorage.getItem('settings') || '{}');
		return settings.avatarStyle === 'illustration' ? 'illustration' : 'photo';
	} catch {
		return 'photo';
	}
}

export function setAvatarStyle(style) {
	try {
		const settings = JSON.parse(localStorage.getItem('settings') || '{}');
		settings.avatarStyle = style === 'illustration' ? 'illustration' : 'photo';
		localStorage.setItem('settings', JSON.stringify(settings));
	} catch { /* storage unavailable — keep going with in-memory default */ }
}

// Photo avatar as an <img> tag. Relative path works under any base path / Pages subpath.
// 真人头像 <img> 标签，相对路径兼容任意部署子路径。
function createPhotoHTML(userName) {
	const n = (hashString(userName || '?') % AVATAR_COUNT) + 1;
	const src = './avatars/' + String(n).padStart(2, '0') + '.webp';
	const safe = (userName || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
	return '<img class="avatar-photo" src="' + src + '" alt="' + safe + '" loading="lazy">';
}

// Illustration avatar as inline SVG (original DiceBear behaviour)
// 插画头像内联 SVG（原 DiceBear 行为）
function createIllustrationSVG(userName) {
	return dicebearCore.createAvatar(dicebearMicah, {
		seed: userName,
		baseColor: ["f7e1c3", "f9c9b6", "f2d6cb", "f8ce8e", "eac393"],
		backgroundColor: [pickColor(userName)]
	}).toString();
}

// Public API — same signature as before so all call sites keep working.
// 公共 API —— 签名不变，所有调用点无需修改。
export function createAvatarSVG(userName) {
	if (getAvatarStyle() === 'photo') return createPhotoHTML(userName);
	return createIllustrationSVG(userName);
}

// Re-render every avatar currently on screen after a style switch, no page reload.
// 切换风格后无刷新重渲染当前所有头像。
export function refreshAllAvatars() {
	const nodes = document.querySelectorAll('.avatar[data-avatar-name]');
	nodes.forEach(el => {
		const name = el.getAttribute('data-avatar-name') || '';
		const html = createAvatarSVG(name).replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
		el.innerHTML = html;
	});
}

// Listen for the style-change event fired from the settings panel.
// 监听设置面板触发的风格切换事件。
if (typeof window !== 'undefined') {
	window.addEventListener('avatarStyleChange', refreshAllAvatars);
}
