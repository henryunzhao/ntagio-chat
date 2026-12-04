# NTAGIO — NFC One-Tap Encrypted Chat

A private, end-to-end encrypted chat room that opens when you tap an NFC tag.
No app to install, no account for the people you chat with, no subscription.

You publish one small serverless app to **your own free Cloudflare account**,
write the room link onto an NFC tag, and anyone who taps that tag lands
directly inside your room. Only the tag owner needs a Cloudflare account.

## Deploy in about 5 minutes

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/henryunzhao/ntagio-chat)

1. Click **Deploy to Cloudflare**.
2. Sign in to Cloudflare and to GitHub when asked, and click **Authorize**.
   (Both accounts are free. GitHub is only used to keep a copy of this code
   that Cloudflare builds from.)
3. On the setup screen, leave every field as it is and click **Deploy**.
4. Open your new `*.workers.dev` link, create a room and a password, then open
   **Settings → NFC Tap Link** and copy the link.
5. Write that link onto your NFC tag with the free **NFC Tools** app.

You do not need to change any settings, add variables or run any commands.

Brand-new Cloudflare account? Cloudflare asks you to pick a free `workers.dev`
name once. Pick anything, then continue.

Full step-by-step instructions and a troubleshooting table:
[MANUAL-EN.md](MANUAL-EN.md).

Prefer not to use GitHub? A Windows portable deployer (`ntagio-portable-win.zip`,
no Node install) is offered on the setup page at <https://ntagio.com/setup>.

Messages are live only: both people must keep the room open at the same time.
Live messages are never stored, and closing the page loses the conversation. The one exception is a note left while you are alone in the room (see below).

## How it works

- **Frontend:** framework-free ES modules, built with Vite.
- **Backend:** Cloudflare Workers + Durable Objects, used as a blind relay.
- **Transport:** WebSocket, with end-to-end encryption between clients.
- **Storage:** no message history. Live messages exist only in memory. The only
  data kept is room settings (owner proof hash, lifetime, closed/sharing flags) and
  encrypted notes left for later, deleted once read or after 7 days.
- **Closed by default:** only the node owner (the first person to create a room) can create rooms. Strangers who know the address cannot.
- **Limits:** 20 connections per address, 300 per node, 100 active rooms.

The room password is a key-derivation factor and travels only in the URL
fragment (after `#`), so it is never sent to the server. The server sees
encrypted payloads, connection timing and room hashes — never plaintext.

## Security model

- RSA-2048 server identity, rotated in memory.
- ECDH key agreement per client, combined with the room password.
- AES-256 for client-server control messages, ChaCha20 for client-to-client
  chat messages, with per-message IV/nonce.
- Optional `ALLOWED_ROOMS` allow-list and entry webhook (room hash prefix only, throttled to one alert per room per 10 minutes).

This is a self-hosted private channel, not an anonymity guarantee. Physical
possession of the tag remains the real access boundary.

## Credits and license

Built on [NodeCrypt](https://github.com/shuaiplus/nodecrypt) by shuaiplus,
ISC license. This fork adds the NFC tap-link layer, one-click deployment and
the packaging around it. See [LICENSE](LICENSE) for the full ISC terms.

### Avatar assets

The optional sample photos in `client/public/avatars/` are AI-generated for
this project; they are not real people or stock-library photos. See
[`client/public/avatars/README.md`](client/public/avatars/README.md) for the
exact provenance and usage notes. The app defaults to generated illustrations,
and avatar settings only affect your own avatar.
