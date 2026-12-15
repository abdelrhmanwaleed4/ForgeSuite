// app.js — PermForge Lab UI.
import { createI18n, wireLangButton, el, copyText } from '../../shared/js/ui.js';
import {
  PERMISSIONS, GROUPS, permByKey, bitOf, hasPerms, applicableOn,
  ALL_PERMISSIONS, decodeInteger, resolveChannel, PRESETS, inviteUrl,
} from './perms.js';

const STRINGS = {
  en: {
    suiteHub: 'Suite', workspace: 'Workspace',
    tabCalc: 'Calculator', tabSim: 'Channel simulator', tabPresets: 'Presets & invite',
    identityCaption: 'Discord permission lab. Calculate integers, simulate channel overwrites, and see exactly why a bot can or cannot act.',
    clearAll: 'Clear all', copyInt: 'Copy integer', copyHex: 'Copy hex', copied: 'Copied!',
    intLabel: 'PERMISSIONS INTEGER', effectiveInt: 'EFFECTIVE PERMISSIONS',
    permSearch: 'Search permissions…', decodePh: 'Decode an integer…',
    chanAll: 'All', chanText: 'Text', chanVoice: 'Voice', chanStage: 'Stage', chanForum: 'Forum', chanCategory: 'Category', chanAnnouncement: 'Announcements',
    simResult: 'Effective permissions', simSetup: 'Scenario setup', live: 'LIVE', editJump: 'Edit ↓',
    simHint: 'Who is acting, with which roles, on which channel — the result updates live.',
    channelKind: 'Channel type', roles: 'Roles', addRole: 'Add role', memberRoles: 'The actor holds these roles',
    overwrites: 'Channel overwrites', addOw: 'Add overwrite',
    everyoneName: '@everyone', botRole: 'Bot role', modRole: 'Moderator',
    owTarget: 'Target', owEveryone: '@everyone', owMember: 'The actor', owRole: 'Role…',
    allow: 'allow', deny: 'deny',
    footerPrivacy: 'Runs locally. Nothing is uploaded.', backHub: 'Suite home',
    inviteTitle: 'Bot invite link generator',
    inviteHint: 'Paste your application ID and PermForge builds the OAuth2 link with the calculator’s current integer and the applications.commands scope, so slash commands work right away.',
    invClient: 'Application (client) ID', invGuild: 'Server ID (optional)', invGuildPh: 'Lock to one server',
    copyLink: 'Copy link', invEmpty: 'Enter an application ID to build the link…',
    snippetTitle: 'Use the integer in code', copy: 'Copy',
    done: 'Done', permsGranted: 'granted', permsDenied: 'denied',
    editPerms: 'Edit permissions', deleteRole: 'Delete', roleNamePh: 'Role name',
    pickerForRole: 'Tick the permissions this role grants at server level.',
    pickerForOw: 'Tick the permissions in this set.',
    adminNote: 'Administrator grants everything and skips overwrites — avoid giving it to bots.',
    statusOk: 'scenario resolved', presetUse: 'Load in calculator', presetCopy: 'Copy integer', presetDeny: 'Deny set',
  },
  ar: {
    suiteHub: 'المجموعة', workspace: 'مساحة العمل',
    tabCalc: 'الحاسبة', tabSim: 'محاكي الرومات', tabPresets: 'إعدادات جاهزة ودعوة',
    identityCaption: 'مختبر صلاحيات ديسكورد. احسب الأرقام، جرّب أوفرايدات الرومات، وافهم بالظبط ليه البوت يقدر أو ميقدرش.',
    clearAll: 'امسح الكل', copyInt: 'انسخ الرقم', copyHex: 'انسخ Hex', copied: 'اتنسخ!',
    intLabel: 'رقم الصلاحيات', effectiveInt: 'الصلاحيات النهائية',
    permSearch: 'دوّر في الصلاحيات…', decodePh: 'فك رقم جاهز…',
    chanAll: 'الكل', chanText: 'نصي', chanVoice: 'صوتي', chanStage: 'مسرح', chanForum: 'منتدى', chanCategory: 'قسم', chanAnnouncement: 'إعلانات',
    simResult: 'الصلاحيات النهائية', simSetup: 'إعداد السيناريو', live: 'مباشر', editJump: 'عدّل ↓',
    simHint: 'مين اللي بيتصرف، بأي رتب، على أي روم — والنتيجة تتحدث لحظيًا.',
    channelKind: 'نوع الروم', roles: 'الرتب', addRole: 'ضيف رتبة', memberRoles: 'العضو يحمل الرتب دي',
    overwrites: 'أوفرايدات الروم', addOw: 'ضيف أوفرايد',
    everyoneName: '@everyone', botRole: 'رتبة البوت', modRole: 'مشرف',
    owTarget: 'الهدف', owEveryone: '@everyone', owMember: 'العضو نفسه', owRole: 'رتبة…',
    allow: 'سماح', deny: 'منع',
    footerPrivacy: 'يشتغل محليًا. لا يتم رفع أي شيء.', backHub: 'صفحة المجموعة',
    inviteTitle: 'مولّد رابط دعوة البوت',
    inviteHint: 'حط ID التطبيق وبيرم فورج يبني لك رابط OAuth2 برقم الحاسبة الحالي وسكوب applications.commands، عشان أوامر السلاش تشتغل على طول.',
    invClient: 'ID التطبيق (client)', invGuild: 'ID السيرفر (اختياري)', invGuildPh: 'ثبّته على سيرفر واحد',
    copyLink: 'انسخ الرابط', invEmpty: 'اكتب ID التطبيق عشان يتبني الرابط…',
    snippetTitle: 'استخدم الرقم في الكود', copy: 'انسخ',
    done: 'تم', permsGranted: 'مسموح', permsDenied: 'مرفوض',
    editPerms: 'عدّل الصلاحيات', deleteRole: 'امسح', roleNamePh: 'اسم الرتبة',
    pickerForRole: 'علّم الصلاحيات اللي الرتبة دي بتديها على مستوى السيرفر.',
    pickerForOw: 'علّم الصلاحيات اللي في المجموعة دي.',
    adminNote: 'Administrator بتدي كل حاجة وتتجاوز الأوفرايدات — متديهاش للبوتات إلا لما تضطر.',
    statusOk: 'السيناريو اتحسب', presetUse: 'حمّلها في الحاسبة', presetCopy: 'انسخ الرقم', presetDeny: 'مجموعة المنع',
  },
};

