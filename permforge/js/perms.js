// perms.js — PermForge permission engine. Bit values verified against discord.com/developers/docs/topics/permissions. Pure module.

// bit: position; kinds: which channel families it applies to (T=text-like, V=voice, S=stage)
export const PERMISSIONS = [
  { key: 'create_instant_invite', bit: 0, group: 'membership', kinds: 'TVS', en: 'Create Invite', ar: 'إنشاء دعوة' },
  { key: 'kick_members', bit: 1, group: 'membership', en: 'Kick Members', ar: 'طرد الأعضاء', priv: true },
  { key: 'ban_members', bit: 2, group: 'membership', en: 'Ban Members', ar: 'حظر الأعضاء', priv: true },
  { key: 'administrator', bit: 3, group: 'advanced', en: 'Administrator', ar: 'مسؤول كامل', priv: true },
  { key: 'manage_channels', bit: 4, group: 'general', kinds: 'TVS', en: 'Manage Channels', ar: 'إدارة الرومات', priv: true },
  { key: 'manage_guild', bit: 5, group: 'general', en: 'Manage Server', ar: 'إدارة السيرفر', priv: true },
  { key: 'add_reactions', bit: 6, group: 'text', kinds: 'TVS', en: 'Add Reactions', ar: 'إضافة تفاعلات' },
  { key: 'view_audit_log', bit: 7, group: 'general', en: 'View Audit Log', ar: 'رؤية سجل التدقيق' },
  { key: 'priority_speaker', bit: 8, group: 'voice', kinds: 'V', en: 'Priority Speaker', ar: 'متحدث بأولوية' },
  { key: 'stream', bit: 9, group: 'voice', kinds: 'V', en: 'Video / Stream', ar: 'فيديو / بث' },
  { key: 'view_channel', bit: 10, group: 'general', kinds: 'TVS', en: 'View Channel', ar: 'رؤية الروم' },
  { key: 'send_messages', bit: 11, group: 'text', kinds: 'TVS', en: 'Send Messages', ar: 'إرسال رسائل' },
  { key: 'send_tts_messages', bit: 12, group: 'text', kinds: 'TVS', en: 'Send TTS Messages', ar: 'رسائل نص-لصوت' },
  { key: 'manage_messages', bit: 13, group: 'text', kinds: 'TVS', en: 'Manage Messages', ar: 'إدارة الرسائل', priv: true },
  { key: 'embed_links', bit: 14, group: 'text', kinds: 'TVS', en: 'Embed Links', ar: 'تضمين الروابط' },
  { key: 'attach_files', bit: 15, group: 'text', kinds: 'TVS', en: 'Attach Files', ar: 'إرفاق ملفات' },
  { key: 'read_message_history', bit: 16, group: 'text', kinds: 'TVS', en: 'Read Message History', ar: 'قراءة الرسائل القديمة' },
  { key: 'mention_everyone', bit: 17, group: 'text', kinds: 'TVS', en: 'Mention @everyone', ar: 'منشن الجميع', priv: true },
  { key: 'use_external_emojis', bit: 18, group: 'text', kinds: 'TVS', en: 'Use External Emojis', ar: 'إيموجيات خارجية' },
  { key: 'view_guild_insights', bit: 19, group: 'general', en: 'View Server Insights', ar: 'رؤية إحصائيات السيرفر' },
  { key: 'connect', bit: 20, group: 'voice', kinds: 'VS', en: 'Connect', ar: 'الدخول للصوتي' },
  { key: 'speak', bit: 21, group: 'voice', kinds: 'VS', en: 'Speak', ar: 'التحدث' },
  { key: 'mute_members', bit: 22, group: 'voice', kinds: 'VS', en: 'Mute Members', ar: 'كتم الأعضاء', priv: true },
  { key: 'deafen_members', bit: 23, group: 'voice', kinds: 'VS', en: 'Deafen Members', ar: 'إصمات الأعضاء', priv: true },
  { key: 'move_members', bit: 24, group: 'voice', kinds: 'VS', en: 'Move Members', ar: 'نقل الأعضاء', priv: true },
  { key: 'use_vad', bit: 25, group: 'voice', kinds: 'VS', en: 'Use Voice Activity', ar: 'اكتشاف الصوت تلقائيًا' },
  { key: 'change_nickname', bit: 26, group: 'membership', en: 'Change Nickname', ar: 'تغيير لقبه' },
  { key: 'manage_nicknames', bit: 27, group: 'membership', en: 'Manage Nicknames', ar: 'إدارة الألقاب', priv: true },
  { key: 'manage_roles', bit: 28, group: 'general', kinds: 'TVS', en: 'Manage Roles', ar: 'إدارة الرتب', priv: true },
  { key: 'manage_webhooks', bit: 29, group: 'general', en: 'Manage Webhooks', ar: 'إدارة الويبهوك', priv: true },
  { key: 'manage_guild_expressions', bit: 30, group: 'general', en: 'Manage Expressions', ar: 'إدارة الإيموجي والملصقات', priv: true },
  { key: 'use_application_commands', bit: 31, group: 'apps', kinds: 'TVS', en: 'Use Application Commands', ar: 'استخدام أوامر السلاش' },
  { key: 'request_to_speak', bit: 32, group: 'voice', kinds: 'S', en: 'Request to Speak', ar: 'طلب التحدث (مسرح)' },
  { key: 'manage_events', bit: 33, group: 'general', kinds: 'VS', en: 'Manage Events', ar: 'إدارة الفعاليات', priv: true },
  { key: 'manage_threads', bit: 34, group: 'text', kinds: 'T', en: 'Manage Threads', ar: 'إدارة الثريدات', priv: true },
  { key: 'create_public_threads', bit: 35, group: 'text', kinds: 'T', en: 'Create Public Threads', ar: 'إنشاء ثريدات عامة' },
  { key: 'create_private_threads', bit: 36, group: 'text', kinds: 'T', en: 'Create Private Threads', ar: 'إنشاء ثريدات خاصة' },
  { key: 'use_external_stickers', bit: 37, group: 'text', kinds: 'TVS', en: 'Use External Stickers', ar: 'ملصقات خارجية' },
  { key: 'send_messages_in_threads', bit: 38, group: 'text', kinds: 'T', en: 'Send Messages in Threads', ar: 'الإرسال في الثريدات' },
  { key: 'use_embedded_activities', bit: 39, group: 'apps', kinds: 'TVS', en: 'Use Activities', ar: 'استخدام الأنشطة' },
  { key: 'moderate_members', bit: 40, group: 'membership', en: 'Timeout Members', ar: 'تايم أوت للأعضاء', priv: true },
  { key: 'view_creator_monetization_analytics', bit: 41, group: 'general', en: 'View Monetization Analytics', ar: 'رؤية تحليلات الربح' },
  { key: 'use_soundboard', bit: 42, group: 'voice', kinds: 'VS', en: 'Use Soundboard', ar: 'لوحة الأصوات' },
  { key: 'create_guild_expressions', bit: 43, group: 'general', en: 'Create Expressions', ar: 'إنشاء إيموجي وملصقات' },
  { key: 'create_events', bit: 44, group: 'general', kinds: 'VS', en: 'Create Events', ar: 'إنشاء فعاليات' },
  { key: 'use_external_sounds', bit: 45, group: 'voice', kinds: 'VS', en: 'Use External Sounds', ar: 'أصوات خارجية' },
  { key: 'send_voice_messages', bit: 46, group: 'text', kinds: 'TVS', en: 'Send Voice Messages', ar: 'رسائل صوتية' },
  { key: 'set_voice_channel_status', bit: 48, group: 'voice', kinds: 'V', en: 'Set Voice Channel Status', ar: 'تعيين حالة الروم الصوتي' },
  { key: 'send_polls', bit: 49, group: 'text', kinds: 'TVS', en: 'Create Polls', ar: 'إنشاء تصويتات' },
  { key: 'use_external_apps', bit: 50, group: 'apps', kinds: 'TVS', en: 'Use External Apps', ar: 'تطبيقات خارجية' },
  { key: 'pin_messages', bit: 51, group: 'text', kinds: 'TVS', en: 'Pin Messages', ar: 'تثبيت الرسائل' },
  { key: 'bypass_slowmode', bit: 52, group: 'text', kinds: 'TVS', en: 'Bypass Slowmode', ar: 'تجاوز الوضع البطيء' },
];

