# NFC One-Tap Chat Kit — Setup Manual (English)

A private, end-to-end encrypted chat room that opens when you tap an NFC tag.
No app, no account for the people you chat with, and no subscription.

**How it works, in one sentence:** you publish one small serverless app to your
own free Cloudflare account, write the room link onto the NFC tag, and anyone
who taps that tag lands directly inside your room.

Only **one** person — the tag owner — needs a Cloudflare account. Everyone else
just taps.

---

## 0. Before you start (5 minutes)

| You need | Notes |
|---|---|
| A computer (Windows / macOS / Linux) | Used once, for setup only |
| Node.js 18 or newer | Free, from nodejs.org. Only needed during setup |
| A free Cloudflare account | Sign up at dash.cloudflare.com. No card, no paid plan |
| An NFC-capable phone | iPhone XS / XR or newer, or any Android phone with NFC |
| The NFC tag that came with this kit | NTAG215 recommended |

You do **not** need: a domain name, a web host, a subscription, an Apple
Developer account, or an app from any store.

Messages are live only: both people must keep the room open at the same time to
exchange messages. Live messages are never stored, and closing the page loses
the conversation. The one exception is a note left while you are alone (see
"Owner controls and notes for later").

---

## 1. Install Node.js (only for deploying from your computer)

Download the **LTS** version from <https://nodejs.org> and install it with the
default options. To check it worked, open a terminal and run:

```
node --version
```

Anything starting with `v18`, `v20`, `v22` or higher is fine.

> Skipping this step is the single most common cause of setup failure. The
> `deploy.cmd` script will tell you clearly if Node.js is missing.

---

## 2. Publish your node

### Easiest: the Deploy button (no Node.js needed)

Use this if you have the link or QR card from the kit.

1. Open the Deploy link and click **Deploy to Cloudflare**.
2. Sign in to Cloudflare and GitHub, and click **Authorize** when asked.
3. Leave every field on the setup screen as it is and click **Deploy**.
4. When it finishes, open the `*.workers.dev` address it shows. That is your
   chat node. Skip ahead to step 3.

If Cloudflare asks you to choose a `workers.dev` name (new accounts only), pick
any name and continue.

### Alternative: deploy from your computer

Unzip the kit anywhere — a normal folder such as `Documents\nfc-kit` is fine.
Avoid a path with unusual characters.

**Windows:** double-click **`deploy.cmd`**.

**macOS / Linux:** open a terminal in the kit folder and run:

```
npm install && npm run build && npx wrangler deploy
```

The script does four things: finds Node.js → installs dependencies → builds the
web app → publishes it to Cloudflare.

The first run opens a browser and asks you to log in to Cloudflare and click
**Allow**. This is Cloudflare's normal authorization step; it grants Wrangler
permission to deploy into *your* account.

**Brand-new Cloudflare account:** Cloudflare requires one `workers.dev`
subdomain before anything can be published to it. If your account does not have
one yet, the script stops once and tells you exactly where to click (Workers and
Pages → **Set up a subdomain**, free, one time). Pick any name, then double-click
`deploy.cmd` again. Nothing is left half-written.

When it finishes you will see:

```
YOUR NODE IS LIVE
https://ntagio-chat.your-subdomain.workers.dev
```

That URL is also saved to `deployed-url.txt`. Keep it — it is your chat node.

> If the last line says the URL could not be read, open
> <https://dash.cloudflare.com> → **Workers and Pages** and copy the address
> from there.

---

## 3. Create your room

Open the URL from step 2 in a browser. Fill in the login form:

- **Your name** — what the other person will see, up to 15 characters
- **Room name** — the room identifier, up to 15 characters
- **Password** — up to 15 characters, **at least 8 recommended** (8 or more is also what notes for later need; the Random button picks a strong one)

Click to join. You are now inside an empty room, waiting for someone.

Write both the room name and the password down somewhere safe. There is no
password reset: the password is never stored anywhere, it only derives the
encryption key. Forget it and the room is gone — create a new one.

**Choose the password properly.** It is the only thing standing between a
stranger and your conversation, and it is short by design. Use random
characters, not `1234` or a birthday. Example: `K7mq2Zt`.

---

## 4. Copy the link that goes on the tag

Inside the app, open **Settings** and scroll to **NFC Tap Link**.

It shows the exact URL for your current room, for example:

```
https://ntagio-chat.your-subdomain.workers.dev/#room=myroom&pwd=K7mq2Zt
```

Click **Copy**. Underneath it you will see a character count and whether it fits
an NTAG213 (144 bytes) or needs an NTAG215 (504 bytes).