const i18n = createI18n(STRINGS);
const $ = (id) => document.getElementById(id);
const STORE_KEY = 'permforge-state-v1';

// ---------- state ----------
let calcValue = 0n;
let calcFilter = { search: '', kind: 'all' };
let sim = defaultSim();
let snipTab = 'js';

function defaultSim() {
  return {
    channelKind: 'text',
    roles: [
      { id: '@everyone', name: '@everyone', color: '#c9c9c9', perms: P(['view_channel', 'send_messages', 'read_message_history', 'add_reactions', 'connect']) },
      { id: 'role-bot', name: 'FVox', color: '#f5f2ea', perms: P(['view_channel', 'send_messages', 'embed_links', 'manage_channels', 'read_message_history', 'manage_messages']) },
      { id: 'role-mod', name: 'Moderator', color: '#b7b7b7', perms: P(['view_channel', 'send_messages', 'manage_messages', 'kick_members']) },
    ],
    memberRoleIds: ['role-bot'],
    overwrites: [],
  };
}

function P(keys) { return keys.reduce((a, k) => a | bitOf(permByKey(k)), 0n); }

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      calc: calcValue.toString(),
      sim: {
        channelKind: sim.channelKind,
        roles: sim.roles.map((r) => ({ ...r, perms: r.perms.toString() })),
        memberRoleIds: sim.memberRoleIds,
        overwrites: sim.overwrites.map((o) => ({ ...o, allow: o.allow.toString(), deny: o.deny.toString() })),
      },
    }));
  } catch { /* storage full or blocked */ }
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.calc && /^\d+$/.test(data.calc)) calcValue = BigInt(data.calc);
    if (data.sim) {
      sim = {
        channelKind: data.sim.channelKind || 'text',
        roles: data.sim.roles.map((r) => ({ ...r, perms: BigInt(r.perms) })),
        memberRoleIds: data.sim.memberRoleIds,
        overwrites: (data.sim.overwrites || []).map((o) => ({ ...o, allow: BigInt(o.allow), deny: BigInt(o.deny) })),
      };
    }
  } catch { /* start fresh */ }
}

