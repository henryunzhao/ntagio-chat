# Changelog

## 4.3.8 (production hardening: recovery, per-tab flow, byte-accurate limits)

Fixes the owner-review defect list D01–D08 on top of 4.3.7. NFC data format,
Worker name and Durable Object migrations are unchanged. Flow tag identity
(D10) and WebSocket tiered limits (D11) remain deliberately out of scope.

- **Recovery on a new device (D01).** The login page now has a "Restore owner
  access" entry: choose the encrypted backup and enter its passphrase to
  restore the master seed + owner secret locally, with no server call. Node
  Admin can also create a one-time `#owner=` link that makes another device the
  owner without joining any room. The in-admin restore button is unchanged.
- **Per-tab Flow context (D02).** Tag id and group key are stored in
  sessionStorage (localStorage fallback), so two open tag links no longer
  cross-contaminate. Added a two-tab isolation test.
- **Claim/status race (D03).** A shared `claimInProgress` flag suppresses the
  claim prompt while a token is being redeemed, including out-of-order status
  responses. Added a deferred-response race test.
- **Read-path limits & byte-accurate bodies (D04).** Bottle and flow GET reads
  are rate limited per address; GET requests now carry the real client IP;
  `readJson` counts UTF-8 bytes, not UTF-16 code units.
- **Backup KDF upgrade (D05).** New backups use PBKDF2-SHA256 with 600000
  iterations and a versioned format. Older 150000-iteration backups still
  restore: the iteration count is read from each file's own `kdf` tag.
- **Release tag from source (D06).** CI derives `RELEASE_TAG` from
  `package.json` at runtime and rejects a build whose CHANGELOG top section
  disagrees with that version. No more hard-coded tag that can overwrite an
  older release.
- **Docs aligned (D07/D08).** Connection limit, test count and the claim-token
  steps now match the code and the guided setup page; bottle success copy no
  longer claims delivery ("Sent to the table network"). Test chapter states
  that dependencies must be installed first.
- New tests: `claim-race` and `restore-ui`; flow and hardening suites extended
  for per-tab isolation, byte counting and GET limits.
- **Versioned release asset names (D09).** The downloadable assets are now
  `nfc-tap-chat-v4.3.8.zip` (portable deployer) and
  `one-tap-chat-v4.3.8.zip` (source kit), replacing the generic
  `portable-win.zip` / `portable-source.zip`. CI derives both names from
  `package.json`, so they track the shipped tag automatically; the permanent
  v1.0 base asset keeps its original name and is never touched. The setup
  page links to the exact versioned asset.

## 4.3.7 (one skin, brand-driven, light + dark; merge of 4.3.6 and 4.3.2-hardened)

Built on the 4.3.6 source (claim modal, CI dry-run, NAT limits, claim-ui test) with the 4.3.2-hardened fixes put back.

- **Skin follows the brand colour.** The system-style skin reads tokens only. `--color-accent` (from Brand settings) now drives the login button, send button, own bubbles, active room, focus rings, dialog buttons and settings controls. The text on top of the accent is chosen automatically (white, or black for light colours such as yellow).
- **Dark mode, complete.** One dark token set (true-black grey ramp, system-dark blue default) replaces the half-finished block in `modern.css`. Covers login, chat, sidebar, settings, admin, dialogs, claim modal, upload sheet, menus, flow-bottle dialogs and the emoji picker. `color-scheme: light dark` so native controls follow.
- **Plaintext report attachment is OFF by default.** New owner switch in Node Admin → Security ("Let reporters attach the exact text"). While off, the Worker discards any attached text even if a client sends it, and the report form does not offer it.
- **Recovery wording unified** in `package.json`, `wrangler.toml`, `MANUAL-EN.md` and `deploy.cmd`: the claim token works once; recovery is the encrypted Owner backup, or a new `CLAIM_TOKEN` together with a new `RESET_OWNER`. `package-lock.json` now matches the version.
- **`deploy.cmd` can no longer publish a stale `dist/`.** If the source tree is present it always rebuilds; the shipped `dist/` is used only by the portable bundle (no `client/`). `dist/` is rebuilt for this release.
- **Accessibility:** composer is keyboard-focusable, join/send controls are real keyboard targets (Enter/Space), icons use `currentColor`.
- **Security headers** on every API response (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `frame-ancestors 'none'`); assets keep the full CSP from 4.3.6.
- Image `src` is limited to inline raster images (one shared `safeImageSrc`).
- New tests: `hardening` (plaintext switch, IP hashing, limits, headers) and `theme` (brand colour contrast, no hardcoded accent, dark token set).

