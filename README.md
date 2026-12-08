# NFC One-Tap Encrypted Chat

A private, end-to-end encrypted chat room that opens when you tap an NFC tag.
No app to install, no account for the people you chat with, no subscription.

You publish one small serverless app to **your own free Cloudflare account**,
write a tag link onto an NFC tag, and anyone who taps that tag lands directly
inside your room. Only you need a Cloudflare account, and the node runs under
your own name.

## Deploy in about 5 minutes

**Fork this repository to your own GitHub account first**, then deploy your
fork. Deploying somebody else's repository would give you a node you do not
control.

1. Fork the repository, then click **Deploy to Cloudflare** on your fork.
2. Sign in to Cloudflare and to GitHub when asked, and click **Authorize**.
   (Both accounts are free. GitHub only keeps your copy of the code, which
   Cloudflare builds from.)
3. **Generate a one-time `CLAIM_TOKEN` first.** The guided setup page has a
   local browser generator — click it, copy the token, and paste it into the
   `CLAIM_TOKEN` variable when Cloudflare asks for configuration. Do not skip
   this: without it a stranger could claim your node before you do.
4. Click **Deploy**. Open your new `workers.dev` site, paste the same
   `CLAIM_TOKEN` into the **Claim this node** panel and submit. This makes the
   node yours and closes the claim window for good.
5. Download the **encrypted owner backup** from **Settings → Node
   administration → Owner backup** and store the file away from this device.
   The claim token is redeemed once; the backup is the only way back on a new
   phone.
6. Create your first room, then open **Settings → Node administration** to set
   your own name, colour and contact details.
7. In the same panel, create an NFC tag and write the link it gives you onto the
   tag — once. The link never has to be rewritten.

On Windows you can skip the browser steps: the portable deployer generates the
token, prints a claim link, and opens it for you once.

Brand-new Cloudflare account? Cloudflare asks you to pick a free `workers.dev`
name once. Pick anything, then continue.

Full step-by-step instructions and a troubleshooting table:
[MANUAL-EN.md](MANUAL-EN.md).

Prefer not to use GitHub? A Windows portable deployer (no Node install) is
available: unzip it and double-click `deploy.cmd`.

## Stable tag links

A tag link carries a public tag id and a secret tag key:

```
https://your-node.example/#t=<TAG_ID>&k=<TAG_KEY>
```

The room name and password are **derived in the browser** from the tag key and
a day index that the server supplies, so:

- everyone who taps the tag on the same day lands in the same room;
- the next day is a fresh room, with no rewriting of the tag;
- how many days a room stays open is a per-tag setting (1 = today only,
  0 = never expires);
- the server never sees the tag key, the room name, or the password.

Rotation modes are **fixed** (one room forever), **daily** and **weekly**. The
day index comes from the server rather than the phone's clock, so devices with
skewed clocks still agree on which room is "today".

## How it works

- **Frontend:** framework-free ES modules, built with Vite.
- **Backend:** Cloudflare Workers + Durable Objects, used as a blind relay.
- **Transport:** WebSocket, with end-to-end encryption between clients.
- **Storage:** no message history. Live messages exist only in memory. The only
  data kept is room settings, tag registry entries, branding, abuse reports
  (metadata only), and encrypted notes left for later — deleted once read or
  after 7 days.
- **Closed by default:** a freshly deployed node cannot be claimed without the
  one-time claim token, and after that only the owner can create rooms.
- **Limits:** 60 connections per address, 300 per node, 100 active rooms.

The room password is a key-derivation factor and travels only in the URL
fragment (after `#`), so it is never sent to the server. The server sees
encrypted payloads, connection timing and room hashes — never plaintext.

## Security model

- RSA-2048 server identity, rotated in memory, with a **pinned fingerprint**:
  browsers remember the key they first saw and refuse to connect if it changes.
- ECDH key agreement per client, combined with the room password.
- **ChaCha20-Poly1305 (RFC 8439) AEAD** for all messages, with per-message
  nonces and authentication. A forged or tampered packet is dropped, never
  processed.
- Optional `ALLOWED_ROOMS` allow-list, entry webhook (room hash prefix only,
  throttled), and abuse-report webhook.

This is a self-hosted private channel, not an anonymity guarantee. Physical
possession of the tag remains the real access boundary.

## Message in a bottle

Every deployment can throw and pick up bottles, and there is no server behind
it. A bottle is packed into the URL fragment:

```
https://your-node.example/#b=b1.<compressed payload>
```

