import { generateClientId, encryptMessage, decryptMessage, logEvent, isString, isObject, getTime, sha256Hex } from './utils.js';

// BIANTIE LA geek-kit fork additions
// - MODE            : "chat" (default) | "drop" (reserved for the one-shot drop product)
// - ALLOWED_ROOMS   : optional comma-separated plaintext room names; when set, anything else is refused
// - NOTIFY_WEBHOOK_URL : optional; POSTed when someone joins a room, at most
//                        once per room in NOTIFY_COOLDOWN_MS
// Upstream: shuaiplus/nodecrypt (ISC)

// Tap alerts are throttled per room: a client refresh, a second visitor, or
// the owner stepping back in must not produce a flood of notifications.
const NOTIFY_COOLDOWN_MS = 10 * 60 * 1000;

// Abuse limits. A node is single-tenant and small, so these are generous for
// real use but stop a stranger from burning the free Cloudflare quota.
const MAX_CONN_PER_IP = 20;      // simultaneous sockets from one address
const MAX_CONN_TOTAL = 300;      // simultaneous sockets on the node
const MAX_CHANNELS = 100;        // simultaneously active rooms

// Offline messages ("mailbox"): ciphertext only, deleted once read.
const MAILBOX_MAX = 20;                         // messages waiting per room
const MAILBOX_MAX_CHARS = 6000;                 // size of one encrypted blob
const MAILBOX_TTL_MS = 7 * 24 * 3600 * 1000;    // unread messages expire

// Owner-selectable room lifetime after the last person leaves (hours; 0 = never)
const TTL_CHOICES = [0, 24, 168, 720];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Mode gate. "drop" is scaffolded for the Phase-2 one-shot product and is
    // deliberately disabled in this build so the shipped kit behaves as chat.
    // 模式开关：drop 为后续「一次性投递」预留，本版本禁用。
    const mode = String((env && env.MODE) || 'chat').toLowerCase();
    if (mode === 'drop') {
      return new Response(JSON.stringify({ error: 'drop mode is reserved and not enabled in this build' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      });
    }

    // 处理WebSocket请求
    const upgradeHeader = request.headers.get('Upgrade');
    if (upgradeHeader && upgradeHeader === 'websocket') {
      const id = env.CHAT_ROOM.idFromName('chat-room');
      const stub = env.CHAT_ROOM.get(id);
      // Hand the real client address to the room for per-IP connection caps.
      // Any value the browser sent for this header is overwritten.
      const headers = new Headers(request.headers);
      headers.set('x-ntagio-ip', request.headers.get('CF-Connecting-IP') || 'unknown');
      return stub.fetch(new Request(request, { headers }));
    }

    // 处理API请求
    if (url.pathname.startsWith('/api/')) {
      // ...API 逻辑...
      return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
    }

    // 其余全部交给 ASSETS 处理（自动支持 hash 文件名和 SPA fallback）
    return env.ASSETS.fetch(request);
  }
};

export class ChatRoom {  constructor(state, env) {
    this.state = state;
    this.env = env || {};

    // Build the room whitelist once. Room names travel only as SHA-256 hashes,
    // so the operator configures plaintext names and we hash them here.
    // 白名单只保存明文的哈希值，服务器本身仍看不到房间名。
    const rawAllowed = this.env.ALLOWED_ROOMS ? String(this.env.ALLOWED_ROOMS) : '';
    let allowed = null;
    if (rawAllowed.trim()) {
      allowed = new Set();
      rawAllowed.split(',').map(s => s.trim()).filter(Boolean).forEach(name => {
        const h = sha256Hex(name);
        if (h) allowed.add(h);
      });
    }
    this.allowedRoomHashes = allowed;
    
    // Use objects like original server.js instead of Maps
    this.clients = {};
    this.channels = {};

    // Last webhook time per room hash. A cooldown avoids duplicate alerts when
    // a client reconnects or the owner enters right after reading the notice.
    // Memory-only: a restart merely allows one extra notice, which is harmless.
    this.lastNotifyAt = {};
    this.ipCounts = {};
    
