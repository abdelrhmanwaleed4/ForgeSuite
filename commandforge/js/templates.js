// templates.js — CommandForge bilingual command templates. Pure module.

import { newCommand, newOption } from './model.js';

function opt(type, name, description, extra = {}) {
  return { ...newOption(type), name, description, ...extra };
}

function cmd(name, description, options, extra = {}) {
  return { ...newCommand(), name, description, options, ...extra };
}

// Each template: key, group, names {en, ar}, blurb {en, ar}, build(lang) -> command
export const TEMPLATES = [
  {
    key: 'ticket', group: 'tickets',
    names: { en: 'Ticket panel', ar: 'لوحة التذاكر' },
    blurb: { en: '/ticket open/close with a reason — the suite’s example workflow', ar: '‎/ticket open/close مع سبب — مثال ترابط الأدوات' },
    build: () => cmd('ticket', 'Ticket system', [
      { ...newOption(1), name: 'open', description: 'Open a new support ticket', options: [
        opt(3, 'reason', 'Why do you need help?', { required: true, maxLength: 200 }),
        opt(5, 'private', 'Hide the ticket from other staff?', ),
      ] },
      { ...newOption(1), name: 'close', description: 'Close this ticket', options: [
        opt(3, 'note', 'Closing note for the transcript'),
      ] },
      { ...newOption(1), name: 'add', description: 'Add a member to this ticket', options: [
        opt(6, 'member', 'Member to add', { required: true }),
      ] },
    ], {
      defaultMemberPermissions: '',
      reply: {
        title: '🎫 Ticket opened', color: '#F5F2EA',
        description: 'Thanks for reaching out. A staff member will be with you shortly.\nPlease describe your issue in as much detail as possible.',
        fields: [
          { name: 'Ticket', value: '#ticket-0042', inline: true },
          { name: 'Opened by', value: '@member', inline: true },
        ],
        footer: 'FVox • Support',
      },
    }),
  },
  {
    key: 'ban', group: 'moderation',
    names: { en: 'Ban member', ar: 'حظر عضو' },
    blurb: { en: '/ban with reason and delete-days', ar: '‎/ban مع سبب وعدد أيام مسح الرسائل' },
    build: () => cmd('ban', 'Ban a member from the server', [
      opt(6, 'member', 'Member to ban', { required: true }),
      opt(3, 'reason', 'Reason for the ban', { required: true, maxLength: 400 }),
      opt(4, 'delete_days', 'Delete their messages from the last N days', { minValue: 0, maxValue: 7, choices: [
        { name: 'Do not delete', value: '0' }, { name: 'Last 24 hours', value: '1' }, { name: 'Last 7 days', value: '7' },
      ] }),
    ], {
      defaultMemberPermissions: '4',
      reply: {
        title: '🔨 Member banned', color: '#ED4245',
        description: '**@member** has been banned.',
        fields: [
          { name: 'Reason', value: 'Breaking server rules', inline: false },
          { name: 'Moderator', value: '@staff', inline: true },
        ],
        footer: 'FVox • Moderation',
      },
    }),
  },
  {
    key: 'timeout', group: 'moderation',
    names: { en: 'Timeout member', ar: 'تايم أوت لعضو' },
    blurb: { en: '/timeout with duration choices', ar: '‎/timeout مع مدد جاهزة' },
    build: () => cmd('timeout', 'Timeout a member', [
      opt(6, 'member', 'Member to timeout', { required: true }),
      opt(4, 'minutes', 'Duration in minutes', { required: true, minValue: 1, maxValue: 40320, choices: [
        { name: '5 minutes', value: '5' }, { name: '10 minutes', value: '10' }, { name: '1 hour', value: '60' },
        { name: '1 day', value: '1440' }, { name: '1 week', value: '10080' },
      ] }),
      opt(3, 'reason', 'Reason'),
    ], {
      defaultMemberPermissions: '1099511627776',
      reply: {
        title: '⏳ Member timed out', color: '#FEE75C',
        description: '**@member** was timed out for **60 minutes**.',
        fields: [{ name: 'Reason', value: 'Spam', inline: false }],
        footer: 'FVox • Moderation',
      },
    }),
  },
  {
    key: 'purge', group: 'moderation',
    names: { en: 'Purge messages', ar: 'مسح رسائل' },
    blurb: { en: '/purge with amount and optional member filter', ar: '‎/purge بعدد ومع فلتر اختياري لعضو' },
    build: () => cmd('purge', 'Delete recent messages in this channel', [
      opt(4, 'amount', 'How many messages (1-100)', { required: true, minValue: 1, maxValue: 100 }),
      opt(6, 'member', 'Only messages from this member'),
    ], { defaultMemberPermissions: '8192' }),
  },
  {
    key: 'poll', group: 'utility',
    names: { en: 'Poll', ar: 'تصويت' },
    blurb: { en: '/poll with a question and duration', ar: '‎/poll بسؤال ومدة' },
    build: () => cmd('poll', 'Start a poll in this channel', [
      opt(3, 'question', 'What are you asking?', { required: true, maxLength: 250 }),
      opt(4, 'hours', 'Keep it open for N hours', { minValue: 1, maxValue: 168, choices: [
        { name: '1 hour', value: '1' }, { name: '24 hours', value: '24' }, { name: '1 week', value: '168' },
      ] }),
    ], {
      reply: {
        title: '📊 New poll', color: '#5865F2',
        description: '**What should we play tonight?**\n\nReact below to vote. The poll closes in 24 hours.',
        fields: [{ name: 'Started by', value: '@member', inline: true }],
        footer: 'FVox • Polls',
      },
    }),
  },
  {
    key: 'userinfo', group: 'utility',
    names: { en: 'User info', ar: 'معلومات عضو' },
    blurb: { en: '/userinfo with optional member', ar: '‎/userinfo مع عضو اختياري' },
    build: () => cmd('userinfo', 'Show info about a member', [
      opt(6, 'member', 'Member to inspect (defaults to you)'),
    ], {
      reply: {
        title: '👤 Member info', color: '#F5F2EA',
        description: 'Everything we know about **@member**.',
        fields: [
          { name: 'Joined', value: 'Jan 12, 2024', inline: true },
          { name: 'Created', value: 'May 3, 2020', inline: true },
          { name: 'Roles', value: '@Member @Level 10', inline: false },
        ],
        footer: 'FVox • Utility',
      },
    }),
  },
  {
    key: 'suggest', group: 'utility',
    names: { en: 'Suggestion', ar: 'اقتراح' },
    blurb: { en: '/suggest with the idea text', ar: '‎/suggest مع نص الفكرة' },
    build: () => cmd('suggest', 'Send a suggestion to the staff', [
      opt(3, 'idea', 'Your suggestion', { required: true, minLength: 10, maxLength: 1000 }),
    ]),
  },
  {
    key: 'giveaway', group: 'giveaways',
    names: { en: 'Giveaway', ar: 'جيف أواي' },
    blurb: { en: '/giveaway start with prize, winners and duration', ar: '‎/giveaway start بجائزة وفائزين ومدة' },
    build: () => cmd('giveaway', 'Manage giveaways', [
      { ...newOption(1), name: 'start', description: 'Start a giveaway', options: [
        opt(3, 'prize', 'What is the prize?', { required: true, maxLength: 200 }),
        opt(4, 'winners', 'How many winners?', { required: true, minValue: 1, maxValue: 25 }),
        opt(4, 'hours', 'How long does it run (hours)?', { required: true, minValue: 1, maxValue: 720 }),
        opt(7, 'channel', 'Where to host it (defaults to here)', { channelTypes: [0] }),
      ] },
      { ...newOption(1), name: 'reroll', description: 'Pick a new winner', options: [
        opt(3, 'message_id', 'ID of the giveaway message', { required: true, minLength: 17, maxLength: 20 }),
      ] },
    ], {
      defaultMemberPermissions: '32',
      reply: {
        title: '🎉 GIVEAWAY 🎉', color: '#EB459E',
        description: '**Prize:** Nitro for one month\nReact with 🎉 to enter!',
        fields: [
          { name: 'Winners', value: '1', inline: true },
          { name: 'Ends', value: 'in 24 hours', inline: true },
        ],
        footer: 'FVox • Giveaways',
      },
    }),
  },
  {
    key: 'rank', group: 'levels',
    names: { en: 'Rank card', ar: 'بطاقة الرتبة' },
    blurb: { en: '/rank with optional member', ar: '‎/rank مع عضو اختياري' },
    build: () => cmd('rank', 'Show your level card', [
      opt(6, 'member', 'Whose card to show (defaults to you)'),
    ]),
  },
  {
    key: 'role', group: 'roles',
    names: { en: 'Role manager', ar: 'إدارة الرتب' },
    blurb: { en: '/role add/remove with member and role', ar: '‎/role add/remove مع عضو ورتبة' },
    build: () => cmd('role', 'Give or remove a role', [
      { ...newOption(1), name: 'add', description: 'Give a role to a member', options: [
        opt(6, 'member', 'Member', { required: true }),
        opt(8, 'role', 'Role to give', { required: true }),
      ] },
      { ...newOption(1), name: 'remove', description: 'Take a role from a member', options: [
        opt(6, 'member', 'Member', { required: true }),
        opt(8, 'role', 'Role to remove', { required: true }),
      ] },
    ], { defaultMemberPermissions: '268435456' }),
  },
  {
    key: 'setup', group: 'admin',
    names: { en: 'Bot setup', ar: 'إعداد البوت' },
    blurb: { en: '/setup group with logs and tickets channels', ar: 'مجموعة ‎/setup لرومات السجلات والتذاكر' },
    build: () => cmd('setup', 'Configure the bot for this server', [
      { ...newOption(2), name: 'channels', description: 'Set the channels the bot uses', options: [
        { ...newOption(1), name: 'logs', description: 'Where moderation logs go', options: [
          opt(7, 'channel', 'Log channel', { required: true, channelTypes: [0] }),
        ] },
        { ...newOption(1), name: 'transcripts', description: 'Where ticket transcripts go', options: [
          opt(7, 'channel', 'Transcript channel', { required: true, channelTypes: [0] }),
        ] },
      ] },
    ], { defaultMemberPermissions: '8' }),
  },
  {
    key: 'remind', group: 'fun',
    names: { en: 'Reminder', ar: 'تذكير' },
    blurb: { en: '/remind me with text and minutes', ar: '‎/remind me مع النص والدقائق' },
    build: () => cmd('remind', 'Set a reminder', [
      { ...newOption(1), name: 'me', description: 'Remind yourself', options: [
        opt(3, 'text', 'What to remind you about', { required: true, maxLength: 300 }),
        opt(4, 'minutes', 'In how many minutes?', { required: true, minValue: 1, maxValue: 525600 }),
      ] },
    ]),
  },
];

export const TEMPLATE_GROUPS = [
  { key: 'tickets', en: 'Tickets', ar: 'التذاكر' },
  { key: 'moderation', en: 'Moderation', ar: 'الإدارة' },
  { key: 'utility', en: 'Utility', ar: 'أدوات' },
  { key: 'giveaways', en: 'Giveaways', ar: 'الجيف أواي' },
  { key: 'levels', en: 'Levels', ar: 'المستويات' },
  { key: 'roles', en: 'Roles', ar: 'الرتب' },
  { key: 'admin', en: 'Admin & setup', ar: 'الإعداد' },
  { key: 'fun', en: 'Fun', ar: 'تسلية' },
];

export function templateByKey(key) {
  return TEMPLATES.find((t) => t.key === key) || null;
}