## 4.3.6 (claim overlay visibility, brand gradients, dark mode & CI dry-run)

- **Claim overlay fix:** Added `.show` class to `#claim-panel` overlay so unclaimed nodes render visibly instead of staying at `opacity: 0`; added backdrop click-to-close, focus trap, and focus restoration.
- **Brand gradients & dark mode:** `.login-btn`, `.send-message-btn`, and `.bubble.me` now derive from `var(--color-accent)` instead of hardcoded `#4f46e5`; added `@media (prefers-color-scheme: dark)` tokens, opaque `.settings-header`, centered `.login-container`, and live `renderLegalBar()` refresh on `languageChange`.
- **CI dry-run target:** `portable-bundle.yml` now runs `wrangler deploy --dry-run` inside `base/unpacked/portable` and verifies `client/js/util.aead.js`.

## 4.3.5 (hardening + portable bundle + UX polish)

- **Portable bundle fix:** CI now copies `client/js/util.aead.js` alongside `worker/` and runs `npx wrangler deploy --dry-run` before packing.
- **Claim UX & security:** Unclaimed node prompt now renders inside an accessible modal overlay (`role="dialog"`, `aria-modal`, close button, Esc), aligns token length validation to 20–64 chars, and maps `claim_token_used` / `bad_claim_token` in all 5 languages. `deploy.cmd` clarifies that `claim-token.txt` is one-time use.
- **Brand accent propagation:** Setting `accentColor` now updates `--color-accent-hover` and `--color-accent-soft` via `color-mix()`.
- **Shared-NAT friendly limits:** Raised `MAX_CONN_PER_IP` to 60 and `FLOW_PER_IP_DAY` to 24; hardened `showImageModal()` with `safeImageSrc()`.

## 4.3.2 – 4.3.4 (security & compliance pass)

- Restored Worker CSP + security response headers (`frame-ancestors 'none'`, `nosniff`, `no-referrer`), persistent DO-backed claim throttling, `safeImageSrc()` Data URL whitelist, and `readJson()` 64KB body cap.
- Added Preferences / Node Admin tabs with keyboard ARIA support, `Legal Bar` with built-in Terms/Privacy fallback, owner `ensureOwnerFlowGroup()` derivation on tag creation, independent `tid` Flow threads, and EN/ZH bilingual `site/index.html` with local `CLAIM_TOKEN` generator.

## 4.3.1 (vendor-neutral delivery)

- **No vendor brand in the shipped app.** Flow/Tag localStorage keys moved
  from `ntagio.flow.*` to `chat.flow.*`; no vendor string remains in `dist/`.
- **Neutral CI base asset.** The permanent runtime base is now
  `portable-base-v1.0.zip`, and the upstream/fork gates point at the neutral
  public repository `henryunzhao/one-tap-chat-kit`.
- Buyers deploy their own node from the neutral setup page; the operator name,
  legal terms and contact details are supplied by the buyer, not the software
  author. No functional change to rooms, encryption or UI.

## 4.3.0 (owner settings UI/UX redesign)

- **Wider, calmer settings drawer.** The settings panel is now 380px wide
  (up from 260px), so labels, fields and buttons no longer stack into a
  cramped single-character column. The mobile breakpoint matches.
- **Readable descriptions.** Setting descriptions use normal word wrapping
  instead of breaking into a tall vertical strip of single characters.
- **Full-width fields, single-column forms.** Admin and owner forms put the
  label above the control and give inputs the full row width; toggles stay on
  one line. NFC action rows use a clean two-column grid.
- **Clear button hierarchy.** Save / Create / Download read as primary
  actions, Reset / Delete / Clear as destructive actions. Bottle and
  display-name buttons share the same theme tokens as the rest of the UI,
  ending the stray purple look.