export const GROUPS = [
  { key: 'general', en: 'General server', ar: 'عامة للسيرفر' },
  { key: 'membership', en: 'Membership', ar: 'الأعضاء' },
  { key: 'text', en: 'Text channels', ar: 'الرومات النصية' },
  { key: 'voice', en: 'Voice & stage', ar: 'الصوتيات والمسرح' },
  { key: 'apps', en: 'Apps & activities', ar: 'التطبيقات والأنشطة' },
  { key: 'advanced', en: 'Advanced', ar: 'متقدمة' },
];

export const CHANNEL_KINDS = {
  text: 'T', announcement: 'T', forum: 'T', category: 'TVS', voice: 'V', stage: 'S',
};

export function permByKey(key) { return PERMISSIONS.find((p) => p.key === key) || null; }

export function bitOf(perm) { return 1n << BigInt(perm.bit); }

export function hasPerms(value, perm) { return (value & bitOf(perm)) !== 0n; }

export function applicableOn(perm, channelKind) {
  if (!perm.kinds) return true;
  const kind = CHANNEL_KINDS[channelKind] || 'T';
  return [...kind].some((k) => perm.kinds.includes(k));
}

export const ALL_PERMISSIONS = PERMISSIONS.reduce((acc, p) => acc | bitOf(p), 0n);