// ---------- panes ----------
let pane = 'calc';
function setPane(next) {
  pane = next;
  for (const name of ['calc', 'sim', 'presets']) {
    $(`pane-${name}`).hidden = name !== pane;
  }
  document.querySelectorAll('.header-inner .tab').forEach((tab) => {
    const on = tab.dataset.pane === pane;
    tab.classList.toggle('active', on);
    tab.setAttribute('aria-pressed', String(on));
  });
}

// ---------- calculator ----------
function renderCalc() {
  $('perm-int').textContent = calcValue.toString();
  const count = PERMISSIONS.filter((p) => hasPerms(calcValue, p)).length;
  $('toolbar-context').textContent = `${count}/${PERMISSIONS.length}`;
  const wrap = $('perm-groups');
  const query = calcFilter.search.toLowerCase();
  const groups = [];
  for (const group of GROUPS) {
    const perms = PERMISSIONS.filter((p) => p.group === group.key)
      .filter((p) => calcFilter.kind === 'all' || applicableOn(p, calcFilter.kind))
      .filter((p) => !query || p.en.toLowerCase().includes(query) || p.ar.includes(query) || p.key.includes(query));
    if (!perms.length) continue;
    const onCount = perms.filter((p) => hasPerms(calcValue, p)).length;
    groups.push(el('div', { class: 'perm-group' },
      el('h3', {}, i18n.lang === 'ar' ? group.ar : group.en, el('span', { class: 'count-pill' }, `${onCount}/${perms.length}`)),
      el('div', { class: 'perm-grid' }, perms.map((p) => el('button', {
        class: `perm-item${hasPerms(calcValue, p) ? ' on' : ''}`,
        type: 'button',
        onclick: () => { calcValue ^= bitOf(p); renderCalc(); renderSnippet(); save(); },
      },
        el('span', { class: 'pi-name' }, p.key),
        el('span', { class: 'pi-label-ar' }, i18n.lang === 'ar' ? p.ar : p.en),
        el('span', { class: 'pi-bit' }, `1 << ${p.bit}`),
      ))),
    ));
  }
  wrap.replaceChildren(...groups);
}

function renderChanChips() {
  const kinds = ['all', 'text', 'voice', 'stage', 'forum', 'category'];
  const labels = { all: 'chanAll', text: 'chanText', voice: 'chanVoice', stage: 'chanStage', forum: 'chanForum', category: 'chanCategory' };
  $('chan-chips').replaceChildren(...kinds.map((kind) => el('button', {
    class: `chan-chip${calcFilter.kind === kind ? ' active' : ''}`,
    type: 'button',
    onclick: () => { calcFilter.kind = kind; renderChanChips(); renderCalc(); },
  }, i18n.t(labels[kind]))));
}

// ---------- picker dialog ----------
let pickerApply = null;
function openPicker({ title, value, onApply }) {
  $('picker-heading').textContent = title;
  $('picker-sub').textContent = i18n.t('pickerForOw');
  pickerApply = onApply;
  renderPicker(value, '');
  $('picker-search').value = '';
  $('picker-dialog').showModal();
}

function renderPicker(value, query) {
  const body = $('picker-body');
  const q = query.toLowerCase();
  const groups = [];
  for (const group of GROUPS) {
    const perms = PERMISSIONS.filter((p) => p.group === group.key)
      .filter((p) => !q || p.en.toLowerCase().includes(q) || p.ar.includes(q) || p.key.includes(q));
    if (!perms.length) continue;
    groups.push(el('div', { class: 'perm-group' },
      el('h3', {}, i18n.lang === 'ar' ? group.ar : group.en),
      el('div', { class: 'perm-grid' }, perms.map((p) => el('button', {
        class: `perm-item${hasPerms(value, p) ? ' on' : ''}`,
        type: 'button',
        onclick: (e) => {
          value ^= bitOf(p);
          e.currentTarget.classList.toggle('on', hasPerms(value, p));
        },
      },
        el('span', { class: 'pi-name' }, p.key),
        el('span', { class: 'pi-label-ar' }, i18n.lang === 'ar' ? p.ar : p.en),
        el('span', { class: 'pi-bit' }, `1 << ${p.bit}`),
      ))),
    ));
  }
  body.replaceChildren(...groups);
  body._value = () => value;
}