- **No more white boxes in settings.** Claim panel, QR area, admin table,
  bottle cards and dialogs share one themed surface with rounded corners,
  soft shadows and focus-visible states — consistent with the rest of the
  app and readable in light and dark themes.
- Five languages stay in sync; no visual change alters owner workflows or
  the encrypted transport.

## 4.2.1 (sticker link clarity + Web NFC fixes)

- The settings page now shows **one** sticker link: a stable tag link rebuilt
  from the master seed. The classic room link is no longer presented as a
  write-to-tag link, and the owner credential moved into its own section with
  a clear warning. Multi-tag owners get a selector.
- `writeTagWithWebNfc()` passes `overwrite: true`, so factory-prefilled or
  previously written tags no longer fail. Capability detection now requires
  a secure top-level context, and `NotAllowedError` / `NotSupportedError` /
  `NetworkError` produce distinct, actionable messages instead of "not
  supported". Copy-and-NFC-Tools remains available as a fallback.
- Fixed the invisible "Hide QR code" button: `.nfc-qr { display:flex }`
  overrode the UA `[hidden]` rule; an explicit `.nfc-qr[hidden]` rule now wins.
- Admin and report forms use a two-column grid instead of a horizontal flex
  row, so labels no longer collapse to one character per line on a phone.
  Long fingerprints and links wrap anywhere.
- **Reset link now really invalidates a printed sticker.** The version is in
  the link (`&v=`), the client compares it with the server's current version,
  and the server rejects a mismatch with 4412. Old v1 stickers without `&v=`
  keep working until reset. Also added 4407 to the close-code list so outside
  opening hours shows a message.
- **Decision recorded:** table bottles stay end-to-end encrypted. The node
  stores only ciphertext, so there is no server-side keyword filtering and no
  central moderation inbox. The owner can still read a note by opening the
  sticker link in their own browser; the admin panel offers delete, device
  block, pause and opt-in reports. This supersedes the earlier "owner-readable
  for moderation" option — the vendor must never hold readable content.
- **Engineering follow-up before release:** the bundle workflow now targets a
  new `v4.2.1` Release, so pushing never overwrites the shipped `v4.2` assets.
  The accidentally dropped `.gitattributes` and `.dev.vars.example` are
  restored — CRLF stays locked across checkouts and the Deploy button's
  `CLAIM_TOKEN` guide stays intact. Neutral asset names are unchanged.

## 4.2.0 (engineering follow-up)

- Added `.gitattributes` so `deploy.cmd`/`*.bat` always stay CRLF, shell
  scripts stay LF, and `dist/` plus image assets stay byte-exact in git —
  the CRLF fix can no longer regress through a checkout on another machine.
- Release assets use neutral names: the product zip is `portable-win.zip`,
  the source kit is `portable-source.zip`, both under the `v4.2` Release.
  The workflow renames the permanent v1.0 base bundle's legacy top folder
  to `portable` when packing, so buyers never see a vendor folder name.
  The v1.0 base asset itself is untouched.
- The bundle job is gated to the upstream repository, so forks without the
  permanent base asset no longer fail on every push.

## 4.2.0 (stable identity, recoverable links, encrypted table bottles)

### Fixed
- **Removed the 24-hour RSA rotation and the idle `pendingKeyRotation` sweep.**
  Browsers pin a node's first fingerprint; the old automatic rotation locked
  out every returning visitor. The owner can now explicitly re-trust a node
  after a genuine redeploy from Settings → Node administration.
- **CI guard corrected** from `ntagio_owner_node` to `nfc_owner_node`; that was
  the only failing grep in the workflow.
- **Deploy-button path is no longer a dead end.** The Deploy button offers
  `CLAIM_TOKEN` as a form field (`.dev.vars.example` + `cloudflare.bindings`),
  an unclaimed node shows a one-field claim panel, and the setup page and
  manual no longer promise a `claim-link.txt` the button never creates.
- `deploy.cmd` rewritten with CRLF line endings; `package-lock.json`
  regenerated from `package.json`; package version set to 4.2.0.
- `util.image.js` now uses the shared i18n module instead of a private `t()`,
  so the over-8 MB message is translated in all five languages.