Browsers never send fragments to servers, so the text never reaches a log —
anyone's log. The "sea" is wherever links are shared: a group chat, a forum, a
Discord channel, a QR code on a poster. A bottle written on one buyer's node
opens unchanged on any other buyer's node, because every deployment runs the
same build.

- open **Settings → Message in a bottle → Write a bottle** to throw one;
- opening somebody's bottle link shows it instantly, no room or login needed;
- **Add a line and throw it back** grows the bottle as it travels;
- bottles you pick up are kept on your device only (20 most recent).

Bottles are **public by design**: the text lives in the link, so anyone holding
the link can read it. The UI says so. Never put secrets in one. There is no
central service to moderate, no account, and no message content on any server.

## Encrypted table bottle

A tag room also has a private-to-the-table note box in
**Settings → Table bottle**. The text is encrypted in the browser with a key
derived from the tag key; the Worker stores only ciphertext for at most 72
hours. Owners can read and delete notes in their own browser because they hold
the tag key — the Worker and Cloudflare cannot. Each table is capped at 50
notes, rate limited per device, and can be paused or disabled. A 6-hour alarm
cleans expired data. There is no server-side keyword filtering: moderation is
the owner's four controls plus opt-in reports.

The owner **can** read notes: open the sticker link in your own browser, enter
that table, and use **Settings → Table bottle → Pick one up**. The plaintext
appears in the owner's browser only — it is never stored on the node. There is
no central moderation inbox in the admin panel; it offers delete, device block,
pause and opt-in reports instead. This is a deliberate decision: the bottle
stays end-to-end encrypted and the node owner (the vendor) never holds readable
content.

## Links and backup

Sticker links are rebuilt from an independent master seed, not from the claim
token. Download the encrypted owner backup from **Settings → Node
administration → Owner backup**; it contains the seed and owner secret
encrypted with a passphrase you choose. Losing the seed means rewriting every
sticker. Use **Reset link** to invalidate a printed sticker without changing
the table id.

## Buyer admin panel

Owners get a panel in **Settings → Node administration**:

- **Brand** — product name, tagline, footer, accent colour, logo, contact
  email, terms and privacy URLs. Applies immediately; no redeploy, no tag
  rewriting.
- **NFC tags** — create, configure rotation/validity/business hours, reset a
  link, disable or delete a tag.
- **Security** — the node's key fingerprint, a "trust this node again" control
  after a legitimate redeploy, and an emergency shut-off that
  disconnects everyone and refuses new connections.
- **Abuse reports** — metadata by default (room hash, time, coarse caller hash),
  and nothing else. The owner can switch on "Let reporters attach the exact text"
(off by default); only then may a reporter choose to attach it.

Policy templates to adapt (do not ship them unchanged) live in
[`docs/ACCEPTABLE-USE.md`](docs/ACCEPTABLE-USE.md) and
[`docs/PRIVACY-POLICY.md`](docs/PRIVACY-POLICY.md).

## Tests

```
npm test
```

Fourteen suites run with plain Node, no test framework:

- `test/aead.test.mjs` — RFC 8439 vectors, tamper rejection, and 200 random
  round-trips cross-checked against Node's native `chacha20-poly1305`.
- `test/config.test.mjs` — tag sanitising, day-index boundaries, timezone and
  rollover-hour handling, brand sanitising.
- `test/qr.test.mjs` — QR encoding round-tripped through a real decoder, for
  all versions 1–10.
- `test/bottle.test.mjs` — bottle encoding, tamper rejection, limits and
  cross-node links.
- `test/bottle-ui.test.mjs` — every render path runs without throwing, and
  bottle text never goes through `innerHTML`.
- `test/v42.test.mjs` — link versions, Web NFC overwrite/error classification,
  reset rejection and the grid layout rules.
- `test/nfc-ui.test.mjs` — the settings panel shows only a versioned sticker
  link, the owner credential stays separate, and owners can rebuild every link.

173+ assertions, no test framework.

## Credits and license

Built on [NodeCrypt](https://github.com/shuaiplus/nodecrypt) by shuaiplus,
ISC license. See [LICENSE](LICENSE) for the full ISC terms. The ISC licence
requires the copyright notice to stay in the source and licence file; it does
not require the name to appear in the user interface.

### Avatar assets

The optional sample photos in `client/public/avatars/` are AI-generated; they
are not real people or stock-library photos. See
[`client/public/avatars/README.md`](client/public/avatars/README.md) for
provenance notes. The app defaults to generated illustrations, and avatar
settings only affect your own avatar.