// ---------- simulator ----------
const ROLE_COLORS = ['#f5f2ea', '#b7b7b7', '#8fb8ff', '#ffb3b3', '#b9e6c3', '#e6c9ff'];
let owSeq = 0;

const KIND_LABELS = { text: 'chanText', voice: 'chanVoice', stage: 'chanStage', forum: 'chanForum', announcement: 'chanAnnouncement', category: 'chanCategory' };

function renderSimForm() {
  $('sim-channel').replaceChildren(...Object.keys(KIND_LABELS).map((kind) =>
    el('option', { value: kind, selected: sim.channelKind === kind ? '' : null }, i18n.t(KIND_LABELS[kind]))));
  $('role-count').textContent = String(sim.roles.length);

  $('roles-list').replaceChildren(...sim.roles.map((role) => el('div', { class: 'role-row' },
    el('span', { class: 'role-dot', style: `background:${role.color}` }),
    role.id === '@everyone'
      ? el('span', { class: 'role-name' }, role.name)
      : el('input', { class: 'mono', value: role.name, style: 'max-width:150px;min-height:32px', oninput: (e) => { role.name = e.target.value; renderSimResult(); save(); } }),
    el('span', { class: 'role-meta' }, `${role.perms.toString()} (${PERMISSIONS.filter((p) => hasPerms(role.perms, p)).length})`),
    el('div', { class: 'row-tools' },
      el('button', { class: 'secondary small', type: 'button', onclick: () => openPicker({
        title: `${i18n.t('editPerms')} — ${role.name}`,
        value: role.perms,
        onApply: (v) => { role.perms = v; renderSim(); save(); },
      }) }, i18n.t('editPerms')),
      role.id !== '@everyone' ? el('button', { class: 'secondary small', type: 'button', onclick: () => {
        sim.roles = sim.roles.filter((r) => r.id !== role.id);
        sim.memberRoleIds = sim.memberRoleIds.filter((id) => id !== role.id);
        sim.overwrites = sim.overwrites.filter((o) => o.target !== role.id);
        renderSim(); save();
      } }, i18n.t('deleteRole')) : null,
    ),
  )));

  $('member-roles').replaceChildren(...sim.roles.filter((r) => r.id !== '@everyone').map((role) => {
    const c = el('input', { type: 'checkbox', onchange: () => {
      sim.memberRoleIds = c.checked ? [...sim.memberRoleIds, role.id] : sim.memberRoleIds.filter((id) => id !== role.id);
      renderSimResult(); save();
    } });
    c.checked = sim.memberRoleIds.includes(role.id);
    return el('label', { class: 'toggle' }, c, el('span', {}, role.name));
  }));

  $('ow-list').replaceChildren(...sim.overwrites.map((ow) => {
    const targetName = ow.target === '@everyone' ? i18n.t('owEveryone')
      : ow.target === 'member' ? i18n.t('owMember')
      : (sim.roles.find((r) => r.id === ow.target)?.name || ow.target);
    const allowCount = PERMISSIONS.filter((p) => hasPerms(ow.allow, p)).length;
    const denyCount = PERMISSIONS.filter((p) => hasPerms(ow.deny, p)).length;
    const targetSel = el('select', { class: 'select', style: 'min-height:32px;font-size:12px', onchange: (e) => { ow.target = e.target.value; renderSim(); save(); } },
      el('option', { value: '@everyone', selected: ow.target === '@everyone' ? '' : null }, i18n.t('owEveryone')),
      el('option', { value: 'member', selected: ow.target === 'member' ? '' : null }, i18n.t('owMember')),
      ...sim.roles.filter((r) => r.id !== '@everyone').map((r) => el('option', { value: r.id, selected: ow.target === r.id ? '' : null }, r.name)));
    return el('div', { class: 'ow-row' },
      targetSel,
      el('button', { class: `ow-pill${allowCount ? ' has-allow' : ''}`, type: 'button', onclick: () => openPicker({
        title: `${targetName} — ${i18n.t('allow')}`,
        value: ow.allow,
        onApply: (v) => { ow.allow = v; renderSim(); save(); },
      }) }, `✓ ${i18n.t('allow')} ${allowCount}`),
      el('button', { class: `ow-pill${denyCount ? ' has-deny' : ''}`, type: 'button', onclick: () => openPicker({
        title: `${targetName} — ${i18n.t('deny')}`,
        value: ow.deny,
        onApply: (v) => { ow.deny = v; renderSim(); save(); },
      }) }, `✗ ${i18n.t('deny')} ${denyCount}`),
      el('div', { class: 'row-tools' },
        el('button', { class: 'secondary small', type: 'button', onclick: () => { sim.overwrites = sim.overwrites.filter((o) => o.id !== ow.id); renderSim(); save(); } }, '×'),
      ),
    );
  }));
}