### Changed
- **CLAIM_TOKEN is redeemed once.** The Worker returns a fresh random owner
  secret over the encrypted channel; the token is never stored and cannot be
  used as an owner credential afterwards.
- **tagKey is derived from an independent master seed** with HKDF, not from the
  owner secret. All sticker links can be rebuilt after a new phone or a cleared
  browser; `version + 1` invalidates a printed sticker. The seed and owner
  secret travel only in a passphrase-encrypted backup file.
- **Reports are structured by default.** A fixed reason code is stored; exact
  text is only saved when the reporter explicitly opts in. The privacy policy
  now states that exception plainly.
- Added business-hours support per tag (default off, cross-midnight and owner
  timezone handled on the server, with a clear visitor message).

### Added
- **Encrypted table bottles.** Notes are sealed in the browser with a key
  derived from the tag key; the Worker stores only ciphertext for up to 72
  hours, with a 50-per-table cap, device rate limit, device ban, pause and
  per-tag disable. A 6-hour Durable Object alarm sweeps expired keys.
- Owner backup UI (download/restore with a passphrase), link reset button and
  recoverable link display in the tag list.
- 10 new structural tests; total 130 assertions across 6 suites.

### Notes
- The `#b=` fragment bottle from 4.1.0 is unchanged and still public. It is a
  shareable link, not a table bottle. This release does not implement
  cross-owner delivery or the heavy five-tab admin console.
- Server-side content filtering is impossible once bottles are encrypted.
  Moderation relies on the four owner controls plus opt-in reports.

## 4.1.0 (message in a bottle)

### Added
- **Message in a bottle, with no server at all.** The whole bottle is packed
  into the URL fragment as `#b=b1.<deflate + base64url>`, so it never reaches a
  server or any log. Every deployment runs the same build, so a bottle written
  on one buyer's node opens on any other buyer's node; the "sea" is whatever
  group chat, forum or poster the link is shared in.
- Bottles can be passed on: each person adds a line and throws it back, so the
  chain grows. Up to 8 hops, 500 characters per message, 15 for the name.
- Web Share API on phones, clipboard on desktops; the last 20 bottles opened
  are kept on the device only.
- `client/js/util.bottle.js`, 28 encoding/limit/link tests and 7 UI smoke
  tests. The UI tests also assert that bottle text never goes through
  `innerHTML`.
- 31 new UI strings translated into all five languages.

### Fixed
- The bottle overlay had no DOM id, so its close button and repeat openings
  could not find it. Fixed.

### Notes
- Bottles are deliberately **not encrypted**: to be picked up by a stranger
  the text has to be readable by whoever holds the link. The UI says so
  plainly and warns against putting secrets in a bottle. No central service
  stores or moderates anything.

## 4.0.0 (white-label, stable tag links, AEAD)

Breaking changes are listed first; a fresh deployment is assumed, so no
migration path is provided.

### Breaking
- **Encryption replaced.** The unauthenticated AES-256-CBC and bare ChaCha20
  paths are gone. All messages now use ChaCha20-Poly1305 (RFC 8439) AEAD with a
  fresh nonce per message, and the wire format is `v2|<nonce>|<ct>|<tag>`. A
  packet that fails authentication is dropped instead of being processed. Old
  `v1` packets are rejected.
- **Node claiming requires a token.** A freshly deployed node can no longer be
  claimed by whoever creates a room first. `deploy.cmd` generates a one-time
  `CLAIM_TOKEN`, prints a claim link and saves `claim-link.txt` and
  `claim-token.txt`. A node with neither `CLAIM_TOKEN` nor `ALLOW_UNCLAIMED=1`
  refuses to be claimed at all.
- **Internal identifiers renamed.** Storage keys, PBKDF2 salts and HKDF domain
  separators no longer carry a vendor name (`nfc_owner_node`, `nfc_device`,
  `nfc_idle`, `nfc-room-v4|`, `nfc-tag|`, `nfc-tag-salt-v4`). Rooms and devices
  from 3.x are therefore not carried over.
- **Dependencies removed.** `aes-js` and `js-chacha20` are gone; the AEAD
  implementation is local and synchronous, so the message path needed no async
  conversion.
