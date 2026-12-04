# Changelog

## 3.1.05 (avatar & dialog polish)
- Fixed (settings): native browser `alert()` / `confirm()` / `prompt()` popups are replaced with a themed in-app dialog that uses the same rounded card, accent buttons and backdrop as the rest of the UI.
- Changed (avatars): avatar settings now affect **only your own avatar**. Other members always get a DiceBear illustration derived from their nickname, so a photo can never contradict someone else's name or gender.
- Changed (avatars): illustrations are the default again. Sample photos are opt-in, with female/male pools (`01`–`06` / `07`–`12`) and a "Shuffle" button that rotates only within the selected pool.
- Fixed (provenance): the 12 WebP portraits are documented as AI-generated sample images, not real users and not stock photos. The note is in Settings and in `client/public/avatars/README.md`; no third-party licence claims remain.
- Updated: all five languages now carry 193 unique keys, including the new dialog, avatar and notification strings.
- Packaging: CI now uploads both `ntagio-chat-v3.1.05.zip` (source kit) and the rebuilt `ntagio-portable-win.zip` to Release v3.1; the permanent v1.0 base asset stays untouched.

## 3.1.04 (photorealistic avatars)
- Added: 12 built-in photorealistic avatars (6 men, 6 women, diverse looks) replace the default cartoon avatars. They are bundled locally (~67 KB total WebP), require no network, and are fixed per nickname by hash so the same name always gets the same face.
- Added: Settings → Your profile → Avatar style switch, with "Photos" (default) and "Illustrations" (original DiceBear). Switching re-renders every avatar in place without leaving the room.
- Fixed (i18n regression from 3.1.03): removed 18 English strings that had shadowed the original French translations; the French text is restored. The key-count CI check now handles both single- and double-quoted values and rejects duplicates.
- Added: 4 new avatar-style strings in all five languages (182 keys each, no duplicates).

## 3.1.03 (translation fixes)
- Fixed (i18n): four strings that existed only in Chinese (`nfc.bytes_215`, `nfc.open_room_first2`, `nfc.use_215`, `system.room_bad`) are now present in all five languages.
- Fixed (i18n): Spanish, French and German `file.files_selected` were missing the `{count}` / `{size}` placeholders, so the file count and total size never appeared. All languages now carry both placeholders.
- Fixed (i18n regression): an earlier 3.1.03 build appended 18 English strings to the French dictionary, which shadowed the original French translations (values containing apostrophes are double-quoted, e.g. `"Nom d'utilisateur"`). Those duplicates are removed; the French text is restored. All five dictionaries now have 178 unique keys.
- Fixed (CI): the key-count check now matches both single- and double-quoted values and rejects duplicate keys, instead of only counting single-quoted values (which falsely reported French as missing 18 keys and then let the duplicates through).