    this.config = {
      seenTimeout: 60000,
      debug: false
    };
    
    // Initialize RSA key pair through one shared promise (never twice)
    this.keyInitPromise = null;
    this.ensureKeyPair().catch(() => {});
  }

  async ensureKeyPair() {
    if (this.keyPair) return;
    if (!this.keyInitPromise) {
      this.keyInitPromise = this.initRSAKeyPair()
        .catch((error) => {
          this.keyInitPromise = null;   // allow a retry after a failed init
          throw error;
        });
    }
    await this.keyInitPromise;
  }

  async initRSAKeyPair() {
    try {
      let stored = await this.state.storage.get('rsaKeyPair');
      if (!stored) {
        console.log('Generating new RSA keypair...');
          const keyPair = await crypto.subtle.generateKey(
          {
            name: 'RSASSA-PKCS1-v1_5',
            modulusLength: 2048,
            publicExponent: new Uint8Array([1, 0, 1]),
            hash: 'SHA-256'
          },
          true,
          ['sign', 'verify']
        );

        // 并行导出公钥和私钥以提高性能
        const [publicKeyBuffer, privateKeyBuffer] = await Promise.all([
          crypto.subtle.exportKey('spki', keyPair.publicKey),
          crypto.subtle.exportKey('pkcs8', keyPair.privateKey)
        ]);
        
        stored = {
          rsaPublic: btoa(String.fromCharCode(...new Uint8Array(publicKeyBuffer))),
          rsaPrivateData: Array.from(new Uint8Array(privateKeyBuffer)),
          createdAt: Date.now() // 记录密钥创建时间，用于后续判断是否需要轮换
        };
        
        await this.state.storage.put('rsaKeyPair', stored);
        console.log('RSA key pair generated and stored');
      }
      
      // Reconstruct the private key
      if (stored.rsaPrivateData) {
        const privateKeyBuffer = new Uint8Array(stored.rsaPrivateData);
        
        stored.rsaPrivate = await crypto.subtle.importKey(
          'pkcs8',
          privateKeyBuffer,
          {
            name: 'RSASSA-PKCS1-v1_5',
            hash: 'SHA-256'
          },
          false,
          ['sign']
        );      }
        this.keyPair = stored;
      
      // 检查密钥是否需要轮换（如果已创建超过24小时）
      if (stored.createdAt && (Date.now() - stored.createdAt > 24 * 60 * 60 * 1000)) {
        // 如果没有任何客户端，则执行密钥轮换
        if (Object.keys(this.clients).length === 0) {
          console.log('密钥已使用24小时，进行轮换...');
          await this.state.storage.delete('rsaKeyPair');
          this.keyPair = null;
          await this.initRSAKeyPair();
        } else {
          // 否则标记需要在客户端全部断开后进行轮换
          await this.state.storage.put('pendingKeyRotation', true);
        }
      }
    } catch (error) {
      console.error('Error initializing RSA key pair:', error);
      throw error;
    }
  }