- **Server key is pinned.** Browsers remember the server key fingerprint they
  first saw and refuse to connect if it changes, instead of silently accepting
  a new key. A configured `pinnedServerKeyFingerprint` is honoured.
- **Room lifetime is free-form.** The four presets are replaced by any whole
  number of hours from 0 to 8760 (0 = never).

### Added
- **Stable tag links with automatic rotation.** A tag carries `#t=<TAG_ID>&k=<TAG_KEY>`
  and is written once. The room name and password are derived in the browser
  with HKDF from the tag key and a day index the server supplies, so everyone
  who taps on the same day lands in the same room and the next day is a fresh
  room — with no rewriting of the tag. Modes: fixed, daily, weekly. Validity is
  a per-tag number of days (1 = today only, 0 = never). The server never sees
  the tag key, the room name or the password.
- **Buyer admin panel** (Settings → Node administration): branding, tag
  management, security (key fingerprint + emergency shut-off), abuse reports.
- **White-label branding.** `brand.json` ships neutral defaults and the admin
  panel overrides them at runtime, so a buyer renames the node without
  redeploying or rewriting tags. Every user-visible vendor string is gone from
  the app; the ISC attribution stays in `LICENSE` and the source, where the
  licence requires it.
- **Abuse reports.** Visitors can report a room from Settings. A report stores
  only the room hash, a timestamp and a coarse caller hash — never message
  content, which the node cannot read. Rate limited to one per 60 seconds, 200
  kept, optional `REPORT_WEBHOOK_URL`.
- **Web NFC writing.** On Android in Chrome the app can write the tag directly,
  so no separate NFC app is needed. A bundled QR encoder (versions 1–10, error
  correction M) provides a fallback for posters and counters.
- **Policy templates.** `docs/ACCEPTABLE-USE.md` and `docs/PRIVACY-POLICY.md`
  are starting points to adapt, not finished policies.
- **New public endpoints:** `GET /api/brand`, `GET /api/tag/<id>` (returns the
  current day index and server time), `POST /api/report`, `GET /api/status`.
- **New admin endpoints:** `GET /api/admin/state`, `POST /api/admin/brand`,
  `POST|PUT|DELETE /api/admin/tag[/<id>]`, `POST /api/admin/disable`,
  `POST /api/admin/reports/clear`. The owner secret is re-checked on every
  request.
- **Tests.** `npm test` runs three suites with plain Node: AEAD against RFC 8439
  vectors plus 200 random round-trips cross-checked against Node's native
  `chacha20-poly1305`; tag and brand config; and QR encoding round-tripped
  through a real decoder for all versions 1–10. 85 assertions, no test
  framework.

### Fixed
- `decryptMessage` returned `{}` on failure, which let forged packets reach the
  action handlers. It now returns `null` and the caller drops the packet.
- `client.joining` was never reset after a join attempt, so a second attempt
  could be refused. Added `clearJoining()`.
- The English `meta.og_title` and `meta.twitter_title`, and the French
  `meta.twitter_title`, carried Spanish text. All are now correct.
- `nfc.joining_tag` contained a double-escaped `\\u2019`, which rendered
  literally. Fixed.
- The setup page linked to a specific vendor repository and release, which
  would have handed buyers a node they did not control. It now reads
  `site/config.js` and disables the Deploy button until `deployRepo` points at
  the buyer's own fork.
- The settings panel read `rd.tagKey`, which was never stored, so a tag room
  could not show its own stable link. The tag key is now kept in memory on the
  device that opened the tag link, and a missing key falls back to the derived
  room link instead of printing a link that could not work.
- 84 new UI strings are translated into all five languages; previously they
  existed only as English fallbacks.

### Changed
- The setup page is a template: neutral branding, deployment from the buyer's
  own fork, a claim step, a branding step, a tag step and a responsibilities
  step.
- `deploy.cmd` is de-branded, generates the claim token, passes it with
  `--var`, and prints the claim link.
- `wrangler.toml` documents `CLAIM_TOKEN`, `ALLOW_UNCLAIMED`,
  `REPORT_WEBHOOK_URL` and `RESET_OWNER`.
- `package.json` and `vite.config.js` are de-branded and no longer reference
  the removed crypto packages.
- Room membership can be capped per tag with `maxMembers`.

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
