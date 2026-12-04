// Simple i18n utility for NodeCrypt
// NodeCrypt 简单国际化工具

// Language definitions
// 语言定义
const LANGUAGES = {
	en: {
		code: 'en',
		name: 'English',
		flag: '🇺🇸',
		translations: {
			// Meta tags for SEO
			'meta.description': 'NTAGIO by BIANTIE LA - a private end-to-end encrypted chat room that opens when you tap an NFC tag. No app, no subscription, self-hosted on your own free Cloudflare account.',
			'meta.keywords': 'nfc tag chat, nfc bracelet, tap to chat, end-to-end encryption, BIANTIE LA, NTAGIO, Cloudflare Workers, self-hosted messenger, private room',
			'meta.og_title': 'NTAGIO NFC One-Tap Chat - BIANTIE LA',
			'meta.og_description': 'Tap an NFC tag, land in a private end-to-end encrypted chat room. No app, no subscription, self-hosted on your own free Cloudflare account.',
			'meta.twitter_title': 'NTAGIO NFC One-Tap Chat - BIANTIE LA',
			'meta.twitter_description': 'Tap an NFC tag, land in a private end-to-end encrypted chat room. No app, no subscription.',
			
			// Login and main UI
			'ui.enter_node': 'Enter a Room',
			'ui.username': 'Username',
			'ui.node_name': 'Room Name',
			'ui.node_password': 'Room Password',
			'ui.optional': '(optional)',
			'ui.enter': 'Enter room',
			'ui.random_pwd': 'Random',
			'ui.random_pwd_title': 'Generate a random password',
			'ui.connecting': 'Connecting...',
			'ui.node_exists': 'Room already exists',
			'ui.my_name': 'My Name',
			'ui.members': 'Members',
			'ui.message': 'Message',
			'ui.private_message_to': 'Private Message to',
			'ui.me': ' (me)',
			'ui.anonymous': 'Anonymous',
			'ui.start_private_chat': 'Select for private chat',
			
			// Settings panel
			'settings.title': 'Settings',
			'settings.profile': 'Your profile',
			'settings.display_name': 'Display name',
			'settings.display_name_desc': 'Shown to everyone in this room.',
			'settings.display_name_save': 'Save',
			'settings.display_name_saved': 'Saved',
			'settings.notification': 'Notification Settings',
			'settings.theme': 'Theme Settings',
			'settings.language': 'Language Settings',
			'settings.desktop_notifications': 'Desktop Notifications',
			'settings.sound_notifications': 'Sound Notifications',
			'settings.language_switch': 'Language',
			'settings.chinese': 'Chinese',
			'settings.english': 'English',
			
			// File upload and transfer
			'file.selected_files': 'Selected Files',
			'file.clear_all': 'Clear All',
			'file.cancel': 'Cancel',
			'file.send_files': 'Send Files',			'file.sending': 'Sending',
			'file.receiving': 'Receiving',
			'file.files': 'files',
			'file.total': 'Total',
			'file.files_selected': '{count} files selected, {size} total',
			'file.upload_files': 'Upload Files',
			'file.attach_file': 'Attach file',
			'file.no_password_required': 'No password required',
			'file.drag_drop': 'Drag and drop files here',
			'file.or': 'or',
			'file.browse_files': 'browse files',
			
			// Notifications and messages
			'notification.enabled': 'Notifications enabled',
			'notification.alert_here': 'You will receive alerts here.',
			'notification.not_supported': 'Notifications are not supported by your browser.',
			'notification.allow_browser': 'Please allow notifications in your browser settings.',
			'notification.image': '[image]',
			'notification.private': '(Private)',
			
			// Actions and menu
			'action.share': 'Share',
			'action.exit': 'Exit',
			'action.emoji': 'Emoji',
			'action.settings': 'Settings',
			'action.back': 'Back',
			'action.copied': 'Copied to clipboard!',
			'action.share_copied': 'Share link copied!',
			'action.copy_failed': 'Copy failed. Text:',
			'action.copy_url_failed': 'Copy failed. URL:',
			'action.nothing_to_copy': 'Nothing to copy',
			'action.copy_not_supported': 'Copy not supported in this environment',
			'action.action_failed': 'Action failed. Please try again.',
			'action.cannot_share': 'Cannot share:',
					// System messages
			'system.security_warning': '⚠️ This link uses an old format. Room data is not encrypted.',
			'system.room_denied': 'This node does not allow that room. Check the room name on your tag.',
			'system.room_ready': 'Room ready — open Settings → NFC Tap Link to copy your tag link.',
			'system.name_hint': 'You joined as a guest. Change your name in Settings → Display name.',
			'system.name_changed': 'You are now known as {name}.',
			'system.file_send_failed': 'Failed to send files:',
			'system.joined': 'joined the conversation',
			'system.left': 'left the conversation',
			'system.secured': 'Secure connection established',
			'system.private_message_failed': 'Cannot send private message to',
			'system.private_file_failed': 'Cannot send private file to',
			'system.user_not_connected': 'User might not be fully connected.',
					// Help page
			'help.title': 'User Guide',
			'help.back_to_login': 'Back to Login',
			'help.usage_guide': 'User Guide',
			'help.what_is_nodecrypt': '🔐 What is NTAGIO?',			'help.what_is_nodecrypt_desc': 'NTAGIO is a zero-knowledge end-to-end encrypted chat room that opens when you tap an NFC tag. Messages are encrypted on your device and the server only relays ciphertext, so it never sees plaintext.',
			'help.how_to_start': '🚀 Quick Start',
			'help.step_username': 'Enter Username',
			'help.step_username_desc': 'Choose a display name for the room — any name you like.',
			'help.step_node_name': 'Set a Room Name',
			'help.step_node_name_desc': 'A unique name for the room, like a room number.',
			'help.step_password': 'Set a Room Password',
			'help.step_password_desc': 'Distinguishes rooms and strengthens the encryption keys.',
			'help.step_join': 'Click "Enter room"',
			'help.step_join_desc': 'Encryption keys are generated automatically and your secure chat begins.',
			'help.security_features': '🔑 Security Features',			'help.e2e_encryption': '🛡️ End-to-End Encryption',
			'help.e2e_encryption_desc': 'Uses AES-256 + ECDH encryption algorithm, messages can only be decrypted by you and the recipient',
			'help.password_enhanced_encryption': '🔐 Password Enhanced Encryption',
			'help.password_enhanced_encryption_desc': 'The room password is part of the encryption key, adding another layer of security.',
			'help.no_history': '🚫 Zero History Records',
			'help.no_history_desc': 'Messages exist only in the current session. The one exception: if you are alone in a room, a text note can be left for the next person to join — encrypted, kept up to 7 days, deleted once read.',
			'help.anonymous_communication': '🎭 Complete Anonymity',
			'help.anonymous_communication_desc': 'No account registration required, no personal information collected',
			'help.decentralized': '🌐 Decentralized',
			'help.decentralized_desc': 'Self-hosted: the server only relays ciphertext and never decrypts your messages.',			'help.usage_tips': '💡 Usage Tips',
			'help.important_note': '⚠️ Important Note',
			'help.room_isolation_note': 'Same room name but different passwords are two completely independent rooms that cannot communicate with each other.',
			'help.tip_private_chat': 'Private Chat',
			'help.tip_private_chat_desc': 'Use complex room names and passwords, share only with specific people',
			'help.tip_group_chat': 'Group Chat',
			'help.tip_group_chat_desc': 'Use simple and memorable room names and passwords for easy multi-user joining',
			'help.tip_security_reminder': 'Security Reminder',
			'help.tip_security_reminder_desc': 'Both room name and password must be exactly the same to enter the same room',
			'help.tip_password_strategy': 'Password Strategy',
			'help.tip_password_strategy_desc': 'Use strong passwords with letters, numbers and symbols.',
			'nfc.title': 'NFC tap link',
			'nfc.copy': 'Copy',
			'nfc.owner_link': 'Owner link',
			'nfc.owner_link_desc': 'Keep this private. Open it on another phone to make that phone the owner.',
			'nfc.verify': 'After writing, read the tag back with NFC Tools and compare it with the link above.',
			'nfc.write_this': 'Write this link to an NFC tag',
			'nfc.connected': 'Connected to #{room}',
			'nfc.cannot_join': 'This build cannot join the room.',
			'nfc.join_failed': 'Could not enter. Check the link on the tag.',
			'nfc.open_room_first': 'Open a room first.',
			'nfc.link_invalid': 'This tag link is invalid: room name and password are limited to {n} characters.',
			'nfc.no_response': 'No response. Check your connection.',
			'nfc.joining': 'Recognized, entering #{room}…',
			'nfc.copied': 'Copied',
			'nfc.bytes_ok': 'bytes — fits both NTAG213 (144 B) and NTAG215 (504 B).',
			'nfc.bytes_long': 'bytes —',
			'nfc.too_long': 'Too long for both tags. Shorten the room name.',
			'settings.privacy': 'Privacy',
			'settings.idle_exit': 'Auto sign-out',
			'settings.idle_exit_desc': 'Leave all rooms after this long without activity.',
			'settings.room_controls': 'Room controls (owner)',
			'settings.room_lifetime': 'Room lifetime',
			'settings.room_lifetime_desc': 'After everyone leaves, the link stops working once this much time passes. You can always re-enter yourself.',
			'settings.block_share': 'Block members from sharing the link',
			'settings.block_share_desc': 'Hides the Share button. People who already have the link can still use it.',
			'settings.close_room': 'Close room',
			'settings.close_room_desc': 'Disconnect everyone at once. The link stays closed until you reopen it.',
			'settings.close_room_btn': 'Close',
			'settings.close_room_confirm': 'Close this room for everyone, including yourself?',
			'settings.minutes': '{n} minutes',
			'settings.days': '{n} days',
			'settings.never': 'Never',
			'settings.off': 'Off',
			'action.share_blocked': 'The owner has disabled link sharing.',
			'system.node_claimed': 'You are now the owner of this node. Only you can create rooms here, even if strangers know the address. Open Settings → NFC tap link to copy your tag link, and save the Owner link somewhere safe.',
			'system.node_busy': 'This node is busy. Try again in a few minutes.',
			'system.room_unknown': 'This tag is not set up on this node. Only the node owner can create rooms — use the link on your tag.',
			'system.room_closed': 'The owner has closed this room.',
			'system.room_expired': 'This room has expired. Ask the owner for a new link.',
			'system.alone_live': 'You are the only one here. Messages only reach people who are in the room at the same time.',
			'system.alone_mail': 'You are the only one here. Messages you send now will wait for the next person: encrypted, kept for up to 7 days, then deleted once read.',
			'system.alone_no_media': 'Photos and files can only be sent when someone else is in the room.',
			'system.mail_intro': 'Messages left for you while you were away (deleted from the server):',
			'system.mail_need_pwd': 'No one else is here. Leaving a message needs a room password of at least 8 characters.',
			'system.mail_wait': 'Still connecting. Try again shortly.',
			'system.mail_online': 'Someone just joined. Send it again.',
			'system.mail_failed': 'Could not leave the message.',
			'system.mail_full': 'The mailbox is full (20 messages). Wait until they are read.',
			'system.mail_size': 'This message is too long to leave for the other person.',
			'system.mail_long': 'Messages are limited to 1000 characters.',
			'system.mail_notify': 'You have messages from while you were away',
			'system.idle_exit': 'You were inactive for {n} minutes and were signed out.',
			'ui.message_later': 'No one here right now — leave a message',
			'ui.left_for_later': 'Message left',
			'ui.offline_tag': '(offline message)',
			'nfc.bytes_215': 'bytes —',
			'nfc.open_room_first2': 'Open a room first, then come back here.',
			'nfc.use_215': 'too long for NTAG213, use NTAG215',
			'system.room_bad': 'This room link is not valid.',
			'settings.my_avatar': 'My avatar',
			'settings.my_avatar_desc': 'Only your own avatar changes here. Other people get an illustration generated from their nickname.',
			'settings.avatar_photo': 'Sample photo',
			'settings.avatar_illustration': 'Illustration',
			'settings.avatar_female': 'Female',
			'settings.avatar_male': 'Male',
			'settings.avatar_shuffle': 'Shuffle',
			'settings.avatar_license_note': 'Sample photos are AI-generated and do not represent real users. Bundled locally; no external requests.',
			'dialog.ok': 'OK',
			'dialog.cancel': 'Cancel',
			'dialog.confirm': 'Please confirm',
			'dialog.notice': 'Notice',
			'settings.notify_unsupported': 'Notifications are not supported by this browser.',
			'settings.notify_denied': 'Allow notifications in your browser settings to use this option.',
			'action.copy_manually': 'Copy this link manually',
		}
	},
	zh: {
		code: 'zh',
		name: '中文',
		flag: '🇨🇳',
		translations: {
			// ---- v3.1: owner controls, offline messages, idle exit ----
			'system.room_unknown': '这个标签没有在本节点上设置。只有节点主人才能创建房间,请使用标签上的链接。',
			'system.node_claimed': '你现在是这个节点的主人。只有你能在这里创建房间,即使陌生人知道网址也不行。请打开 设置 → NFC 触碰链接 复制标签链接,并把"房主链接"保存到安全的地方。',
			'system.room_closed': '房主已关闭此房间。',
			'system.room_expired': '此房间已过期,请向房主索取新链接。',
			'system.node_busy': '节点当前繁忙,请几分钟后再试。',
			'system.room_bad': '这个房间链接无效。',
			'system.mail_online': '刚有人进来了,请再发一次。',
			'system.mail_full': '留言箱已满(20 条),等对方读完后再留。',
			'system.mail_size': '这条留言太长,无法留给对方。',
			'system.mail_failed': '留言失败。',
			'system.mail_wait': '仍在连接,请稍后再试。',
			'system.mail_need_pwd': '现在房间里没有别人。留言给之后上线的人需要至少 8 位的房间密码。',
			'system.mail_long': '留言最多 1000 个字符。',
			'system.mail_intro': '这是你不在时别人留给你的消息(服务器上已删除):',
			'system.mail_notify': '你有离线时收到的留言',
			'system.alone_mail': '目前只有你一个人。现在发的消息会留给下一个进来的人:已加密,最多保存 7 天,对方读完即删除。',
			'system.alone_live': '目前只有你一个人。消息只能发给同时在房间里的人。',
			'system.alone_no_media': '图片和文件只有在房间里有别人时才能发送。',
			'system.idle_exit': '你已闲置 {n} 分钟,已自动退出。',
			'ui.offline_tag': '(离线留言)',
			'ui.message_later': '暂时没人,给对方留言',
			'ui.left_for_later': '已留言',
			'action.share_blocked': '房主已关闭链接分享。',
			'nfc.link_invalid': '这个标签链接无效:房间名和密码最多 {n} 个字符。',
			'nfc.joining': '已识别,正在进入 #{room} …',
			'nfc.cannot_join': '当前版本无法进入房间。',
			'nfc.join_failed': '无法进入,请检查标签上的链接。',
			'nfc.connected': '已连接到 #{room}',
			'nfc.no_response': '没有响应,请检查网络。',
			'nfc.title': 'NFC 触碰链接',
			'nfc.write_this': '把这条链接写入 NFC 标签',
			'nfc.copy': '复制',
			'nfc.copied': '已复制',
			'nfc.open_room_first': '请先进入一个房间。',
			'nfc.open_room_first2': '请先进入一个房间,再回到这里。',
			'nfc.owner_link': '房主链接',
			'nfc.owner_link_desc': '请私下保管。在另一部手机上打开它,那部手机就获得房主权限。',
			'nfc.bytes_ok': '字节 — NTAG213(144 B)和 NTAG215(504 B)都放得下。',
			'nfc.bytes_215': '字节 —',
			'nfc.use_215': 'NTAG213 放不下,请用 NTAG215',
			'nfc.bytes_long': '字节 —',
			'nfc.too_long': '两种标签都放不下,请缩短房间名',
			'nfc.verify': '写入后,请用 NFC Tools 读回标签,并与上面的链接对比。',
			'settings.privacy': '隐私',
			'settings.idle_exit': '闲置自动退出',
			'settings.idle_exit_desc': '超过这段时间没有任何操作,就退出所有房间。',
			'settings.minutes': '{n} 分钟',
			'settings.off': '关闭',
			'settings.room_controls': '房间控制(房主)',
			'settings.block_share': '禁止成员分享链接',
			'settings.block_share_desc': '隐藏分享按钮。已经拿到链接的人仍然可以使用。',
			'settings.room_lifetime': '房间有效期',
			'settings.room_lifetime_desc': '所有人离开后,链接超过这段时间就失效。你自己始终可以重新进入。',
			'settings.days': '{n} 天',
			'settings.never': '永不',
			'settings.close_room': '关闭房间',
			'settings.close_room_desc': '立即断开所有人。在你重新开启之前,链接保持关闭。',
			'settings.close_room_btn': '关闭',
			'settings.close_room_confirm': '要为所有人(包括你自己)关闭这个房间吗?',

			// Meta tags for SEO
			'meta.description': 'NTAGIO（BIANTIE LA 出品）- 碰一下 NFC 标签就进入的私密端到端加密聊天室。不装 App、不用订阅，部署在你自己的免费 Cloudflare 账号上。',
			'meta.keywords': 'NFC 标签聊天, NFC 手环, 碰一碰聊天, 端到端加密, BIANTIE LA, NTAGIO, Cloudflare Workers, 自托管, 私密房间',
			'meta.og_title': 'NTAGIO 碰一碰加密聊天 - BIANTIE LA',
			'meta.og_description': '碰一下 NFC 标签，进入自己的私密加密聊天室。不装 App、不用订阅，跑在你自己的免费 Cloudflare 账号上。',
			'meta.twitter_title': 'NTAGIO 碰一碰加密聊天 - BIANTIE LA',
			'meta.twitter_description': '碰一下 NFC 标签，进入自己的私密加密聊天室。不装 App、不用订阅。',
			
			// Login and main UI
			'ui.enter_node': '进入新的房间',
			'ui.username': '用户名',
			'ui.node_name': '房间名称',
			'ui.node_password': '房间密码',
			'ui.optional': '（可选）',
			'ui.enter': '进入房间',
			'ui.random_pwd': '随机',
			'ui.random_pwd_title': '生成随机密码',
			'ui.connecting': '连接中...',
			'ui.node_exists': '此房间已存在',
			'ui.my_name': '我的名字',
			'ui.members': '在线成员',
			'ui.message': '消息',
			'ui.private_message_to': '私信给',
			'ui.me': '（我）',
			'ui.anonymous': '匿名用户',
			'ui.start_private_chat': '选择用户开始私信',
			
			// Settings panel
			'settings.title': '设置',
			'settings.profile': '我的资料',
			'settings.display_name': '昵称',
			'settings.display_name_desc': '房间内所有人都会看到这个名字。',
			'settings.display_name_save': '保存',
			'settings.display_name_saved': '已保存',
			'settings.notification': '通知设置',
			'settings.theme': '主题设置',
			'settings.language': '语言设置',
			'settings.desktop_notifications': '桌面通知',
			'settings.sound_notifications': '声音通知',
			'settings.language_switch': '语言',
			'settings.chinese': '中文',
			'settings.english': 'English',
			
			// File upload and transfer
			'file.selected_files': '已选择的文件',
			'file.clear_all': '清空所有',
			'file.cancel': '取消',
			'file.send_files': '发送文件',			'file.sending': '发送中',
			'file.receiving': '接收中',
			'file.files': '个文件',
			'file.total': '总计',
			'file.files_selected': '选中 {count} 个文件，总计 {size}',
			'file.upload_files': '上传文件',
			'file.attach_file': '附加文件',
			'file.no_password_required': '无需密码',
			'file.drag_drop': '拖拽文件到此处',
			'file.or': '或',
			'file.browse_files': '浏览文件',
			
			// Notifications and messages
			'notification.enabled': '通知已启用',
			'notification.alert_here': '您将在此处收到通知。',
			'notification.not_supported': '您的浏览器不支持通知功能。',
			'notification.allow_browser': '请在浏览器设置中允许通知。',
			'notification.image': '[图片]',
			'notification.private': '（私信）',
			
			// Actions and menu
			'action.share': '分享',
			'action.exit': '退出',
			'action.emoji': '表情',
			'action.settings': '设置',
			'action.back': '返回',
			'action.copied': '已复制到剪贴板！',
			'action.share_copied': '分享链接已复制！',
			'action.copy_failed': '复制失败，文本：',
			'action.copy_url_failed': '复制失败，链接：',
			'action.nothing_to_copy': '没有内容可复制',
			'action.copy_not_supported': '此环境不支持复制功能',
			'action.action_failed': '操作失败，请重试。',
			'action.cannot_share': '无法分享：',
					// System messages
			'system.security_warning': '⚠️ 此链接使用旧格式，房间数据未加密。',
			'system.room_denied': '此节点不允许该房间，请检查贴纸上的房间名。',
			'system.room_ready': '房间已就绪 — 打开「设置 → NFC 碰一碰链接」即可复制贴纸链接。',
			'system.name_hint': '你以访客身份加入，可在「设置 → 昵称」中修改名字。',
			'system.name_changed': '你的昵称已改为 {name}。',
			'system.file_send_failed': '文件发送失败：',
			'system.joined': '加入了对话',
			'system.left': '离开了对话',
			'system.secured': '已建立端到端安全连接',
			'system.private_message_failed': '无法发送私信给',
			'system.private_file_failed': '无法发送私密文件给',
			'system.user_not_connected': '用户可能未完全连接。',
			
			// Help page
			'help.title': '使用说明',
			'help.back_to_login': '返回登录',
			'help.usage_guide': '使用说明',
			'help.what_is_nodecrypt': '🔐 什么是 NTAGIO？',			'help.what_is_nodecrypt_desc': 'NTAGIO 是一个碰一下 NFC 标签就打开的零知识端到端加密聊天室。消息在你的设备上加密，服务器只中转密文，看不到任何明文内容。',
			'help.how_to_start': '🚀 快速开始',
			'help.step_username': '输入用户名',
			'help.step_username_desc': '选择一个在房间中显示的昵称，可以是任何您喜欢的名称',
			'help.step_node_name': '设置房间名',
			'help.step_node_name_desc': '房间的唯一标识符，相当于房间号',
			'help.step_password': '设置房间密码',
			'help.step_password_desc': '用于区分不同房间，同时参与加密过程，提升安全性',
			'help.step_join': '点击"加入房间"',
			'help.step_join_desc': '系统将自动生成加密密钥，开始安全聊天',
			'help.security_features': '🔑 安全特性',
			'help.e2e_encryption': '🛡️ 端到端加密',
			'help.e2e_encryption_desc': '使用 AES-256 + ECDH 加密算法，消息仅您和接收者可解密',
			'help.password_enhanced_encryption': '🔐 密码增强加密',
			'help.password_enhanced_encryption_desc': '房间密码直接参与加密密钥生成，提供额外的安全保护层',
			'help.no_history': '🚫 零历史记录',
			'help.no_history_desc': '所有消息仅存在于当前会话，离线用户无法获取历史消息',
			'help.anonymous_communication': '🎭 完全匿名',
			'help.anonymous_communication_desc': '无需注册账户，不收集任何个人信息',
			'help.decentralized': '🌐 去中心化',
			'help.decentralized_desc': '支持自托管部署，服务器不参与加密解密过程',			'help.usage_tips': '💡 使用技巧',
			'help.important_note': '⚠️ 重要提示',
			'help.room_isolation_note': '相同房间名但不同密码的是两个完全独立的房间，无法相互通信。',
			'help.tip_private_chat': '私人对话',
			'help.tip_private_chat_desc': '使用复杂的房间名和密码，只分享给特定人员',
			'help.tip_group_chat': '群聊',
			'help.tip_group_chat_desc': '使用简单易记的房间名和密码，方便多人加入',
			'help.tip_security_reminder': '安全提醒',
			'help.tip_security_reminder_desc': '房间名和密码都需要完全一致才能进入同一个房间',
			'help.tip_password_strategy': '密码策略',
			'help.tip_password_strategy_desc': '建议使用包含字母、数字和符号的强密码',
			'settings.my_avatar': '我的头像',
			'settings.my_avatar_desc': '这里只改变你自己的头像。对方头像由昵称生成插画，不受此设置影响。',
			'settings.avatar_photo': '示例照片',
			'settings.avatar_illustration': '插画',
			'settings.avatar_female': '女生',
			'settings.avatar_male': '男生',
			'settings.avatar_shuffle': '换一张',
			'settings.avatar_license_note': '示例照片由 AI 生成，不代表真实用户；图片随包内置，不联网加载。',
			'dialog.ok': '确定',
			'dialog.cancel': '取消',
			'dialog.confirm': '请确认',
			'dialog.notice': '提示',
			'settings.notify_unsupported': '当前浏览器不支持桌面通知。',
			'settings.notify_denied': '请在浏览器设置中允许通知后再开启此选项。',
			'action.copy_manually': '请手动复制这个链接',
		}
	},
	es: {
		code: 'es',
		name: 'Español',
		flag: '🇪🇸',
		translations: {
			'meta.description': 'NTAGIO de BIANTIE LA: un chat privado cifrado de extremo a extremo que se abre al tocar una etiqueta NFC. Sin aplicación, sin suscripción, alojado en tu propia cuenta gratuita de Cloudflare.',
			'meta.keywords': 'chat etiqueta NFC, pulsera NFC, tocar para chatear, cifrado de extremo a extremo, BIANTIE LA, NTAGIO, Cloudflare Workers, mensajería autoalojada, sala privada',
			'meta.og_title': 'NTAGIO NFC One-Tap Chat - BIANTIE LA',
			'meta.og_description': 'Toca una etiqueta NFC y entra en una sala de chat privada cifrada de extremo a extremo. Sin aplicación ni suscripción.',
			'meta.twitter_title': 'NTAGIO NFC One-Tap Chat - BIANTIE LA',
			'meta.twitter_description': 'Toca una etiqueta NFC y entra en una sala de chat privada cifrada de extremo a extremo.',

			'ui.enter_node': 'Entrar en una sala',
			'ui.username': 'Nombre de usuario',
			'ui.node_name': 'Nombre de la sala',
			'ui.node_password': 'Contraseña de la sala',
			'ui.optional': '(opcional)',
			'ui.enter': 'Entrar',
			'ui.random_pwd': 'Aleatoria',
			'ui.random_pwd_title': 'Generar una contraseña aleatoria',
			'ui.connecting': 'Conectando...',
			'ui.node_exists': 'La sala ya existe',
			'ui.my_name': 'Mi nombre',
			'ui.members': 'Miembros',
			'ui.message': 'Mensaje',
			'ui.private_message_to': 'Mensaje privado a',
			'ui.me': ' (yo)',
			'ui.anonymous': 'Anónimo',
			'ui.start_private_chat': 'Seleccionar para chat privado',

			'settings.title': 'Ajustes',
			'settings.profile': 'Tu perfil',
			'settings.display_name': 'Nombre visible',
			'settings.display_name_desc': 'Mostrado a todos en esta sala.',
			'settings.display_name_save': 'Guardar',
			'settings.display_name_saved': 'Guardado',
			'settings.notification': 'Notificaciones',
			'settings.theme': 'Tema',
			'settings.language': 'Idioma',
			'settings.desktop_notifications': 'Notificaciones de escritorio',
			'settings.sound_notifications': 'Notificaciones de sonido',
			'settings.language_switch': 'Idioma',
			'settings.chinese': 'Chino',
			'settings.english': 'Inglés',

			'file.selected_files': 'Archivos seleccionados',
			'file.clear_all': 'Borrar todo',
			'file.cancel': 'Cancelar',
			'file.send_files': 'Enviar archivos',
			'file.sending': 'Enviando',
			'file.receiving': 'Recibiendo',
			'file.files': 'archivos',
			'file.total': 'Total',
			'file.files_selected': '{count} archivos seleccionados, {size} en total',
			'file.upload_files': 'Subir archivos',
			'file.attach_file': 'Adjuntar archivo',
			'file.no_password_required': 'No se requiere contraseña',
			'file.drag_drop': 'Arrastra y suelta archivos aquí',
			'file.or': 'o',
			'file.browse_files': 'Explorar archivos',

			'notification.enabled': 'Notificaciones activadas',
			'notification.alert_here': 'Avisar aquí',
			'notification.not_supported': 'Este navegador no admite notificaciones',
			'notification.allow_browser': 'Permitir notificaciones del navegador',
			'notification.image': 'Imagen',
			'notification.private': '(Privado)',

			'action.share': 'Compartir',
			'action.exit': 'Salir',
			'action.emoji': 'Emoji',
			'action.settings': 'Ajustes',
			'action.back': 'Atrás',
			'action.copied': 'Copiado',
			'action.share_copied': 'Enlace copiado',
			'action.copy_failed': 'Error al copiar, texto:',
			'action.copy_url_failed': 'Error al copiar, URL:',
			'action.nothing_to_copy': 'Nada para copiar',
			'action.copy_not_supported': 'Tu navegador no admite copiar',
			'action.action_failed': 'La acción falló',
			'action.cannot_share': 'No se puede compartir',

			'system.security_warning': '⚠️ Este enlace usa un formato antiguo. Los datos de la sala no están cifrados.',
			'system.room_denied': 'Este nodo no permite esa sala. Comprueba el nombre en tu etiqueta.',
			'system.room_ready': 'Sala lista — abre Ajustes → Enlace NFC para copiar el enlace de tu etiqueta.',
			'system.name_hint': 'Entraste como invitado. Cambia tu nombre en Ajustes → Nombre visible.',
			'system.name_changed': 'Ahora te llamas {name}.',
			'system.file_send_failed': 'Error al enviar archivos:',
			'system.joined': 'se unió a la conversación',
			'system.left': 'salió de la conversación',
			'system.secured': 'Conexión segura establecida',
			'system.private_message_failed': 'No se puede enviar un mensaje privado a',
			'system.private_file_failed': 'No se puede enviar un archivo privado a',
			'system.user_not_connected': 'Es posible que el usuario no esté completamente conectado.',

			'help.title': 'Ayuda',
			'help.back_to_login': 'Volver al inicio de sesión',
			'help.usage_guide': 'Guía de uso',
			'help.what_is_nodecrypt': 'Qué es NodeCrypt',
			'help.what_is_nodecrypt_desc': 'Una sala de chat cifrada de extremo a extremo que funciona en el navegador.',
			'help.how_to_start': 'Cómo empezar',
			'help.step_username': 'Elige tu nombre',
			'help.step_username_desc': 'Un nombre visible para los demás en la sala — cualquier nombre te sirve.',
			'help.step_node_name': 'Define el nombre de la sala',
			'help.step_node_name_desc': 'Identificador único de la sala, como un número de sala.',
			'help.step_password': 'Define la contraseña de la sala',
			'help.step_password_desc': 'Participa en la generación de la clave de cifrado para reforzar la seguridad.',
			'help.step_join': 'Haz clic en "Entrar"',
			'help.step_join_desc': 'Se generarán las claves de cifrado y comenzará el chat seguro.',
			'help.security_features': 'Funciones de seguridad',
			'help.e2e_encryption': 'Cifrado de extremo a extremo',
			'help.e2e_encryption_desc': 'Los mensajes se cifran en tu dispositivo y solo pueden leerlos los miembros de la sala.',
			'help.password_enhanced_encryption': 'Contraseña y cifrado reforzado',
			'help.password_enhanced_encryption_desc': 'La contraseña participa directamente en la generación de la clave y añade una capa de seguridad.',
			'help.no_history': 'Sin historial en el servidor',
			'help.no_history_desc': 'El servidor no guarda tus mensajes; solo existen mientras la sala está abierta.',
			'help.anonymous_communication': 'Comunicación anónima',
			'help.anonymous_communication_desc': 'No hace falta crear una cuenta para chatear.',
			'help.decentralized': 'Autohospedaje',
			'help.decentralized_desc': 'Puedes alojarlo tú mismo; el servidor no participa en el cifrado ni en el descifrado.',
			'help.usage_tips': 'Consejos de uso',
			'help.important_note': 'Nota importante',
			'help.room_isolation_note': 'Las salas están aisladas entre sí; comparte el nombre y la contraseña solo con las personas previstas.',
			'help.tip_private_chat': 'Chat privado',
			'help.tip_private_chat_desc': 'Selecciona un miembro para enviarle un mensaje que solo él podrá leer.',
			'help.tip_group_chat': 'Chat grupal',
			'help.tip_group_chat_desc': 'Los mensajes normales son visibles para todos los miembros de la sala.',
			'help.tip_security_reminder': 'Recordatorio de seguridad',
			'help.tip_security_reminder_desc': 'No compartas tu enlace privado ni tu contraseña con desconocidos.',
			'help.tip_password_strategy': 'Contraseñas seguras',
			'help.tip_password_strategy_desc': 'Te recomendamos usar contraseñas fuertes con letras, números y símbolos.',
			'nfc.title': 'Enlace NFC',
			'nfc.copy': 'Copiar',
			'nfc.owner_link': 'Enlace de propietario',
			'nfc.owner_link_desc': 'Guárdalo en privado. Ábrelo en otro móvil para convertirlo en propietario.',
			'nfc.verify': 'Tras escribir, vuelve a leer la etiqueta con NFC Tools y compárala con el enlace de arriba.',
			'nfc.write_this': 'Escribe este enlace en una etiqueta NFC',
			'nfc.connected': 'Conectado a #{room}',
			'nfc.cannot_join': 'Esta versión no puede entrar en la sala.',
			'nfc.join_failed': 'No se pudo entrar. Revisa el enlace de la etiqueta.',
			'nfc.open_room_first': 'Abre primero una sala.',
			'nfc.link_invalid': 'El enlace de la etiqueta no es válido: el nombre y la contraseña tienen un máximo de {n} caracteres.',
			'nfc.no_response': 'Sin respuesta. Revisa tu conexión.',
			'nfc.joining': 'Reconocido, entrando a #{room}…',
			'nfc.copied': 'Copiado',
			'nfc.bytes_ok': 'bytes — cabe en NTAG213 (144 B) y NTAG215 (504 B).',
			'nfc.bytes_long': 'bytes —',
			'nfc.too_long': 'Demasiado largo para ambas etiquetas. Acorta el nombre de la sala.',
			'settings.privacy': 'Privacidad',
			'settings.idle_exit': 'Cierre automático',
			'settings.idle_exit_desc': 'Sale de todas las salas tras este tiempo sin actividad.',
			'settings.room_controls': 'Controles de la sala (propietario)',
			'settings.room_lifetime': 'Duración de la sala',
			'settings.room_lifetime_desc': 'Cuando todos salen, el enlace deja de funcionar tras este tiempo. Tú siempre puedes volver a entrar.',
			'settings.block_share': 'Impedir que los miembros compartan el enlace',
			'settings.block_share_desc': 'Oculta el botón Compartir. Quien ya tiene el enlace puede seguir usándolo.',
			'settings.close_room': 'Cerrar sala',
			'settings.close_room_desc': 'Desconecta a todos al instante. El enlace sigue cerrado hasta que lo reabras.',
			'settings.close_room_btn': 'Cerrar',
			'settings.close_room_confirm': '¿Cerrar esta sala para todos, incluido tú?',
			'settings.minutes': '{n} minutos',
			'settings.days': '{n} días',
			'settings.never': 'Nunca',
			'settings.off': 'Desactivado',
			'action.share_blocked': 'El propietario ha desactivado el uso compartido.',
			'system.node_claimed': 'Ahora eres el propietario de este nodo. Solo tú puedes crear salas aquí, aunque desconocidos conozcan la dirección. Abre Ajustes → Enlace NFC para copiar el enlace de tu etiqueta y guarda el enlace de propietario en un lugar seguro.',
			'system.node_busy': 'Este nodo está ocupado. Inténtalo de nuevo en unos minutos.',
			'system.room_unknown': 'Esta etiqueta no está configurada en este nodo. Solo el propietario puede crear salas: usa el enlace de tu etiqueta.',
			'system.room_closed': 'El propietario ha cerrado esta sala.',
			'system.room_expired': 'Esta sala ha caducado. Pide un enlace nuevo al propietario.',
			'system.alone_live': 'Eres el único aquí. Los mensajes solo llegan a quienes están en la sala al mismo tiempo.',
			'system.alone_mail': 'Eres el único aquí. Los mensajes que envíes ahora esperarán al siguiente: cifrados, guardados hasta 7 días y borrados al leerlos.',
			'system.alone_no_media': 'Las fotos y archivos solo se pueden enviar cuando hay alguien más en la sala.',
			'system.mail_intro': 'Mensajes dejados para ti mientras estabas fuera (eliminados del servidor):',
			'system.mail_need_pwd': 'No hay nadie más aquí. Dejar un mensaje requiere una contraseña de al menos 8 caracteres.',
			'system.mail_wait': 'Todavía conectando. Inténtalo en un momento.',
			'system.mail_online': 'Alguien acaba de entrar. Vuelve a enviarlo.',
			'system.mail_failed': 'No se pudo dejar el mensaje.',
			'system.mail_full': 'El buzón está lleno (20 mensajes). Espera a que los lean.',
			'system.mail_size': 'Este mensaje es demasiado largo para dejarlo al otro.',
			'system.mail_long': 'Los mensajes tienen un máximo de 1000 caracteres.',
			'system.mail_notify': 'Tienes mensajes recibidos mientras estabas fuera',
			'system.idle_exit': 'Estuviste inactivo {n} minutos y se cerró la sesión.',
			'ui.message_later': 'No hay nadie ahora — deja un mensaje',
			'ui.left_for_later': 'Mensaje dejado',
			'ui.offline_tag': '(mensaje sin conexión)',
			'nfc.bytes_215': 'bytes —',
			'nfc.open_room_first2': 'Abre una sala primero y vuelve aquí.',
			'nfc.use_215': 'demasiado largo para NTAG213, usa NTAG215',
			'system.room_bad': 'Este enlace de sala no es válido.',
			'settings.my_avatar': 'Mi avatar',
			'settings.my_avatar_desc': 'Aquí solo cambia tu propio avatar. Los demás reciben una ilustración generada a partir de su apodo.',
			'settings.avatar_photo': 'Foto de ejemplo',
			'settings.avatar_illustration': 'Ilustración',
			'settings.avatar_female': 'Mujer',
			'settings.avatar_male': 'Hombre',
			'settings.avatar_shuffle': 'Cambiar',
			'settings.avatar_license_note': 'Las fotos de ejemplo están generadas por IA y no representan a personas reales. Incluidas localmente; sin solicitudes externas.',
			'dialog.ok': 'Aceptar',
			'dialog.cancel': 'Cancelar',
			'dialog.confirm': 'Confirma',
			'dialog.notice': 'Aviso',
			'settings.notify_unsupported': 'Este navegador no admite notificaciones.',
			'settings.notify_denied': 'Permite las notificaciones en la configuración del navegador para usar esta opción.',
			'action.copy_manually': 'Copia este enlace manualmente',
		}
	},
	fr: {
		code: 'fr',
		name: 'Français',
		flag: '🇫🇷',
		translations: {
			'meta.description': "NTAGIO de BIANTIE LA : un chat privé chiffré de bout en bout qui s'ouvre en touchant une étiquette NFC. Sans application, sans abonnement, hébergé sur votre propre compte Cloudflare gratuit.",
			'meta.keywords': "chat étiquette NFC, bracelet NFC, toucher pour discuter, chiffrement de bout en bout, BIANTIE LA, NTAGIO, Cloudflare Workers, messagerie auto-hébergée, salon privé",
			'meta.og_title': 'NTAGIO NFC One-Tap Chat - BIANTIE LA',
			'meta.og_description': "Touchez une étiquette NFC et rejoignez un salon de discussion chiffré de bout en bout. Sans application ni abonnement.",
			'meta.twitter_title': 'NTAGIO NFC One-Tap Chat - BIANTIE LA',
			'meta.twitter_description': 'Touchez une étiquette NFC et rejoignez un salon de discussion chiffré de bout en bout.',

			'ui.enter_node': 'Rejoindre un salon',
			'ui.username': "Nom d'utilisateur",
			'ui.node_name': 'Nom du salon',
			'ui.node_password': 'Mot de passe du salon',
			'ui.optional': '(facultatif)',
			'ui.enter': 'Entrer',
			'ui.random_pwd': 'Aléatoire',
			'ui.random_pwd_title': 'Générer un mot de passe aléatoire',
			'ui.connecting': 'Connexion...',
			'ui.node_exists': 'Ce salon existe déjà',
			'ui.my_name': 'Mon nom',
			'ui.members': 'Membres',
			'ui.message': 'Message',
			'ui.private_message_to': 'Message privé à',
			'ui.me': ' (moi)',
			'ui.anonymous': 'Anonyme',
			'ui.start_private_chat': 'Sélectionner pour un chat privé',

			'settings.title': 'Paramètres',
			'settings.profile': 'Votre profil',
			'settings.display_name': 'Nom affiché',
			'settings.display_name_desc': 'Affiché à toutes les personnes du salon.',
			'settings.display_name_save': 'Enregistrer',
			'settings.display_name_saved': 'Enregistré',
			'settings.notification': 'Notifications',
			'settings.theme': 'Thème',
			'settings.language': 'Langue',
			'settings.desktop_notifications': 'Notifications de bureau',
			'settings.sound_notifications': 'Notifications sonores',
			'settings.language_switch': 'Langue',
			'settings.chinese': 'Chinois',
			'settings.english': 'Anglais',

			'file.selected_files': 'Fichiers sélectionnés',
			'file.clear_all': 'Tout effacer',
			'file.cancel': 'Annuler',
			'file.send_files': 'Envoyer les fichiers',
			'file.sending': 'Envoi',
			'file.receiving': 'Réception',
			'file.files': 'fichiers',
			'file.total': 'Total',
			'file.files_selected': '{count} fichiers sélectionnés, {size} au total',
			'file.upload_files': 'Téléverser des fichiers',
			'file.attach_file': 'Joindre un fichier',
			'file.no_password_required': 'Aucun mot de passe requis',
			'file.drag_drop': 'Glissez-déposez vos fichiers ici',
			'file.or': 'ou',
			'file.browse_files': 'Parcourir les fichiers',

			'notification.enabled': 'Notifications activées',
			'notification.alert_here': 'Alerter ici',
			'notification.not_supported': "Ce navigateur ne prend pas en charge les notifications",
			'notification.allow_browser': 'Autoriser les notifications du navigateur',
			'notification.image': 'Image',
			'notification.private': '(Privé)',

			'action.share': 'Partager',
			'action.exit': 'Quitter',
			'action.emoji': 'Emoji',
			'action.settings': 'Paramètres',
			'action.back': 'Retour',
			'action.copied': 'Copié',
			'action.share_copied': 'Lien copié',
			'action.copy_failed': 'Échec de la copie, texte :',
			'action.copy_url_failed': 'Échec de la copie, URL :',
			'action.nothing_to_copy': 'Rien à copier',
			'action.copy_not_supported': "Votre navigateur ne prend pas en charge la copie",
			'action.action_failed': "L'action a échoué",
			'action.cannot_share': 'Impossible de partager',

			'system.security_warning': '⚠️ Ce lien utilise un ancien format. Les données du salon ne sont pas chiffrées.',
			'system.room_denied': "Ce nœud n'autorise pas ce salon. Vérifiez le nom sur votre étiquette.",
			'system.room_ready': 'Salon prêt — ouvrez Paramètres → Lien NFC pour copier le lien de votre étiquette.',
			'system.name_hint': "Vous avez rejoint en tant qu'invité. Modifiez votre nom dans Paramètres → Nom affiché.",
			'system.name_changed': 'Votre nouveau nom est {name}.',
			'system.file_send_failed': "Échec de l'envoi des fichiers :",
			'system.joined': 'a rejoint la conversation',
			'system.left': 'a quitté la conversation',
			'system.secured': 'Connexion sécurisée établie',
			'system.private_message_failed': "Impossible d'envoyer un message privé à",
			'system.private_file_failed': "Impossible d'envoyer un fichier privé à",
			'system.user_not_connected': "L'utilisateur n'est peut-être pas entièrement connecté.",

			'help.title': 'Aide',
			'help.back_to_login': 'Retour à la connexion',
			'help.usage_guide': "Guide d'utilisation",
			'help.what_is_nodecrypt': "Qu'est-ce que NodeCrypt",
			'help.what_is_nodecrypt_desc': 'Un salon de discussion chiffré de bout en bout qui fonctionne dans le navigateur.',
			'help.how_to_start': 'Comment commencer',
			'help.step_username': 'Choisissez votre nom',
			'help.step_username_desc': 'Un nom visible par les autres membres — libre à vous.',
			'help.step_node_name': 'Définir le nom du salon',
			'help.step_node_name_desc': 'Identifiant unique du salon, comme un numéro de salle.',
			'help.step_password': 'Définir le mot de passe',
			'help.step_password_desc': 'Participe à la génération de la clé de chiffrement pour renforcer la sécurité.',
			'help.step_join': 'Cliquez sur "Entrer"',
			'help.step_join_desc': 'Les clés de chiffrement sont générées et la discussion sécurisée commence.',
			'help.security_features': 'Fonctions de sécurité',
			'help.e2e_encryption': 'Chiffrement de bout en bout',
			'help.e2e_encryption_desc': "Les messages sont chiffrés sur votre appareil et seuls les membres du salon peuvent les lire.",
			'help.password_enhanced_encryption': 'Mot de passe et sécurité renforcée',
			'help.password_enhanced_encryption_desc': 'Le mot de passe participe directement à la génération de la clé et ajoute une couche de sécurité.',
			'help.no_history': 'Aucun historique sur le serveur',
			'help.no_history_desc': "Le serveur ne conserve pas vos messages ; ils n'existent que pendant que le salon est ouvert.",
			'help.anonymous_communication': 'Communication anonyme',
			'help.anonymous_communication_desc': 'Aucun compte n’est nécessaire pour discuter.',
			'help.decentralized': 'Auto-hébergement',
			'help.decentralized_desc': "Vous pouvez héberger le service vous-même ; le serveur ne participe pas au chiffrement ni au déchiffrement.",
			'help.usage_tips': 'Conseils d’utilisation',
			'help.important_note': 'Note importante',
			'help.room_isolation_note': 'Les salons sont isolés ; ne partagez le nom et le mot de passe qu’avec les personnes concernées.',
			'help.tip_private_chat': 'Chat privé',
			'help.tip_private_chat_desc': 'Sélectionnez un membre pour lui envoyer un message que lui seul pourra lire.',
			'help.tip_group_chat': 'Chat de groupe',
			'help.tip_group_chat_desc': 'Les messages normaux sont visibles par tous les membres du salon.',
			'help.tip_security_reminder': 'Rappel de sécurité',
			'help.tip_security_reminder_desc': 'Ne partagez pas votre lien privé ni votre mot de passe avec des inconnus.',
			'help.tip_password_strategy': 'Mots de passe solides',
			'help.tip_password_strategy_desc': 'Utilisez de préférence des mots de passe solides avec lettres, chiffres et symboles.',
			'nfc.title': 'Lien NFC',
			'nfc.copy': 'Copier',
			'nfc.owner_link': 'Lien du propriétaire',
			'nfc.owner_link_desc': 'Gardez ceci privé. Ouvrez-le sur un autre téléphone pour en faire le propriétaire.',
			'nfc.verify': 'Après écriture, relisez le tag avec NFC Tools et comparez avec le lien ci-dessus.',
			'nfc.write_this': 'Écrivez ce lien sur un tag NFC',
			'nfc.connected': 'Connecté à #{room}',
			'nfc.cannot_join': 'Cette version ne peut pas rejoindre la salle.',
			'nfc.join_failed': 'Impossible d\'entrer. Vérifiez le lien sur le tag.',
			'nfc.open_room_first': 'Ouvrez d\'abord une salle.',
			'nfc.link_invalid': 'Ce lien de tag est invalide : le nom et le mot de passe sont limités à {n} caractères.',
			'nfc.no_response': 'Aucune réponse. Vérifiez votre connexion.',
			'nfc.joining': 'Reconnu, entrée dans #{room}…',
			'nfc.copied': 'Copié',
			'nfc.bytes_ok': 'octets — convient au NTAG213 (144 o) et au NTAG215 (504 o).',
			'nfc.bytes_long': 'octets —',
			'nfc.too_long': 'Trop long pour les deux tags. Raccourcissez le nom de la salle.',
			'settings.privacy': 'Confidentialité',
			'settings.idle_exit': 'Déconnexion automatique',
			'settings.idle_exit_desc': 'Quitte toutes les salles après cette durée sans activité.',
			'settings.room_controls': 'Contrôles de la salle (propriétaire)',
			'settings.room_lifetime': 'Durée de vie de la salle',
			'settings.room_lifetime_desc': 'Après le départ de tous, le lien cesse de fonctionner après cette durée. Vous pouvez toujours revenir.',
			'settings.block_share': 'Bloquer le partage du lien par les membres',
			'settings.block_share_desc': 'Masque le bouton Partager. Les personnes ayant déjà le lien peuvent encore l\'utiliser.',
			'settings.close_room': 'Fermer la salle',
			'settings.close_room_desc': 'Déconnecte tout le monde immédiatement. Le lien reste fermé jusqu\'à réouverture.',
			'settings.close_room_btn': 'Fermer',
			'settings.close_room_confirm': 'Fermer cette salle pour tout le monde, y compris vous-même ?',
			'settings.minutes': '{n} minutes',
			'settings.days': '{n} jours',
			'settings.never': 'Jamais',
			'settings.off': 'Désactivé',
			'action.share_blocked': 'Le propriétaire a désactivé le partage du lien.',
			'system.node_claimed': 'Vous êtes désormais le propriétaire de ce nœud. Seul vous pouvez créer des salles ici, même si des inconnus connaissent l\'adresse. Ouvrez Paramètres → Lien NFC pour copier le lien de votre tag et enregistrez le lien du propriétaire en lieu sûr.',
			'system.node_busy': 'Ce nœud est occupé. Réessayez dans quelques minutes.',
			'system.room_unknown': 'Ce tag n\'est pas configuré sur ce nœud. Seul le propriétaire peut créer des salles — utilisez le lien de votre tag.',
			'system.room_closed': 'Le propriétaire a fermé cette salle.',
			'system.room_expired': 'Cette salle a expiré. Demandez un nouveau lien au propriétaire.',
			'system.alone_live': 'Vous êtes seul ici. Les messages n\'atteignent que les personnes présentes en même temps.',
			'system.alone_mail': 'Vous êtes seul ici. Vos messages attendront la prochaine personne : chiffrés, conservés 7 jours maximum, puis supprimés après lecture.',
			'system.alone_no_media': 'Les photos et fichiers ne peuvent être envoyés que lorsqu\'une autre personne est présente.',
			'system.mail_intro': 'Messages laissés pour vous pendant votre absence (supprimés du serveur) :',
			'system.mail_need_pwd': 'Personne d\'autre n\'est présent. Laisser un message nécessite un mot de passe d\'au moins 8 caractères.',
			'system.mail_wait': 'Connexion en cours. Réessayez dans un instant.',
			'system.mail_online': 'Quelqu\'un vient d\'arriver. Envoyez à nouveau.',
			'system.mail_failed': 'Impossible de laisser le message.',
			'system.mail_full': 'La boîte est pleine (20 messages). Attendez qu\'ils soient lus.',
			'system.mail_size': 'Ce message est trop long pour être laissé.',
			'system.mail_long': 'Les messages sont limités à 1000 caractères.',
			'system.mail_notify': 'Vous avez des messages reçus pendant votre absence',
			'system.idle_exit': 'Vous êtes resté inactif {n} minutes et avez été déconnecté.',
			'ui.message_later': 'Personne pour le moment — laissez un message',
			'ui.left_for_later': 'Message laissé',
			'ui.offline_tag': '(message hors ligne)',
			'nfc.bytes_215': 'octets —',
			'nfc.open_room_first2': 'Ouvrez d’abord un salon, puis revenez ici.',
			'nfc.use_215': 'trop long pour NTAG213, utilisez NTAG215',
			'system.room_bad': 'Ce lien de salon n’est pas valide.',
			'settings.my_avatar': 'Mon avatar',
			"settings.my_avatar_desc": "Ici, seul votre propre avatar change. Les autres obtiennent une illustration générée à partir de leur pseudo.",
			'settings.avatar_photo': 'Photo exemple',
			'settings.avatar_illustration': 'Illustration',
			'settings.avatar_female': 'Femme',
			'settings.avatar_male': 'Homme',
			'settings.avatar_shuffle': 'Changer',
			"settings.avatar_license_note": "Les photos exemples sont générées par IA et ne représentent pas de vraies personnes. Incluses localement ; aucune requête externe.",
			'dialog.ok': 'OK',
			'dialog.cancel': 'Annuler',
			'dialog.confirm': 'Confirmer',
			'dialog.notice': 'Information',
			"settings.notify_unsupported": "Les notifications ne sont pas prises en charge par ce navigateur.",
			"settings.notify_denied": "Autorisez les notifications dans les paramètres du navigateur pour utiliser cette option.",
			'action.copy_manually': 'Copiez ce lien manuellement',
		}
	},
	de: {
		code: 'de',
		name: 'Deutsch',
		flag: '🇩🇪',
		translations: {
			'meta.description': 'NTAGIO von BIANTIE LA – ein privater Ende-zu-Ende-verschlüsselter Chat, der sich durch Tippen auf ein NFC-Tag öffnet. Keine App, kein Abo, gehostet auf deinem eigenen kostenlosen Cloudflare-Konto.',
			'meta.keywords': 'NFC-Tag Chat, NFC-Armband, Tippen zum Chatten, Ende-zu-Ende-Verschlüsselung, BIANTIE LA, NTAGIO, Cloudflare Workers, selbst gehosteter Messenger, privater Raum',
			'meta.og_title': 'NTAGIO NFC One-Tap Chat - BIANTIE LA',
			'meta.og_description': 'Tippe auf ein NFC-Tag und lande in einem privaten Ende-zu-Ende-verschlüsselten Chatraum. Keine App, kein Abo.',
			'meta.twitter_title': 'NTAGIO NFC One-Tap Chat - BIANTIE LA',
			'meta.twitter_description': 'Tippe auf ein NFC-Tag und lande in einem privaten Ende-zu-Ende-verschlüsselten Chatraum.',

			'ui.enter_node': 'Raum betreten',
			'ui.username': 'Benutzername',
			'ui.node_name': 'Raumname',
			'ui.node_password': 'Raumpasswort',
			'ui.optional': '(optional)',
			'ui.enter': 'Betreten',
			'ui.random_pwd': 'Zufällig',
			'ui.random_pwd_title': 'Zufälliges Passwort erzeugen',
			'ui.connecting': 'Verbindung wird hergestellt...',
			'ui.node_exists': 'Raum existiert bereits',
			'ui.my_name': 'Mein Name',
			'ui.members': 'Mitglieder',
			'ui.message': 'Nachricht',
			'ui.private_message_to': 'Private Nachricht an',
			'ui.me': ' (ich)',
			'ui.anonymous': 'Anonym',
			'ui.start_private_chat': 'Für privaten Chat auswählen',

			'settings.title': 'Einstellungen',
			'settings.profile': 'Dein Profil',
			'settings.display_name': 'Anzeigename',
			'settings.display_name_desc': 'Wird allen im Raum angezeigt.',
			'settings.display_name_save': 'Speichern',
			'settings.display_name_saved': 'Gespeichert',
			'settings.notification': 'Benachrichtigungen',
			'settings.theme': 'Design',
			'settings.language': 'Sprache',
			'settings.desktop_notifications': 'Desktop-Benachrichtigungen',
			'settings.sound_notifications': 'Tonbenachrichtigungen',
			'settings.language_switch': 'Sprache',
			'settings.chinese': 'Chinesisch',
			'settings.english': 'Englisch',

			'file.selected_files': 'Ausgewählte Dateien',
			'file.clear_all': 'Alle löschen',
			'file.cancel': 'Abbrechen',
			'file.send_files': 'Dateien senden',
			'file.sending': 'Senden',
			'file.receiving': 'Empfangen',
			'file.files': 'Dateien',
			'file.total': 'Gesamt',
			'file.files_selected': '{count} Dateien ausgewählt, {size} insgesamt',
			'file.upload_files': 'Dateien hochladen',
			'file.attach_file': 'Datei anhängen',
			'file.no_password_required': 'Kein Passwort erforderlich',
			'file.drag_drop': 'Dateien hierher ziehen',
			'file.or': 'oder',
			'file.browse_files': 'Dateien durchsuchen',

			'notification.enabled': 'Benachrichtigungen aktiviert',
			'notification.alert_here': 'Hier benachrichtigen',
			'notification.not_supported': 'Dieser Browser unterstützt keine Benachrichtigungen',
			'notification.allow_browser': 'Browser-Benachrichtigungen erlauben',
			'notification.image': 'Bild',
			'notification.private': '(Privat)',

			'action.share': 'Teilen',
			'action.exit': 'Beenden',
			'action.emoji': 'Emoji',
			'action.settings': 'Einstellungen',
			'action.back': 'Zurück',
			'action.copied': 'Kopiert',
			'action.share_copied': 'Link kopiert',
			'action.copy_failed': 'Kopieren fehlgeschlagen, Text:',
			'action.copy_url_failed': 'Kopieren fehlgeschlagen, URL:',
			'action.nothing_to_copy': 'Nichts zum Kopieren',
			'action.copy_not_supported': 'Kopieren wird von diesem Browser nicht unterstützt',
			'action.action_failed': 'Aktion fehlgeschlagen',
			'action.cannot_share': 'Teilen nicht möglich',

			'system.security_warning': '⚠️ Dieser Link verwendet ein altes Format. Die Raumdaten sind nicht verschlüsselt.',
			'system.room_denied': 'Dieser Knoten erlaubt diesen Raum nicht. Prüfe den Namen auf deinem Tag.',
			'system.room_ready': 'Raum bereit – öffne Einstellungen → NFC-Link, um den Link für dein Tag zu kopieren.',
			'system.name_hint': 'Du bist als Gast beigetreten. Ändere deinen Namen unter Einstellungen → Anzeigename.',
			'system.name_changed': 'Dein neuer Name ist {name}.',
			'system.file_send_failed': 'Dateien konnten nicht gesendet werden:',
			'system.joined': 'ist dem Gespräch beigetreten',
			'system.left': 'hat das Gespräch verlassen',
			'system.secured': 'Sichere Verbindung hergestellt',
			'system.private_message_failed': 'Private Nachricht kann nicht gesendet werden an',
			'system.private_file_failed': 'Private Datei kann nicht gesendet werden an',
			'system.user_not_connected': 'Der Benutzer ist möglicherweise nicht vollständig verbunden.',

			'help.title': 'Hilfe',
			'help.back_to_login': 'Zurück zur Anmeldung',
			'help.usage_guide': 'Benutzerhandbuch',
			'help.what_is_nodecrypt': 'Was ist NodeCrypt',
			'help.what_is_nodecrypt_desc': 'Ein Ende-zu-Ende-verschlüsselter Chatraum, der im Browser läuft.',
			'help.how_to_start': 'So beginnst du',
			'help.step_username': 'Wähle deinen Namen',
			'help.step_username_desc': 'Ein Name, den andere im Raum sehen – du kannst einen beliebigen wählen.',
			'help.step_node_name': 'Raumnamen festlegen',
			'help.step_node_name_desc': 'Eindeutiger Bezeichner des Raums, ähnlich einer Raumnummer.',
			'help.step_password': 'Raumpasswort festlegen',
			'help.step_password_desc': 'Geht in die Schlüsselerzeugung ein und erhöht die Sicherheit.',
			'help.step_join': 'Klicke auf „Betreten“',
			'help.step_join_desc': 'Die Verschlüsselungsschlüssel werden erzeugt und der sichere Chat beginnt.',
			'help.security_features': 'Sicherheitsfunktionen',
			'help.e2e_encryption': 'Ende-zu-Ende-Verschlüsselung',
			'help.e2e_encryption_desc': 'Nachrichten werden auf deinem Gerät verschlüsselt und können nur von Raummitgliedern gelesen werden.',
			'help.password_enhanced_encryption': 'Passwort und zusätzliche Sicherheit',
			'help.password_enhanced_encryption_desc': 'Das Passwort fließt direkt in die Schlüsselerzeugung ein und fügt eine Sicherheitsebene hinzu.',
			'help.no_history': 'Kein Verlauf auf dem Server',
			'help.no_history_desc': 'Der Server speichert deine Nachrichten nicht; sie existieren nur, solange der Raum offen ist.',
			'help.anonymous_communication': 'Anonyme Kommunikation',
			'help.anonymous_communication_desc': 'Zum Chatten ist kein Konto erforderlich.',
			'help.decentralized': 'Selbst hosten',
			'help.decentralized_desc': 'Du kannst den Dienst selbst hosten; der Server nimmt nicht an der Ver- oder Entschlüsselung teil.',
			'help.usage_tips': 'Tipps zur Nutzung',
			'help.important_note': 'Wichtiger Hinweis',
			'help.room_isolation_note': 'Räume sind voneinander getrennt; teile Namen und Passwort nur mit den vorgesehenen Personen.',
			'help.tip_private_chat': 'Privater Chat',
			'help.tip_private_chat_desc': 'Wähle ein Mitglied aus, um ihm eine nur für ihn lesbare Nachricht zu senden.',
			'help.tip_group_chat': 'Gruppenchat',
			'help.tip_group_chat_desc': 'Normale Nachrichten sehen alle Mitglieder des Raums.',
			'help.tip_security_reminder': 'Sicherheitshinweis',
			'help.tip_security_reminder_desc': 'Teile deinen privaten Link und dein Passwort nicht mit Fremden.',
			'help.tip_password_strategy': 'Sichere Passwörter',
			'help.tip_password_strategy_desc': 'Verwende nach Möglichkeit starke Passwörter mit Buchstaben, Zahlen und Sonderzeichen.',
			'nfc.title': 'NFC-Link',
			'nfc.copy': 'Kopieren',
			'nfc.owner_link': 'Besitzer-Link',
			'nfc.owner_link_desc': 'Privat halten. Auf einem anderen Telefon öffnen, um es zum Besitzer zu machen.',
			'nfc.verify': 'Nach dem Schreiben die Karte mit NFC Tools erneut lesen und mit dem obigen Link vergleichen.',
			'nfc.write_this': 'Diesen Link auf einen NFC-Tag schreiben',
			'nfc.connected': 'Verbunden mit #{room}',
			'nfc.cannot_join': 'Mit dieser Version kann der Raum nicht betreten werden.',
			'nfc.join_failed': 'Beitritt fehlgeschlagen. Prüfen Sie den Link auf dem Tag.',
			'nfc.open_room_first': 'Zuerst einen Raum öffnen.',
			'nfc.link_invalid': 'Dieser Tag-Link ist ungültig: Raumname und Passwort sind auf {n} Zeichen begrenzt.',
			'nfc.no_response': 'Keine Antwort. Verbindung prüfen.',
			'nfc.joining': 'Erkannt, betrete #{room}…',
			'nfc.copied': 'Kopiert',
			'nfc.bytes_ok': 'Bytes — passen in NTAG213 (144 B) und NTAG215 (504 B).',
			'nfc.bytes_long': 'Bytes —',
			'nfc.too_long': 'Zu lang für beide Tags. Raumnamen kürzen.',
			'settings.privacy': 'Datenschutz',
			'settings.idle_exit': 'Automatische Abmeldung',
			'settings.idle_exit_desc': 'Nach dieser Zeit ohne Aktivität alle Räume verlassen.',
			'settings.room_controls': 'Raumsteuerung (Besitzer)',
			'settings.room_lifetime': 'Raumlebensdauer',
			'settings.room_lifetime_desc': 'Nachdem alle den Raum verlassen haben, läuft der Link nach dieser Zeit ab. Sie können jederzeit zurückkehren.',
			'settings.block_share': 'Mitgliedern das Teilen des Links verbieten',
			'settings.block_share_desc': 'Blendet die Teilen-Schaltfläche aus. Wer den Link bereits hat, kann ihn weiter nutzen.',
			'settings.close_room': 'Raum schließen',
			'settings.close_room_desc': 'Trennt alle sofort. Der Link bleibt geschlossen, bis Sie ihn wieder öffnen.',
			'settings.close_room_btn': 'Schließen',
			'settings.close_room_confirm': 'Diesen Raum für alle schließen, auch für Sie selbst?',
			'settings.minutes': '{n} Minuten',
			'settings.days': '{n} Tage',
			'settings.never': 'Nie',
			'settings.off': 'Aus',
			'action.share_blocked': 'Der Besitzer hat das Teilen des Links deaktiviert.',
			'system.node_claimed': 'Sie sind jetzt der Besitzer dieses Knotens. Nur Sie können hier Räume erstellen, selbst wenn Fremde die Adresse kennen. Öffnen Sie Einstellungen → NFC-Link, um den Tag-Link zu kopieren, und speichern Sie den Besitzer-Link sicher.',
			'system.node_busy': 'Dieser Knoten ist gerade belegt. Versuchen Sie es in quelques Minuten erneut.',
			'system.room_unknown': 'Dieser Tag ist auf diesem Knoten nicht eingerichtet. Nur der Besitzer kann Räume erstellen – nutzen Sie den Link auf Ihrem Tag.',
			'system.room_closed': 'Der Besitzer hat diesen Raum geschlossen.',
			'system.room_expired': 'Dieser Raum ist abgelaufen. Bitten Sie den Besitzer um einen neuen Link.',
			'system.alone_live': 'Sie sind hier allein. Nachrichten erreichen nur gleichzeitig anwesende Personen.',
			'system.alone_mail': 'Sie sind hier allein. Ihre Nachrichten warten auf die nächste Person: verschlüsselt, bis zu 7 Tage gespeichert und nach dem Lesen gelöscht.',
			'system.alone_no_media': 'Fotos und Dateien können nur gesendet werden, wenn jemand anderes im Raum ist.',
			'system.mail_intro': 'Nachrichten, die während Ihrer Abwesenheit für Sie hinterlassen wurden (vom Server gelöscht):',
			'system.mail_need_pwd': 'Niemand anderes ist hier. Für eine Nachricht ist ein Passwort mit mindestens 8 Zeichen nötig.',
			'system.mail_wait': 'Noch keine Verbindung. Bitte kurz erneut versuchen.',
			'system.mail_online': 'Gerade jemand beigetreten. Erneut senden.',
			'system.mail_failed': 'Nachricht konnte nicht hinterlassen werden.',
			'system.mail_full': 'Das Postfach ist voll (20 Nachrichten). Warten Sie, bis sie gelesen wurden.',
			'system.mail_size': 'Diese Nachricht ist zu lang, um sie zu hinterlassen.',
			'system.mail_long': 'Nachrichten sind auf 1000 Zeichen begrenzt.',
			'system.mail_notify': 'Sie haben Nachrichten erhalten, während Sie abwesend waren',
			'system.idle_exit': 'Sie waren {n} Minuten inaktiv und wurden abgemeldet.',
			'ui.message_later': 'Gerade niemand hier – Nachricht hinterlassen',
			'ui.left_for_later': 'Nachricht hinterlassen',
			'ui.offline_tag': '(Offline-Nachricht)',
			'nfc.bytes_215': 'Bytes —',
			'nfc.open_room_first2': 'Öffne zuerst einen Raum und komm dann zurück.',
			'nfc.use_215': 'zu lang für NTAG213, NTAG215 verwenden',
			'system.room_bad': 'Dieser Raumlink ist ungültig.',
			'settings.my_avatar': 'Mein Avatar',
			'settings.my_avatar_desc': 'Hier ändert sich nur dein eigener Avatar. Andere erhalten eine Illustration, die aus ihrem Spitznamen erzeugt wird.',
			'settings.avatar_photo': 'Beispielfoto',
			'settings.avatar_illustration': 'Illustration',
			'settings.avatar_female': 'Weiblich',
			'settings.avatar_male': 'Männlich',
			'settings.avatar_shuffle': 'Wechseln',
			'settings.avatar_license_note': 'Beispielfotos sind KI-generiert und stellen keine echten Personen dar. Lokal gebündelt; keine externen Anfragen.',
			'dialog.ok': 'OK',
			'dialog.cancel': 'Abbrechen',
			'dialog.confirm': 'Bitte bestätigen',
			'dialog.notice': 'Hinweis',
			'settings.notify_unsupported': 'Dieser Browser unterstützt keine Benachrichtigungen.',
			'settings.notify_denied': 'Erlaube Benachrichtigungen in den Browser-Einstellungen, um diese Option zu nutzen.',
			'action.copy_manually': 'Link manuell kopieren',
		}
	}
};