## 3.1.02 (merged refinements)
- Changed: `deploy.cmd` now uses the prebuilt `dist/` when present (no local rebuild on the buyer's machine) and ends with a clear "create your first room NOW" reminder, since the first room creator owns the node.
- Fixed (mobile): the last chat bubbles were hidden behind the fixed message bar; bottom padding on `.chat-area` now clears it (96px).
- Fixed (mobile): the settings drawer was only 60% wide and squeezed the new owner controls; it is now 86% wide, capped at 360px.
- Fixed (docs): MANUAL-EN no longer tells owners to bookmark `&owner=1` / `&name=Owner` (removed in 3.1) and now recommends 8-character passwords for offline notes.
- Changed (CI): the portable-bundle workflow also triggers on `dist/**` and `deploy.cmd`, copies and verifies `deploy.cmd` from the repo, and checks the owner-secret and prebuilt-dist markers before packing.
- Kept from 3.1.1: full English/Spanish/French/German dictionaries, pinned `v3.1` download link and release tag, `package-lock.json` at 3.1.0, zero third-party CDN requests.

## 3.1.1 (packaging fixes)
- Fixed (privacy): the setup page no longer loads Google Fonts either — it now uses the system font stack, so no page in the kit contacts a third-party CDN.
- Fixed (i18n): all 55 new v3.1 strings (NFC tap link, owner link, privacy, idle exit, room controls, offline messages, join errors) are now translated into English, Spanish, French and German; previously they existed only in Chinese and fell back to English everywhere else.
- Fixed: the Windows downloader link is pinned to the `v3.1` release tag instead of `releases/latest`, so a later unrelated release cannot break the download. The portable-bundle workflow now targets `v3.1` too.
- Fixed: removed the stale `build-check/` directory (it held an old v3.0 build) from the shipped source tree.
- Changed: the portable deployer README now states that the first person to create a room owns the node — do it immediately after deploying — and warns that the Owner link must be kept private.
- Rebuilt: `dist/` and `ntagio-portable-win.zip` regenerated from this source; app files verified byte-identical across both packages.

## 3.1.0
- Changed (core rule): **a node is closed by default.** Only the node owner can create rooms. The first person to create a room on a fresh node becomes its owner automatically (no extra step). After that, a stranger who knows the web address can open the page but cannot create a room or enter one that does not exist; they get "This tag is not set up on this node". Guests tapping the owner's tag still go straight in. `ALLOWED_ROOMS` is no longer needed for this (it stays as an optional extra).
- Added: `RESET_OWNER` (optional variable). Change its value in the Cloudflare dashboard to take the node back if the owner link is lost; existing tags keep working.
- Fixed: after a refused join the Enter button stayed disabled, so the person could not retry.
- Fixed: the room creator could not see "NFC Tap Link" / Copy. Owner status used to depend on typing the name "Owner". It is now decided by the server from a secret kept on the creator's phone, so anyone who creates a room from the login form is its owner.
- Added: owner link (Settings -> NFC Tap Link). One owner secret per node; opening the link on another phone restores owner controls and lets that phone create rooms. `owner=1` / `name=Owner` no longer grant anything.
- Added: room controls for the owner: block members from sharing, room lifetime (1 / 7 / 30 days after the last person leaves), and Close room. Closed or expired links show a clear message; the owner walking back in reopens the room.
- Added: auto sign-out after 15 / 30 / 60 minutes without activity (default 30; Settings -> Privacy).
- Added: notes for later. Alone in a room, a text note is encrypted in the browser (AES-GCM, key from room name + password), held up to 7 days (20 notes, 1000 characters) and deleted as soon as the next person receives it. Needs a password of 8+ characters.
- Changed: the same room name with a different password is now a separate room on the server (it used to share a member list). A stranger cannot claim a room name you have not created yet.
- Changed: per-address (20) and node-wide (300) connection caps and a 100-room cap, so a stranger cannot use up the free Cloudflare quota.
- Fixed: the "Room ready — open Settings -> NFC Tap Link" hint was shown to visitors who have no such setting. Only the owner sees it.
- Fixed (privacy): no more requests to Google Fonts or jsDelivr. The font is the system font and the emoji data ships with the app.
- Fixed: NFC banners and the settings block use the translation table (Chinese added; es/fr/de fall back to English for the new strings).
- Fixed: composing while alone used to look sent but went nowhere; photos/files while alone now say so.

## 3.0.0
- Fixed: tap alerts now fire when any member joins a room, not only when the room was empty. A per-room 10-minute cooldown prevents duplicate notices from client refreshes or the owner's own return.
- Docs: the manual now explains tap alerts, Bark / forwarder setup, and how the owner can rejoin as `Owner` from a saved bookmark; README and troubleshooting updated.
- Changed: the setup page command strip is a soft tinted two-column panel instead of a dark block, and the Deploy button uses the same indigo gradient as the hero. On phones the steps stack in one column, the hero title shrinks, and the guide anchor clears the sticky header.
- Fixed: the login form now uses visible field labels above each input instead of a floating label that collapsed onto the border on focus; labels and the submit button use consistent Title Case ("Username", "Room Name", "Room Password", "Enter room"). Placeholders guide input without replacing labels.
- Changed: the login card has cleaner spacing, a softer focus ring and a refined primary button; the footer year is updated to 2026.
- Fixed (security/privacy): the Share action now produces a `#room=&pwd=` link instead of a reversible base64 `?r=&p=` link, so room credentials stay in the browser fragment and never reach server logs. The old decoder remains only for reading legacy links.
- Fixed: the room allow-list rejection (4403) now rolls the UI back to login, resets the Enter button and removes the dead room instead of leaving a ghost chat room.
- Fixed: `myId` is now delivered from the server in the member list, so "(me)" marking, online counts and private-chat targets are correct.
- Fixed: modal URL autofill used the wrong element-id order; file uploads now lock their destination room so switching rooms mid-transfer cannot misroute chunks; input filtering no longer blocks punctuation (e.g. `work_tmp` or symbol passwords).
- Fixed: file names are escaped in the upload list (XSS); desktop notifications have correct spacing; several help/tooltip strings use i18n and were rewritten in idiomatic English.
- Changed: mobile zoom is no longer globally disabled; the empty member-tabs row is hidden. Serving public key pinning was intentionally NOT added — it would break reconnects after the worker rotates keys.
- Fixed: received chat bubbles no longer collapse to a narrow column. The wrapper now has a definite width and each bubble sizes to its content, so short messages stay on one line and long ones wrap naturally. Guest names such as `Guest_5JHK5JHK` no longer break across lines.
- Added: display name can be changed after joining. Settings → Your profile has a Display name field; the new name is broadcast to everyone in the room over the existing encrypted channel, no reconnect needed. Tap-in guests get a one-time hint pointing to this setting.
- Changed: the NFC Tap Link / tag-writing section is now owner-only. Visitors see only Profile, Notifications, Language and Theme. Owner is detected from a `name=Owner` or `owner=1` link.
- Added: Spanish, French and German UI translations. The language picker is generated from available languages and untranslated strings fall back to English.

## 2.2.0
- Fixed: "Enter a Room" in the sidebar opened a hidden modal; the modal now gets the `open` class and can be closed from the backdrop.
- Fixed: WebSocket close handling threw when the client had already been removed, and `splice(indexOf(...), 1)` could delete the wrong member. Channel membership is now cleaned up consistently.
- Fixed: RSA key initialization could run twice on cold start; a shared promise now guarantees one init and allows a retry after failure.
- Fixed: Worker `logEvent()` had `|| true`, so debug logs were always emitted. Production debug logging is now off; raw frames and decrypted payloads are no longer logged.
- Fixed: browser debug mode is off in the shipped build; decrypted chat content is no longer written to the console.
- Changed: NFC capacity hint now counts the exact NDEF URI record plus TLV framing (URI prefix compression, UTF-8 bytes) against 144 B / 504 B tag memory, and still asks for a read-back-and-compare after writing.
- Changed: setup page says "Retry deployment" for the subdomain case, explains iPhone antenna position and the live-room-only behaviour, links to the versionless portable ZIP, and warns that pressing Deploy twice creates a second GitHub repo.
- Changed: consolidated the landing page to a single canonical `site/index.html`; `/setup` and `/setup/` rewrite to it explicitly.
- Added: `.github/workflows/portable-bundle.yml` rebuilds and verifies the portable release asset from source on every relevant push, so the downloadable ZIP cannot silently fall behind the code.
- Changed: the portable deployer is rebuilt from the 2.2.0 `dist/`, `worker/` and `wrangler.toml`, and shipped as `ntagio-portable-win.zip`. The old `[vars] MODE = "chat"` is gone and `keep_vars = true` is present in the shipped config.
- Added: a Random button next to the password field, and a post-join hint on how to copy the NFC tap link.
- Changed: the chat interface now uses a consolidated modern design layer (`client/css/modern.css`) with Inter typography, neutral surfaces, refined bubbles, composer and panels. All JavaScript selectors are unchanged.

## 2.1.0
- Fixed: file message bubbles collapsed (file name cut to one letter, size wrapped).
- Fixed: when the node's room allow-list refuses a room, the app said "Connected" and retried every 3 seconds forever. It now shows "This node does not allow that room" and stops retrying.
- Fixed: a tag link with a room name or password over 15 characters is rejected with a clear message instead of joining a truncated room.
- Fixed: a call to an undefined `setStatus()` made the "could not join" path on tap links unreachable; removed.
- Added back `.gitignore` (node_modules, .wrangler, .dev.vars, .env). `dist/` stays committed.
- Manual: troubleshooting rows updated.

## 2.0.0
- Apple-style UI: SF-style font stack, iOS colors, frosted panels, iMessage-blue bubbles.
- New default wallpaper: soft Apple-style gradients (7 themes, no pattern).
- Fixed: User Guide page was blank.
- Fixed: on phones the chat was shifted 16px right and the right edge of your own bubbles was clipped.
- Fixed: oversized "Enter a Room" icon in the sidebar.
- Fixed: image preview, chat header and file-transfer styles that the redesign had dropped.
- Fixed: on phones the message bar covered the sidebar.
- Login card: help button top-right, title centered, footer below the card.
- Deploy: `keep_vars = true` in wrangler.toml, so the default Deploy command works and buyers change no settings.
- README / MANUAL: new 3-step deploy path, US spelling.