  async fetch(request) {
    // Check for WebSocket upgrade
    const upgradeHeader = request.headers.get('Upgrade');
    if (!upgradeHeader || upgradeHeader !== 'websocket') {
      return new Response('Expected WebSocket Upgrade', { status: 426 });
    }

    // Ensure RSA keys are initialized exactly once
    await this.ensureKeyPair();
    if (!this.keyPair) {
      return new Response('Server key not ready', { status: 503 });
    }

    // Connection caps (per address and node-wide)
    const ip = String(request.headers.get('x-ntagio-ip') || 'unknown');
    if ((this.ipCounts[ip] || 0) >= MAX_CONN_PER_IP || Object.keys(this.clients).length >= MAX_CONN_TOTAL) {
      return new Response('Too many connections', { status: 429 });
    }

    const webSocketPair = new WebSocketPair();
    const [client, server] = Object.values(webSocketPair);

    // Accept the WebSocket connection
    this.handleSession(server, ip);

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }  // WebSocket connection event handler
  async handleSession(connection, ip = 'unknown') {    connection.accept();

    // 清理旧连接
    await this.cleanupOldConnections();

    const clientId = generateClientId();

    if (!clientId || this.clients[clientId]) {
      this.closeConnection(connection);
      return;
    }

    logEvent('connection', clientId, 'debug');    // Store client information
    this.clients[clientId] = {
      connection: connection,
      seen: getTime(),
      ip: ip,
      isOwner: false,
      deviceId: '',
      key: null,
      shared: null,
      channel: null
    };
    this.ipCounts[ip] = (this.ipCounts[ip] || 0) + 1;

    // Send RSA public key
    try {
      logEvent('sending-public-key', clientId, 'debug');
      this.sendMessage(connection, JSON.stringify({
        type: 'server-key',
        key: this.keyPair.rsaPublic
      }));
    } catch (error) {
      logEvent('sending-public-key', error, 'error');
    }    // Handle messages
    connection.addEventListener('message', async (event) => {
      const message = event.data;

      if (!isString(message) || !this.clients[clientId]) {
        return;
      }

      this.clients[clientId].seen = getTime();

      if (message === 'ping') {
        this.sendMessage(connection, 'pong');
        return;
      }

      logEvent('message', [clientId, typeof message === 'string' ? message.length : 0], 'debug');      // Handle key exchange
      if (!this.clients[clientId].shared && message.length < 2048) {
        try {
          // Generate ECDH key pair using P-384 curve (equivalent to secp384r1)
          const keys = await crypto.subtle.generateKey(
            {
              name: 'ECDH',
              namedCurve: 'P-384'
            },
            true,
            ['deriveBits', 'deriveKey']
          );

          const publicKeyBuffer = await crypto.subtle.exportKey('raw', keys.publicKey);
          
          // Sign the public key using PKCS1 padding (compatible with original)
          const signature = await crypto.subtle.sign(
            {
              name: 'RSASSA-PKCS1-v1_5'
            },
            this.keyPair.rsaPrivate,
            publicKeyBuffer
          );

          // Convert hex string to Uint8Array for client public key
          const clientPublicKeyHex = message;
          const clientPublicKeyBytes = new Uint8Array(clientPublicKeyHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
          
          // Import client's public key
          const clientPublicKey = await crypto.subtle.importKey(
            'raw',
            clientPublicKeyBytes,
            { name: 'ECDH', namedCurve: 'P-384' },
            false,
            []
          );

          // Derive shared secret bits (equivalent to computeSecret in Node.js)
          const sharedSecretBits = await crypto.subtle.deriveBits(
            {
              name: 'ECDH',
              public: clientPublicKey
            },
            keys.privateKey,
            384 // P-384 produces 48 bytes (384 bits)
          );          // Take bytes 8-40 (32 bytes) for AES-256 key
          this.clients[clientId].shared = new Uint8Array(sharedSecretBits).slice(8, 40);

          const response = Array.from(new Uint8Array(publicKeyBuffer))
            .map(b => b.toString(16).padStart(2, '0')).join('') + 
            '|' + btoa(String.fromCharCode(...new Uint8Array(signature)));
          
          this.sendMessage(connection, response);

        } catch (error) {
          logEvent('message-key', [clientId, error], 'error');
          this.closeConnection(connection);
        }

        return;
      }

      // Handle encrypted messages
      if (this.clients[clientId].shared && message.length <= (8 * 1024 * 1024)) {
        this.processEncryptedMessage(clientId, message);
      }
    });    // Handle connection close
    connection.addEventListener('close', (event) => {
      logEvent('close', [clientId, event && event.code], 'debug');

      const entry = this.clients[clientId];
      if (!entry) return;                  // already cleaned up / duplicate close
      const channel = entry.channel;
      this.dropClient(clientId);           // remove first so no re-entry is possible
      this.afterLeave(channel, clientId);
    });
  }

  // Remove a client and release its per-address slot exactly once.
  dropClient(clientId) {
    const entry = this.clients[clientId];
    if (!entry) return null;
    delete this.clients[clientId];
    if (entry.ip) {
      this.ipCounts[entry.ip] = Math.max(0, (this.ipCounts[entry.ip] || 1) - 1);
      if (!this.ipCounts[entry.ip]) delete this.ipCounts[entry.ip];
    }
    return entry;
  }

  // Update the room after a member left: drop the id, tell the others, and
  // start the "empty since" clock used by the owner's room-lifetime setting.
  afterLeave(channel, clientId) {
    if (!channel || !this.channels[channel]) return;
    const members = this.channels[channel];
    const idx = members.indexOf(clientId);
    if (idx >= 0) members.splice(idx, 1);

    if (members.length === 0) {
      delete this.channels[channel];
      this.touchEmpty(channel);
      return;
    }

    try {
      this.broadcastMemberList(channel);
    } catch (error) {
      logEvent('close-list', [clientId, error], 'error');
    }
  }
  // Process encrypted messages
  processEncryptedMessage(clientId, message) {
    let decrypted = null;

    try {
      decrypted = decryptMessage(message, this.clients[clientId].shared);

      logEvent('message-decrypted', [clientId, decrypted && decrypted.a], 'debug');

      if (!isObject(decrypted) || !isString(decrypted.a)) {
        return;
      }

      const action = decrypted.a;

      if (action === 'j') {
        this.handleJoinChannel(clientId, decrypted).catch((e) => logEvent('join', e, 'error'));
      } else if (action === 'c') {
        this.handleClientMessage(clientId, decrypted);
      } else if (action === 'w') {
        this.handleChannelMessage(clientId, decrypted);
      } else if (action === 'o') {
        this.handleOwnerOp(clientId, decrypted).catch((e) => logEvent('owner-op', e, 'error'));
      } else if (action === 'p') {
        this.handleMailboxPut(clientId, decrypted).catch((e) => logEvent('mailbox-put', e, 'error'));
      } else if (action === 'k') {
        this.handleMailboxAck(clientId, decrypted).catch((e) => logEvent('mailbox-ack', e, 'error'));
      }

    } catch (error) {
      logEvent('process-encrypted-message', [clientId, error], 'error');
    } finally {
      decrypted = null;
    }
  }
  // Handle channel join requests
  async handleJoinChannel(clientId, decrypted) {
    const client = this.clients[clientId];
    if (!client || !isString(decrypted.p) || client.channel || client.joining) {
      return;
    }
    client.joining = true;

    // The room is the SHA-256 of its name (checked against the whitelist) plus
    // a password-derived id. Same name with another password is a separate
    // room, so strangers cannot squat on a name or see each other's members.
    const roomHash = decrypted.p;
    const rid = isString(decrypted.r) ? decrypted.r : '';
    const channel = rid ? roomHash + '.' + rid : roomHash;

    // Both parts are hex. Anything else is rejected so it can never be used
    // to build odd storage keys.
    if (!/^[0-9a-f]{64}$/.test(roomHash) || (rid && !/^[0-9a-f]{64}$/.test(rid))) {
      this.denyJoin(clientId, 4400, 'bad_room');
      return;
    }

    // Room whitelist (opt-in). Once ALLOWED_ROOMS is configured, every other
    // room is refused and the socket is dropped — this is the cut-off valve for
    // a self-hosted node that strangers might scan.
    // 房间白名单（可选）：配置后其他房间一律拒绝并断开连接。
    if (this.allowedRoomHashes && !this.allowedRoomHashes.has(roomHash)) {
      logEvent('message-join-denied', String(roomHash).slice(0, 8), 'info');
      // 4403 = room not allowed. The client reads this code, tells the user,
      // and stops reconnecting (it used to retry every 3 seconds forever).
      this.denyJoin(clientId, 4403, 'room_not_allowed');
      return;
    }

    try {
      const meta = await this.loadMeta(channel);
      if (!this.clients[clientId]) return;          // left while we were reading

      // Owner proof: the creator's browser keeps a random secret and sends it
      // on every join. The first secret seen for a room becomes its owner.
      const secret = isString(decrypted.s) && decrypted.s.length >= 16 && decrypted.s.length <= 64 ? decrypted.s : null;
      const secretHash = secret ? sha256Hex(secret) : null;

      // CLOSED BY DEFAULT: only the node owner can create a room. The first
      // person to present an owner secret on a fresh node becomes its owner;
      // after that, a stranger who knows the web address can open the page but
      // cannot create or enter any room that does not already exist.
      const { isOwner, claimed } = await this.resolveOwner(secretHash);
      if (!this.clients[clientId]) return;

      if (!isOwner) {
        // 4404 = no such room on this node (rooms are created by the owner only)
        if (!meta.exists) { this.denyJoin(clientId, 4404, 'room_unknown'); return; }
        // 4410 = the owner closed this room. 4411 = the room outlived its lifetime.
        if (meta.closed) { this.denyJoin(clientId, 4410, 'room_closed'); return; }
        if (meta.ttlHours > 0 && meta.emptySince && Date.now() - meta.emptySince > meta.ttlHours * 3600 * 1000) {
          this.clearMailbox(channel);
          this.denyJoin(clientId, 4411, 'room_expired');
          return;
        }
      } else {
        meta.exists = true;                          // the owner creates the room by entering it
        meta.closed = false;                         // ...and walking back in reopens a closed one
      }

      if (!this.channels[channel] && Object.keys(this.channels).length >= MAX_CHANNELS) {
        this.denyJoin(clientId, 4429, 'too_many_rooms');
        return;
      }

      meta.emptySince = null;
      await this.saveMeta(channel, meta);
      if (!this.clients[clientId]) return;

      const wasEmpty = !this.channels[channel] || this.channels[channel].length === 0;

      client.channel = channel;
      client.isOwner = isOwner;
      client.justClaimed = claimed;
      client.deviceId = isString(decrypted.d) ? decrypted.d.slice(0, 32) : '';

      if (wasEmpty) {
        this.channels[channel] = [clientId];
      } else {
        this.channels[channel].push(clientId);
      }

      this.broadcastMemberList(channel);

      // Any join fires the optional webhook; notifyRoomEntry() throttles it
      // per room so refreshes and the owner's own return stay quiet.
      this.notifyRoomEntry(channel);

      await this.deliverMailbox(clientId);

    } catch (error) {
      logEvent('message-join', [clientId, error], 'error');
    }
  }

  // Who owns this node? One owner secret per node, claimed by the first
  // visitor who presents one. The secret itself is never stored — only its hash.
  async loadNode() {
    const reset = String((this.env && this.env.RESET_OWNER) || '');
    let node = await this.state.storage.get('node');
    if (!node || node.resetToken !== reset) {
      // Fresh node, or the operator changed RESET_OWNER in the dashboard to take the node back.
      node = { ownerHash: null, resetToken: reset };
      await this.state.storage.put('node', node);
    }
    return node;
  }

  resolveOwner(secretHash) {
    // Serialized so two simultaneous first visitors cannot both claim the node.
    this.nodeLock = (this.nodeLock || Promise.resolve()).catch(() => null).then(async () => {
      const node = await this.loadNode();
      if (!secretHash) return { isOwner: false, claimed: false };
      if (!node.ownerHash) {
        node.ownerHash = secretHash;
        await this.state.storage.put('node', node);
        return { isOwner: true, claimed: true };
      }
      return { isOwner: node.ownerHash === secretHash, claimed: false };
    });
    return this.nodeLock;
  }

  denyJoin(clientId, code, reason) {
    const client = this.clients[clientId];
    if (!client) return;
    this.closeConnection(client.connection, code, reason);
    this.dropClient(clientId);
  }

  // ---- Room settings kept in Durable Object storage -------------------------
  async loadMeta(channel) {
    const stored = await this.state.storage.get('meta:' + channel);
    return Object.assign({
      exists: false, closed: false, noShare: false, ttlHours: 0,
      emptySince: null, createdAt: Date.now()
    }, stored || {});
  }

  async saveMeta(channel, meta) {
    await this.state.storage.put('meta:' + channel, meta);
  }

  // Start the room-lifetime clock when the last person leaves.
  touchEmpty(channel) {
    this.loadMeta(channel).then((meta) => {
      if (!meta.exists) return;                       // not a real room
      meta.emptySince = Date.now();
      return this.saveMeta(channel, meta);
    }).catch((e) => logEvent('touch-empty', e, 'error'));
  }

  // ---- Owner actions: close the room, block sharing, set its lifetime -------
  async handleOwnerOp(clientId, d) {
    const client = this.clients[clientId];
    if (!client || !client.channel || !isString(d.k)) return;
    const channel = client.channel;
    const meta = await this.loadMeta(channel);
    const node = await this.loadNode();
    // The secret is checked on every action, not just remembered from the join.
    if (!node.ownerHash || !isString(d.s) || sha256Hex(d.s) !== node.ownerHash) return;

    if (d.k === 'noshare') {
      meta.noShare = !!d.v;
      await this.saveMeta(channel, meta);
      this.broadcastMemberList(channel);
    } else if (d.k === 'ttl') {
      const v = Number(d.v);
      if (!TTL_CHOICES.includes(v)) return;
      meta.ttlHours = v;
      await this.saveMeta(channel, meta);
      this.broadcastMemberList(channel);
    } else if (d.k === 'close') {
      meta.closed = true;
      await this.saveMeta(channel, meta);
      this.clearMailbox(channel);
      const members = (this.channels[channel] || []).slice();
      delete this.channels[channel];
      for (const id of members) {
        const c = this.clients[id];
        if (c) {
          this.closeConnection(c.connection, 4410, 'room_closed');
          this.dropClient(id);
        }
      }
    }
  }

  // ---- Offline messages ----------------------------------------------------
  // The server stores only an opaque encrypted blob. It is handed to the next
  // person who joins and deleted as soon as that person confirms receipt.
  async handleMailboxPut(clientId, d) {
    const client = this.clients[clientId];
    if (!client || !client.channel) return;
    const channel = client.channel;
    const reply = (ok, e, i) => this.sendMessage(client.connection, encryptMessage({ a: 'q', ok, e: e || null, i: i || null, r: d.i || null }, client.shared));

    if (!isString(d.m) || d.m.length > MAILBOX_MAX_CHARS) return reply(false, 'size');
    const others = (this.channels[channel] || []).filter((id) => id !== clientId && this.isClientInChannel(this.clients[id], channel));
    if (others.length) return reply(false, 'online');     // someone is here: send live instead

    const now = Date.now();
    const list = await this.state.storage.list({ prefix: 'mb:' + channel + ':' });
    const stale = [];
    let count = 0;
    for (const [key, v] of list) {
      if (!v || now - v.ts > MAILBOX_TTL_MS) stale.push(key); else count++;
    }
    if (stale.length) await this.state.storage.delete(stale);
    if (count >= MAILBOX_MAX) return reply(false, 'full');

    const id = String(now).padStart(14, '0') + '-' + generateClientId().slice(0, 8);
    await this.state.storage.put('mb:' + channel + ':' + id, { id, d: client.deviceId || '', m: d.m, ts: now });
    reply(true, null, id);
    this.notifyMailbox(channel);
  }

  async deliverMailbox(clientId) {
    const client = this.clients[clientId];
    if (!client || !client.channel) return;
    const now = Date.now();
    const list = await this.state.storage.list({ prefix: 'mb:' + client.channel + ':' });
    const items = [];
    const stale = [];
    for (const [key, v] of list) {
      if (!v || now - v.ts > MAILBOX_TTL_MS) { stale.push(key); continue; }
      // Never hand a device its own message back (it may rejoin before the reader).
      if (v.d && v.d === client.deviceId) continue;
      items.push({ i: v.id, m: v.m, t: v.ts });
    }
    if (stale.length) await this.state.storage.delete(stale);
    if (items.length && this.clients[clientId]) {
      this.sendMessage(client.connection, encryptMessage({ a: 'b', p: items }, client.shared));
    }
  }

  async handleMailboxAck(clientId, d) {
    const client = this.clients[clientId];
    if (!client || !client.channel || !Array.isArray(d.p)) return;
    const keys = d.p.slice(0, 50)
      .filter((id) => isString(id) && /^[0-9]{14}-[0-9a-f]{8}$/.test(id))
      .map((id) => 'mb:' + client.channel + ':' + id);
    if (keys.length) await this.state.storage.delete(keys);
  }

  clearMailbox(channel) {
    this.state.storage.list({ prefix: 'mb:' + channel + ':' })
      .then((list) => list.size ? this.state.storage.delete([...list.keys()]) : null)
      .catch((e) => logEvent('clear-mailbox', e, 'error'));
  }

  notifyMailbox(channel) {
    const hookUrl = this.env && this.env.NOTIFY_WEBHOOK_URL;
    if (!hookUrl) return;
    const key = 'm:' + channel;
    const now = Date.now();
    if (now - (this.lastNotifyAt[key] || 0) < NOTIFY_COOLDOWN_MS) return;
    this.lastNotifyAt[key] = now;
    try {
      const task = fetch(hookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: `Someone left a message in room #${String(channel).slice(0, 8)}` })
      }).catch(() => null);
      if (this.state && typeof this.state.waitUntil === 'function') this.state.waitUntil(task);
    } catch (error) {
      logEvent('notify-mailbox', error, 'error');
    }
  }

  // Fire-and-forget "someone tapped your tag" notice.
  // Only the room hash prefix is sent — never the password, never any message.
  // At most one notice per room in NOTIFY_COOLDOWN_MS, so a page refresh or the
  // owner stepping back in does not send a second alert.
  // 只推送房间哈希前缀，绝不包含密码或聊天内容；每房间 10 分钟内最多一次。
  notifyRoomEntry(channel) {
    const hookUrl = this.env && this.env.NOTIFY_WEBHOOK_URL;
    if (!hookUrl) return;

    const now = Date.now();
    if (now - (this.lastNotifyAt[channel] || 0) < NOTIFY_COOLDOWN_MS) return;
    this.lastNotifyAt[channel] = now;

    try {
      const shortId = String(channel).slice(0, 8);
      const body = JSON.stringify({
        content: `Someone tapped your NFC tag and joined room #${shortId}`
      });

      const task = fetch(hookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body
      }).catch(() => null);

      if (this.state && typeof this.state.waitUntil === 'function') {
        this.state.waitUntil(task);
      }
    } catch (error) {
      logEvent('notify-room-entry', error, 'error');
    }
  }
  // Handle client messages
  handleClientMessage(clientId, decrypted) {
    if (!isString(decrypted.p) || !isString(decrypted.c) || !this.clients[clientId].channel) {
      return;
    }

    try {
      const channel = this.clients[clientId].channel;
      const targetClient = this.clients[decrypted.c];

      if (this.isClientInChannel(targetClient, channel)) {
        const messageObj = {
          a: 'c',
          p: decrypted.p,
          c: clientId
        };

        const encrypted = encryptMessage(messageObj, targetClient.shared);
        this.sendMessage(targetClient.connection, encrypted);

        messageObj.p = null;
      }

    } catch (error) {
      logEvent('message-client', [clientId, error], 'error');
    }
  }  // Handle channel messages
  handleChannelMessage(clientId, decrypted) {
    if (!isObject(decrypted.p) || !this.clients[clientId].channel) {
      return;
    }
    
    try {
      const channel = this.clients[clientId].channel;
      // 过滤有效的目标成员
      const validMembers = Object.keys(decrypted.p).filter(member => {
        const targetClient = this.clients[member];
        return isString(decrypted.p[member]) && this.isClientInChannel(targetClient, channel);
      });

      // 处理所有有效的目标成员
      for (const member of validMembers) {
        const targetClient = this.clients[member];
        const messageObj = {
          a: 'c',
          p: decrypted.p[member],
          c: clientId
        };        const encrypted = encryptMessage(messageObj, targetClient.shared);
        this.sendMessage(targetClient.connection, encrypted);

        messageObj.p = null;
      }

    } catch (error) {
      logEvent('message-channel', [clientId, error], 'error');
    }
  }
  // Broadcast member list to channel
  broadcastMemberList(channel) {
    try {
      const members = this.channels[channel];
      if (!members) return;

      this.loadMeta(channel).then((meta) => {
        const live = this.channels[channel];
        if (!live) return;
        for (const member of live) {
          const client = this.clients[member];

          if (this.isClientInChannel(client, channel)) {
            const messageObj = {
              a: 'l',
              p: live.filter((value) => value !== member),
              // Tell each client its own id so the UI can mark "me" correctly
              // and exclude self from private-chat targets. The list itself
              // deliberately excludes self.
              s: member,
              ow: !!client.isOwner,       // are you the node owner?
              nc: !!client.justClaimed,   // did you just claim this node?
              ns: !!meta.noShare,         // sharing blocked by the owner
              ttl: meta.ttlHours || 0     // room lifetime after everyone leaves (hours)
            };
            this.sendMessage(client.connection, encryptMessage(messageObj, client.shared));
          }
        }
      }).catch((error) => logEvent('broadcast-member-list', error, 'error'));
    } catch (error) {
      logEvent('broadcast-member-list', error, 'error');
    }
  }  // Check if client is in channel
  isClientInChannel(client, channel) {
    return (
      client &&
      client.connection &&
      client.shared &&
      client.channel &&
      client.channel === channel ?
      true :
      false
    );
  }
  // Send message helper
  sendMessage(connection, message) {
    try {
      // In Cloudflare Workers, WebSocket.READY_STATE_OPEN is 1
      if (connection.readyState === 1) {
        connection.send(message);
      }
    } catch (error) {
      logEvent('sendMessage', error, 'error');
    }
  }  // Close connection helper
  closeConnection(connection, code, reason) {
    try {
      if (code) connection.close(code, reason || '');
      else connection.close();    } catch (error) {
      logEvent('closeConnection', error, 'error');
    }
  }
  
  // 连接清理方法
  async cleanupOldConnections() {
    const seenThreshold = getTime() - this.config.seenTimeout;
    const clientsToRemove = [];

    // 先收集需要移除的客户端，避免在迭代时修改对象
    for (const clientId in this.clients) {
      if (this.clients[clientId].seen < seenThreshold) {
        clientsToRemove.push(clientId);
      }
    }

    // 然后一次性移除所有过期客户端
    for (const clientId of clientsToRemove) {
      try {
        logEvent('connection-seen', clientId, 'debug');
        const entry = this.clients[clientId];
        // Keep channel membership in sync — stale ids used to survive cleanup.
        if (entry && entry.channel && this.channels[entry.channel]) {
          const members = this.channels[entry.channel];
          const idx = members.indexOf(clientId);
          if (idx >= 0) members.splice(idx, 1);
          if (members.length === 0) delete this.channels[entry.channel];
        }
        if (entry) entry.connection.close();
        this.dropClient(clientId);
        if (entry && entry.channel && this.channels[entry.channel] === undefined) this.touchEmpty(entry.channel);
      } catch (error) {
        logEvent('connection-seen', error, 'error');
      }
    }
    
    // 如果没有任何客户端和房间，检查是否需要轮换密钥
    if (Object.keys(this.clients).length === 0 && Object.keys(this.channels).length === 0) {
      const pendingRotation = await this.state.storage.get('pendingKeyRotation');
      if (pendingRotation) {
        console.log('没有活跃客户端或房间，执行密钥轮换...');
        await this.state.storage.delete('rsaKeyPair');
        await this.state.storage.delete('pendingKeyRotation');
        this.keyPair = null;
        this.keyInitPromise = null;
        await this.ensureKeyPair();
      }
    }
    
    return clientsToRemove.length; // 返回清理的连接数量
  }
}