// Current language
// 当前语言
let currentLanguage = 'en';

// Get translation for a key
// 获取翻译文本
export function t(key, fallback = key) {
	const lang = LANGUAGES[currentLanguage];
	if (lang && lang.translations && lang.translations[key]) {
		return lang.translations[key];
	}
	// Newer languages may not cover every key yet — fall back to English
	// instead of showing a raw translation key.
	if (currentLanguage !== 'en' && LANGUAGES.en.translations[key]) {
		return LANGUAGES.en.translations[key];
	}
	return fallback;
}

// Set current language
// 设置当前语言
export function setLanguage(langCode) {
	if (LANGUAGES[langCode]) {
		currentLanguage = langCode;
		// Update document language attribute
		// 更新文档语言属性
		document.documentElement.lang = langCode;
		
		// Update static HTML texts
		// 更新HTML中的静态文本
		updateStaticTexts();
		
		// Dispatch language change event for other components to listen
		// 派发语言变更事件供其他组件监听
		window.dispatchEvent(new CustomEvent('languageChange', { 
			detail: { language: langCode } 
		}));
	}
}

// Get current language
// 获取当前语言
export function getCurrentLanguage() {
	return currentLanguage;
}

// Get all available languages
// 获取所有可用语言
export function getAvailableLanguages() {
	return Object.keys(LANGUAGES).map(code => ({
		code,
		name: LANGUAGES[code].name,
		flag: LANGUAGES[code].flag
	}));
}