export function decodeInteger(text) {
  const clean = String(text).trim();
  if (!/^\d+$/.test(clean)) return null;
  try { return BigInt(clean); } catch { return null; }
}

export function setOf(perms) {
  return PERMISSIONS.filter((p) => hasPerms(perms, p));
}

// ---------- Overwrite resolution (mirrors Discord's documented algorithm) ----------
// roles: [{ id, name, color, perms: bigint }] — id '@everyone' is the base role.
// memberRoleIds: string[] of role ids the member holds (excluding @everyone).
// overwrites: [{ target: '@everyone' | roleId | 'member', allow: bigint, deny: bigint }]
export function resolveChannel({ roles, memberRoleIds, overwrites, isOwner = false, channelKind = 'text' }) {
  const steps = [];
  const everyone = roles.find((r) => r.id === '@everyone') || { perms: 0n, name: '@everyone' };
  const held = roles.filter((r) => memberRoleIds.includes(r.id));

  if (isOwner) {
    steps.push({ kind: 'good', en: 'The member owns the server — owners have every permission.', ar: 'العضو هو مالك السيرفر — المالك عنده كل الصلاحيات.', perms: ALL_PERMISSIONS });
    return { perms: ALL_PERMISSIONS, steps, admin: true };
  }

  let perms = everyone.perms;
  for (const role of held) perms |= role.perms;
  steps.push({
    kind: 'base',
    en: `Base permissions from @everyone${held.length ? ` and ${held.length} role(s): ${held.map((r) => r.name).join(', ')}` : ''}.`,
    ar: `الصلاحيات الأساسية من @everyone${held.length ? ` و${held.length} رتبة: ${held.map((r) => r.name).join('، ')}` : ''}.`,
    perms,
  });

  if (hasPerms(perms, permByKey('administrator'))) {
    steps.push({ kind: 'good', en: 'Administrator is set — it bypasses every channel overwrite.', ar: 'صلاحية Administrator موجودة — تتجاوز كل أوفرايدات الروم.', perms: ALL_PERMISSIONS });
    return { perms: ALL_PERMISSIONS, steps, admin: true };
  }

  const everyoneOw = overwrites.find((o) => o.target === '@everyone');
  if (everyoneOw) {
    const before = perms;
    perms = (perms & ~everyoneOw.deny) | everyoneOw.allow;
    steps.push({
      kind: stepKind(before, perms),
      en: `@everyone overwrite on this channel: ${deltaText(before, perms, 'en')}`,
      ar: `أوفرايد @everyone على الروم: ${deltaText(before, perms, 'ar')}`,
      perms,
    });
  }

  const roleOws = overwrites.filter((o) => o.target !== '@everyone' && o.target !== 'member' && memberRoleIds.includes(o.target));
  if (roleOws.length) {
    const allow = roleOws.reduce((a, o) => a | o.allow, 0n);
    const deny = roleOws.reduce((a, o) => a | o.deny, 0n);
    const before = perms;
    perms = (perms & ~deny) | allow;
    steps.push({
      kind: stepKind(before, perms),
      en: `Role overwrites for ${roleOws.length} held role(s): ${deltaText(before, perms, 'en')}`,
      ar: `أوفرايدات ${roleOws.length} رتبة يحملها: ${deltaText(before, perms, 'ar')}`,
      perms,
    });
  }

  const memberOw = overwrites.find((o) => o.target === 'member');
  if (memberOw) {
    const before = perms;
    perms = (perms & ~memberOw.deny) | memberOw.allow;
    steps.push({
      kind: stepKind(before, perms),
      en: `Member-specific overwrite: ${deltaText(before, perms, 'en')}`,
      ar: `أوفرايد خاص بالعضو نفسه: ${deltaText(before, perms, 'ar')}`,
      perms,
    });
  }

  if (!hasPerms(perms, permByKey('view_channel'))) {
    steps.push({
      kind: 'bad',
      en: 'View Channel is denied — without it, every other permission in this channel is unreachable.',
      ar: 'رؤية الروم مرفوضة — ومن غيرها أي صلاحية تانية في الروم ده ملهاش لزمة.',
      perms,
    });
  }
  return { perms, steps, admin: false };
}