**Why the link looks like that:** everything after `#` stays inside the browser.
`room` and `pwd` are never sent to the server, so your password cannot leak from
the node — this is what keeps the chat zero-knowledge. Do not move those values
into a `?query=`, which *would* be sent.

If you would rather not carry the password on the tag, delete `&pwd=...` and
share the password in person. Then the tag only carries the room name, and
tapping alone is not enough to get in.

---

## 5. Write the tag

Install **NFC Tools** (free, iOS and Android) — or any app that writes NDEF
records.

1. Open NFC Tools → **Write** → **Add a record** → **URL / URI**
2. Paste the link from step 4
3. Tap **Write**, then hold the phone against the tag until it confirms
4. Read the tag back with **Other → Read** to verify the URL is correct

Test it before you trust it: lock the phone, wake the screen, and tap the tag
against the **top edge** of the phone.

### Tag rules that decide whether this feels like magic or like a broken product

| Phone | What makes a tap work |
|---|---|
| iPhone XS / XR and newer | Screen must be **awake**. A sleeping iPhone will not read the tag. Hold it to the top edge, near the camera |
| Android | NFC **enabled** in settings, screen **unlocked** |
| Any phone | Thick metal cases and magnetic mounts block the signal. Remove the case when testing |
| Any phone | The tag must contain a **URL / URI** NDEF record. A raw serial number does nothing |

---

## 6. How a second person joins

Send them the same link — or simply let them tap the same tag. They open it in
their phone's browser, the room fills in automatically, and the chat opens.

Both phones must be on the **same node** (the same `workers.dev` URL). A link
posted on social media works too: whoever holds it can enter, which is exactly
why the password must be strong.

Nothing is installed on their phone and they never see a Cloudflare page.

---

## 7. Optional: lock the tag against rewriting

NTAG21x tags support a 32-bit password (`PWD`) and a `PACK` byte. Enable it with
a proper writer (NFC Tools' Pro features, or NXP's TagWriter) so a passer-by
cannot silently overwrite your tag with their own link.

Be aware of what this does and does not buy you:

- It stops casual **re-writing and cloning** of the tag.
- It does **not** make the tag unreadable to a determined person with a
  dedicated reader. Physical possession remains the real security boundary.
- Write down the tag password. A locked tag you cannot authenticate is scrap.

---

## 8. Optional: restrict the node to your rooms

If you ever share the node URL publicly, set an allow-list so unknown rooms
cannot use your node.

In <https://dash.cloudflare.com> → Workers and Pages → your worker →
**Settings → Variables**, add:

| Name | Value | Effect |
|---|---|---|
| `ALLOWED_ROOMS` | `myroom,work` | Comma-separated room names. Anything else is refused and disconnected |
| `NOTIFY_WEBHOOK_URL` | `https://api.day.app/your-key` | POSTs when someone joins any room, at most once per room every 10 minutes. Contains only the first 8 characters of the room hash — never the password, never a message |
| `MODE` | `chat` | Keep this as `chat`. `drop` is reserved for a future product and is disabled in this build |

Redeploy or wait for the worker to pick up the new variables.

### Tap alerts (optional)

Set `NOTIFY_WEBHOOK_URL` if you want a message when someone taps your tag —
for example a customer at the front desk while you are briefly away:

- The POST fires when a **new member joins any room**, at most **once per room
  every 10 minutes**. A page refresh, a second visitor, and your own return
  during that window do not send another alert.
- The body is `{"content":"Someone tapped your NFC tag and joined room #a1b2c3d4"}`.
  It carries only the first 8 characters of the room hash — never the room
  name, the password, or any chat message.