// Initialize i18n with settings
// 根据设置初始化国际化
export function initI18n(settings) {
	if (settings && settings.language) {
		setLanguage(settings.language);
	} else {
		// Auto-detect browser language
		// 自动检测浏览器语言
		const browserLang = detectBrowserLanguage();
		setLanguage(browserLang);
	}
}

// Detect browser language and return supported language code
// 检测浏览器语言并返回支持的语言代码
function detectBrowserLanguage() {
	const navigatorLang = navigator.language || navigator.userLanguage || 'en';
	
	// Extract language code (e.g., 'zh-CN' -> 'zh', 'en-US' -> 'en')
	const langCode = navigatorLang.split('-')[0].toLowerCase();
	
	// Check if we support this language
	if (LANGUAGES[langCode]) {
		return langCode;
	}
	
	// Default fallback to English
	return 'en';
}

// Update static HTML text elements
// 更新HTML中的静态文本元素
export function updateStaticTexts() {
	// 如果DOM还没准备好，等待DOM准备好再更新
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', () => updateStaticTexts());
		return;
	}
	
	// Update login title
	const loginTitle = document.getElementById('login-title');
	if (loginTitle) {
		loginTitle.textContent = t('ui.enter_node', 'Enter a Room');
	}
		// Update login form content with new translations
	const loginFormContainer = document.getElementById('login-form');
	if (loginFormContainer) {
		// Use a custom event to trigger form regeneration instead of dynamic import
		// 使用自定义事件触发表单重新生成，而不是动态导入
		window.dispatchEvent(new CustomEvent('regenerateLoginForm'));
	}
	
	// Update sidebar username label
	const sidebarUsername = document.getElementById('sidebar-username');
	if (sidebarUsername) {
		// Use a custom event to update sidebar username instead of dynamic import
		// 使用自定义事件更新侧边栏用户名，而不是动态导入
		window.dispatchEvent(new CustomEvent('updateSidebarUsername'));
	}
	// Update "Enter a Room" text in sidebar
	const joinRoomText = document.getElementById('join-room-text');
	if (joinRoomText) {
		joinRoomText.textContent = t('ui.enter_node', 'Enter a Room');
	}
	
	// Update Members title in rightbar
	const membersTitle = document.getElementById('members-title');
	if (membersTitle) {
		membersTitle.textContent = t('ui.members', 'Members');
	}
	
	// Update settings title
	const settingsTitle = document.getElementById('settings-title');
	if (settingsTitle) {
		settingsTitle.textContent = t('settings.title', 'Settings');
	}
	
	// Update message placeholder
	const messagePlaceholder = document.querySelector('.input-field-placeholder');
	if (messagePlaceholder) {
		messagePlaceholder.textContent = t('ui.message', 'Message');
	}
	
	// Update attach button title
	const attachBtn = document.querySelector('.chat-attach-btn');
	if (attachBtn) {
		attachBtn.title = t('file.attach_file', 'Attach file');
	}
	
	// Update emoji button title
	const emojiBtn = document.querySelector('.chat-emoji-btn');
	if (emojiBtn) {
		emojiBtn.title = t('action.emoji', 'Emoji');
	}
		// Update settings button title
	const settingsBtn = document.getElementById('settings-btn');
	if (settingsBtn) {
		settingsBtn.title = t('action.settings', 'Settings');
		settingsBtn.setAttribute('aria-label', t('action.settings', 'Settings'));
	}
		// Update back button title
	const backBtn = document.getElementById('settings-back-btn');
	if (backBtn) {
		backBtn.title = t('action.back', 'Back');
		backBtn.setAttribute('aria-label', t('action.back', 'Back'));
	}
	
	// Update all elements with data-i18n attribute
	// 更新所有具有data-i18n属性的元素
	const i18nElements = document.querySelectorAll('[data-i18n]');
	i18nElements.forEach(element => {
		const key = element.getAttribute('data-i18n');
		if (key) {
			element.textContent = t(key, element.textContent || key);
		}
	});
	
	// Update all elements with data-i18n-title attribute
	// 更新所有具有data-i18n-title属性的元素
	const i18nTitleElements = document.querySelectorAll('[data-i18n-title]');
	i18nTitleElements.forEach(element => {
		const key = element.getAttribute('data-i18n-title');
		if (key) {
			element.title = t(key, element.title || key);
		}
	});
	
	// Update meta tags
	// 更新meta标签
	updateMetaTags();
}