function renderSimResult() {
  const result = resolveChannel({
    roles: sim.roles,
    memberRoleIds: sim.memberRoleIds,
    overwrites: sim.overwrites,
    channelKind: sim.channelKind,
  });
  $('sim-int').textContent = result.perms.toString();
  const applicable = PERMISSIONS.filter((p) => applicableOn(p, sim.channelKind));
  $('sim-status').replaceChildren(...applicable.map((p) => el('div', {
    class: `sim-perm ${hasPerms(result.perms, p) ? 'yes' : 'no'}`,
  }, el('span', { class: 'dot' }), el('span', {}, p.key))));
  $('sim-trace').replaceChildren(...result.steps.map((step) => el('li', { class: step.kind },
    el('div', {}, el('b', {}, `${i18n.lang === 'ar' ? step.ar : step.en}`)),
    el('div', {}, el('span', { class: 'tr-int' }, step.perms.toString())),
  )));
  const granted = applicable.filter((p) => hasPerms(result.perms, p)).length;
  $('sim-status-line').textContent = `✓ ${granted} ${i18n.t('permsGranted')} · ✗ ${applicable.length - granted} ${i18n.t('permsDenied')}`;
}

function renderSim() {
  renderSimForm();
  renderSimResult();
}

// ---------- presets & invite ----------
function renderPresets() {
  $('preset-grid').replaceChildren(...PRESETS.map((preset) => {
    const isDeny = !!preset.deny;
    const value = isDeny ? preset.deny : preset.perms;
    return el('article', { class: 'preset-card' },
      el('h3', {}, i18n.lang === 'ar' ? preset.ar : preset.en),
      el('p', {}, i18n.pick(preset.desc)),
      el('div', { class: 'preset-int' }, `${isDeny ? `${i18n.t('presetDeny')}: ` : ''}${value.toString()}`),
      el('div', { class: 'preset-actions' },
        !isDeny ? el('button', { class: 'secondary small', type: 'button', onclick: () => { calcValue = preset.perms; setPane('calc'); renderCalc(); renderSnippet(); renderInvite(); save(); } }, i18n.t('presetUse')) : null,
        el('button', { class: 'secondary small', type: 'button', onclick: async (e) => { await copyText(value.toString(), e.currentTarget, i18n.t('copied')); } }, i18n.t('presetCopy')),
      ),
    );
  }));
}

function renderInvite() {
  const clientId = $('inv-client').value.trim();
  $('inv-url').textContent = /^\d{5,25}$/.test(clientId)
    ? inviteUrl(clientId, calcValue, $('inv-guild').value)
    : i18n.t('invEmpty');
}

function renderSnippet() {
  const set = PERMISSIONS.filter((p) => hasPerms(calcValue, p));
  const flagName = (key) => key.split('_').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
  $('snippet-output').textContent = snipTab === 'js'
    ? `const { PermissionsBitField, PermissionFlagsBits } = require('discord.js');\n\nconst perms = new PermissionsBitField(${calcValue}n);\nperms.has(PermissionFlagsBits.ManageChannels); // true/false\n\n// Same set, built from flags:\nconst same = new PermissionsBitField([${set.slice(0, 12).map((p) => `\n  PermissionFlagsBits.${flagName(p.key)},`).join('')}${set.length > 12 ? `\n  // …and ${set.length - 12} more` : ''}\n]);`
    : `import discord\n\nperms = discord.Permissions(${calcValue})\nperms.manage_channels  # True/False\n\n# Same set, built from keyword arguments:\nsame = discord.Permissions(\n${set.slice(0, 14).map((p) => `    ${p.key}=True,`).join('\n')}${set.length > 14 ? `\n    # …and ${set.length - 14} more` : ''}\n)`;
  document.querySelectorAll('[data-snip]').forEach((tab) => tab.classList.toggle('active', tab.dataset.snip === snipTab));
}