- The example value is [Bark](https://bark.day.app/) for iPhone. DingTalk,
  WeCom and Telegram expect a different JSON shape, so use a small forwarder
  if you prefer those.
- Because the room name and password live after `#` in the link and are never
  sent to the server, the alert cannot contain a ready-made join link.

**To rejoin quickly as the owner**, open **Settings -> NFC Tap Link -> Owner
link -> Copy** and save that link in your phone's bookmarks or notes. It looks
like this:

```
https://your-node.workers.dev/#room=yourroom&pwd=yourpass&name=Henry&owner=...
```

The `owner=` part is your private proof of ownership. Adding `&name=Owner` or
`&owner=1` by hand does **not** make anyone an owner. Only the owner sees the
**NFC Tap Link** and **Room controls** sections in Settings; visitors get
Profile, Notifications, Privacy, Language and Theme.

When the alert arrives, open that bookmark and you enter the same room as the
owner instead of as a guest.

**Changing a display name**: a tag link can omit `name`, in which case each
visitor joins as a randomly generated `Guest_XXXX`. After entering the room,
open **Settings → Your profile → Display name**, enter the name you want and
tap **Save**. Everyone already in the room sees the new name immediately —
there is no need to reconnect or re-tap the tag.

---

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `deploy.cmd` says Node.js was not found | Install Node.js LTS from nodejs.org, then run it again |
| It says a `workers.dev` subdomain is needed | One-time setup: dashboard → Workers and Pages → Set up a subdomain, then run it again |
| You redeployed and your variables vanished | Check that `keep_vars = true` is still in `wrangler.toml`. Re-add the variables in the dashboard |
| Deploy stops with a login error | Run `deploy.cmd` again and complete the browser login. Nothing is half-written |
| Deploy succeeds but no URL is printed | Copy the address manually from the Cloudflare dashboard |
| Tapping the tag does nothing | NFC is off, the screen is asleep, a thick case is in the way, or the tag holds no URI record |
| The page opens but shows the login form with empty fields | The tag was written without `#room=...`, or the app was updated and the tag is stale. Re-copy the link from Settings |
| The room loads but is empty | The other person has not tapped yet, or they are on a different node URL |
| The other person cannot get in | Room name or password typo — both are case-sensitive |
| "This node does not allow that room" | The node has an allow-list (`ALLOWED_ROOMS`) and the tag's room is not on it. Fix the room name on the tag or add it to the list |
| No tap alert arrived | `NOTIFY_WEBHOOK_URL` is unset, the webhook service rejected the POST, or the same room was already alerted within the last 10 minutes |
| "This tag link is not valid" | The room name or password on the tag is longer than 15 characters. Shorten it and rewrite the tag |
| "Could not join — check the link on your tag" | The link on the tag is truncated. Rewrite it, or shorten the room name |
| Someone joined but messages never arrive | One side is on a network that blocks WebSockets (rare corporate Wi-Fi). Try mobile data |

---

## What the server can and cannot see

- **Cannot see:** message contents, the room password, or even the room name in
  readable form. The room travels as a SHA-256 hash.
- **Can see:** that some client connected, how many clients are in a room
  (as hashes), and rough message timing and size.
- **Does store:** nothing persistent. A Durable Object holds the room in memory
  while people are connected.

The shared key is derived from an ECDH exchange **combined with** your room
password. Even if the server tried to substitute keys in the middle, it does
not know the password and cannot derive the final key. That is why the password
belongs on the tag and not on the server.

---

## Credits and license

Built on **NodeCrypt** by shuaiplus — <https://github.com/shuaiplus/nodecrypt>,
ISC license. This kit adds the NFC tap-link layer, a one-click deploy script and
the packaging around it. The upstream license and attribution are kept in
`LICENSE`.

Nothing here is a promise of anonymity. It is a small, honest, self-hosted
private channel that costs nothing to run and needs no app to use.


## Owner controls and notes for later

**Strangers cannot create rooms.** A fresh node belongs to the first person who
creates a room on it, so open your new site and create your room right after
deploying. From then on only your phone (or your owner link) can create rooms.
Someone who finds the web address can open the page, but gets "This tag is not
set up on this node". Guests who tap your tag go straight in.

**Who is the owner?** The server checks a secret kept on your phone, so a name
like "Owner" gives nothing. Open
**Settings -> NFC Tap Link -> Owner link** and copy it to restore owner powers
on another phone. Keep that link private. Opening your own tag on the same
phone also keeps you the owner.

**Room controls (Settings, owner only)**

| Control | What it does |
|---|---|
| Block members from sharing | Hides the Share button for everyone else. Anyone who already has the link can still use it. |
| Room lifetime | After everyone has left, the link stops working after 1, 7 or 30 days (default: never). You can always get back in. |
| Close room | Disconnects everyone now. The link stays closed until you open the room again. |

A link cannot be taken back from someone who has already seen the password. To
cut someone off for good, close the room and write a new room name and password
to your tag.

**Auto sign-out.** Everyone can pick 15, 30 or 60 minutes (default 30) in
Settings -> Privacy. After that long with no activity the app leaves every room
and clears the chat from memory.

**Notes for later.** If you are alone in a room, a text message you send is
encrypted in your browser and held by your Worker for up to 7 days (20 notes,
1000 characters each). The next person to join receives it and the server
deletes it straight away. It needs a room password of at least 8 characters.
Photos and files are live only. The server can see that a note exists and how
big it is, not what it says.

**Lost your owner link?** In the Cloudflare dashboard open your Worker ->
Settings -> Variables and add `RESET_OWNER` with any new value (change it again
to reset again). Tags you already wrote keep working. Then create a room on the
site and you are the owner again. Do this soon, because until you do, whoever
creates a room first becomes the owner.