// Update meta tags with current language
// 使用当前语言更新meta标签
function updateMetaTags() {
	// Update description meta tag
	const metaDescription = document.querySelector('meta[name="description"]');
	if (metaDescription) {
		metaDescription.content = t('meta.description', metaDescription.content);
	}
	
	// Update keywords meta tag
	const metaKeywords = document.querySelector('meta[name="keywords"]');
	if (metaKeywords) {
		metaKeywords.content = t('meta.keywords', metaKeywords.content);
	}
	
	// Update og:title meta tag
	const metaOgTitle = document.querySelector('meta[property="og:title"]');
	if (metaOgTitle) {
		metaOgTitle.content = t('meta.og_title', metaOgTitle.content);
	}
	
	// Update og:description meta tag
	const metaOgDescription = document.querySelector('meta[property="og:description"]');
	if (metaOgDescription) {
		metaOgDescription.content = t('meta.og_description', metaOgDescription.content);
	}
	
	// Update twitter:title meta tag
	const metaTwitterTitle = document.querySelector('meta[name="twitter:title"]');
	if (metaTwitterTitle) {
		metaTwitterTitle.content = t('meta.twitter_title', metaTwitterTitle.content);
	}
	
	// Update twitter:description meta tag
	const metaTwitterDescription = document.querySelector('meta[name="twitter:description"]');
	if (metaTwitterDescription) {
		metaTwitterDescription.content = t('meta.twitter_description', metaTwitterDescription.content);
	}
}