function stepKind(before, after) {
  if (after === before) return 'base';
  return after > before ? 'good' : 'bad';
}

function deltaText(before, after, lang) {
  const gained = PERMISSIONS.filter((p) => !hasPerms(before, p) && hasPerms(after, p));
  const lost = PERMISSIONS.filter((p) => hasPerms(before, p) && !hasPerms(after, p));
  const parts = [];
  const name = (p) => (lang === 'ar' ? p.ar : p.en);
  if (gained.length) parts.push(`${lang === 'ar' ? 'سمح بـ' : 'allowed'} ${gained.map(name).join(lang === 'ar' ? '، ' : ', ')}`);
  if (lost.length) parts.push(`${lang === 'ar' ? 'منع' : 'denied'} ${lost.map(name).join(lang === 'ar' ? '، ' : ', ')}`);
  return parts.length ? parts.join(lang === 'ar' ? ' — ' : '; ') : (lang === 'ar' ? 'لا تغيير' : 'no change');
}

// ---------- Presets ----------
function P(keys) {
  return keys.reduce((acc, key) => acc | bitOf(permByKey(key)), 0n);
}

const BASE_VIEW = ['view_channel', 'use_application_commands'];
const BASE_CHAT = [...BASE_VIEW, 'send_messages', 'send_messages_in_threads', 'embed_links', 'read_message_history', 'add_reactions', 'attach_files'];

export const PRESETS = [
  {
    key: 'ticket', en: 'Ticket bot', ar: 'بوت تذاكر',
    desc: {
      en: 'Creates a private channel per ticket, posts the panel embed and keeps transcripts.',
      ar: 'ينشئ روم خاص لكل تذكرة، ويرسل الإيمبيد بتاع اللوحة ويحفظ الترانسكربت.',
    },
    perms: P([...BASE_CHAT, 'manage_channels', 'manage_messages', 'pin_messages']),
    needs: ['manage_channels', 'send_messages', 'embed_links'],
  },
  {
    key: 'moderation', en: 'Moderation bot', ar: 'بوت إدارة',
    desc: {
      en: 'Bans, kicks, timeouts and message cleanup with an audit trail.',
      ar: 'حظر وطرد وتايم أوت ومسح رسائل مع سجل.',
    },
    perms: P([...BASE_CHAT, 'kick_members', 'ban_members', 'moderate_members', 'manage_messages', 'view_audit_log']),
    needs: ['ban_members', 'moderate_members', 'manage_messages'],
  },
  {
    key: 'utility', en: 'Utility / giveaways', ar: 'أدوات وجيف أواي',
    desc: {
      en: 'Polls, giveaways, userinfo and reminders — chat-only permissions.',
      ar: 'تصويتات وجيف أواي ومعلومات وتذكيرات — صلاحيات شات بس.',
    },
    perms: P([...BASE_CHAT, 'send_polls', 'mention_everyone']),
    needs: ['send_messages', 'add_reactions'],
  },
  {
    key: 'music', en: 'Music / stage bot', ar: 'بوت مزيكا ومسرح',
    desc: {
      en: 'Joins voice, speaks and manages the queue.',
      ar: 'يدخل الصوتي ويتكلم ويدير القائمة.',
    },
    perms: P([...BASE_CHAT, 'connect', 'speak', 'use_vad']),
    needs: ['connect', 'speak'],
  },
  {
    key: 'mute-role', en: 'Muted role setup', ar: 'إعداد رتبة الميوت',
    desc: {
      en: 'Apply as a channel overwrite on the Muted role: denies writing and speaking everywhere.',
      ar: 'تتطبق كأوفرايد على رتبة Muted: تمنع الكتابة والكلام في كل مكان.',
    },
    perms: 0n,
    deny: P(['send_messages', 'send_messages_in_threads', 'add_reactions', 'speak', 'connect', 'send_polls']),
    needs: [],
  },
];

export function inviteUrl(clientId, perms, guildId = '') {
  const params = new URLSearchParams({
    client_id: clientId.trim(),
    permissions: perms.toString(),
    integration_type: '0',
    scope: 'bot applications.commands',
  });
  if (guildId.trim()) {
    params.set('guild_id', guildId.trim());
    params.set('disable_guild_select', 'true');
  }
  return `https://discord.com/oauth2/authorize?${params.toString()}`;
}