// ---------- wiring ----------
function wire() {
  document.querySelectorAll('.header-inner .tab').forEach((tab) => {
    tab.addEventListener('click', () => setPane(tab.dataset.pane));
  });
  $('perm-search').addEventListener('input', (e) => { calcFilter.search = e.target.value; renderCalc(); });
  $('perm-decode').addEventListener('input', (e) => {
    const decoded = decodeInteger(e.target.value);
    if (decoded != null) { calcValue = decoded; renderCalc(); renderSnippet(); save(); }
  });
  $('btn-clear').addEventListener('click', () => { calcValue = 0n; $('perm-decode').value = ''; renderCalc(); renderSnippet(); save(); });
  $('btn-copy-int').addEventListener('click', () => copyText(calcValue.toString(), $('btn-copy-int'), i18n.t('copied')));
  $('btn-copy-hex').addEventListener('click', () => copyText(`0x${calcValue.toString(16).toUpperCase()}`, $('btn-copy-hex'), i18n.t('copied')));

  $('sim-channel').addEventListener('change', (e) => { sim.channelKind = e.target.value; renderSim(); save(); });
  $('btn-add-role').addEventListener('click', () => {
    const role = {
      id: `role-${Date.now().toString(36)}`,
      name: `${i18n.lang === 'ar' ? 'رتبة' : 'Role'} ${sim.roles.length}`,
      color: ROLE_COLORS[sim.roles.length % ROLE_COLORS.length],
      perms: 0n,
    };
    sim.roles.push(role);
    sim.memberRoleIds.push(role.id);
    renderSim(); save();
  });
  $('btn-add-ow').addEventListener('click', () => {
    sim.overwrites.push({ id: `ow-${(owSeq += 1)}${Date.now().toString(36)}`, target: '@everyone', allow: 0n, deny: 0n });
    renderSim(); save();
  });
  // overwrite target is chosen by cycling when clicked with alt? Use double-click? Simpler: long-press? — use a select on the row.
  $('picker-close').addEventListener('click', () => $('picker-dialog').close());
  $('picker-done').addEventListener('click', () => {
    if (pickerApply) pickerApply($('picker-body')._value());
    $('picker-dialog').close();
  });
  $('picker-search').addEventListener('input', (e) => renderPicker($('picker-body')._value ? $('picker-body')._value() : 0n, e.target.value));

  $('inv-client').addEventListener('input', renderInvite);
  $('inv-guild').addEventListener('input', renderInvite);
  $('btn-copy-inv').addEventListener('click', () => copyText($('inv-url').textContent, $('btn-copy-inv'), i18n.t('copied')));
  document.querySelectorAll('[data-snip]').forEach((tab) => tab.addEventListener('click', () => { snipTab = tab.dataset.snip; renderSnippet(); }));
  $('btn-copy-snippet').addEventListener('click', () => copyText($('snippet-output').textContent, $('btn-copy-snippet'), i18n.t('copied')));
}

function renderAll() {
  i18n.apply();
  setPane(pane);
  renderChanChips();
  renderCalc();
  renderSim();
  renderPresets();
  renderInvite();
  renderSnippet();
}

load();
const routeParams = new URLSearchParams(location.search);
const roleBits = routeParams.get('perms');
if (roleBits && /^\d{1,20}$/.test(roleBits)) {
  const decoded = decodeInteger(roleBits);
  if (decoded != null) { calcValue=decoded; $('perm-decode').value=roleBits; }
}
const wantedPane = routeParams.get('pane');
if (['calc', 'sim', 'presets'].includes(wantedPane)) pane = wantedPane;
wireLangButton(i18n);
i18n.onChange(renderAll);
wire();
renderAll();

if (new URLSearchParams(location.search).has('selftest')) {
  import('./selftest.js').then((m) => m.runSelfTest());
}
