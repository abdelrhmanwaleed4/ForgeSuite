// app.js — CommandForge Studio UI.
import { createI18n, wireLangButton, el, copyText, download } from '../../shared/js/ui.js';
import {
  OPTION_TYPES, CHANNEL_TYPES, LIMITS, newOption, newCommand, newProject,
  isBranch, validateProject, projectToJson, projectFromJson, commandSignatures,
} from './model.js';
import { toApiJsonString, toDiscordJs, toDiscordPy, toRegisterJs, toRegisterPy } from './codegen.js';
import { TEMPLATES, TEMPLATE_GROUPS } from './templates.js';

const STRINGS = {
  en: {
    suiteHub: 'Suite', workspace: 'Workspace', tabComposer: 'Command composer',
    identityCaption: 'Design Discord slash commands visually. No login, no token — everything stays in your browser.',
    importJson: 'Import JSON', browseTemplates: 'Browse templates',
    preview: 'Live preview', live: 'LIVE', previewChannel: 'support', editJump: 'Edit ↓',
    code: 'Ready-to-copy code', tabRegJs: 'Register (JS)', tabRegPy: 'Register (PY)',
    downloadFile: 'Download file', copy: 'Copy', copied: 'Copied!',
    editHeading: 'Command editor', commands: 'Commands', addCommand: 'New command',
    cmdName: 'Command name', cmdDesc: 'Description', descPlaceholder: 'What does this command do?',
    options: 'Options', addOption: 'Add option', addSub: 'Add subcommand / group',
    detailTitle: 'Command settings', fPerms: 'Default member permissions (integer)',
    buildInPerm: 'Build it in PermForge ↗',
    ctxGuild: 'Usable in servers', ctxDm: 'Usable in bot DMs', ctxPrivate: 'Usable in group DMs',
    fNsfw: 'Age-restricted (NSFW) command',
    replyTitle: 'Sample bot reply (embed)', replyHint: 'This is the reply shown in the preview. Design it visually in EmbedForge, paste its API JSON here — or edit the fields directly.',
    rTitle: 'Embed title', rDesc: 'Embed text', rColor: 'Color', rFooter: 'Footer',
    rImport: 'Paste EmbedForge JSON', rClear: 'Remove reply', openEmbed: 'Open EmbedForge ↗',
    exportJson: 'Export project JSON',
    templates: 'Command templates', templateSearch: 'Search templates…', cancel: 'Cancel', importApply: 'Import',
    importHint: 'Paste a CommandForge project, a Discord API command array, or a single command object.',
    suiteLabel: 'FORGE SUITE', permCopy: 'Check exactly which permissions your new commands need before deploying.', openPerm: 'Open PermForge',
    embedCopy: 'Design the embed your command replies with, with a live Discord preview.', openEmbedCard: 'Open EmbedForge',
    footerPrivacy: 'Runs locally. Nothing is uploaded.', backHub: 'Suite home',
    optName: 'Option name', optDesc: 'Description', optType: 'Type', required: 'Required',
    choices: 'Choices', addChoice: 'Add choice', choiceName: 'Shown name', choiceValue: 'Value',
    limits: 'Limits', minLen: 'Min length', maxLen: 'Max length', minVal: 'Min value', maxVal: 'Max value',
    autocomplete: 'Autocomplete', chanTypes: 'Allowed channel types',
    asSub: 'Subcommand', asGroup: 'Group of subcommands', backToCmd: 'Command',
    usedCmd: 'used', botName: 'FVox', todayAt: 'Today at 9:30 PM',
    noReply: 'No sample reply yet — add one below to see how the answer looks.',
    signatures: 'usage patterns', deleteCmd: 'Delete', moveUp: 'Up', moveDown: 'Down',
    statusOk: 'Ready to register', statusIssues: 'needs attention',
    optionSingular: 'option', optionPlural: 'options', addTemplate: 'Add',
    emptyCmdName: 'untitled',
  },
  ar: {
    suiteHub: 'المجموعة', workspace: 'مساحة العمل', tabComposer: 'مصمّم الأوامر',
    identityCaption: 'صمّم أوامر سلاش ديسكورد بالشكل. من غير تسجيل دخول ولا توكن — كل حاجة تفضل على جهازك.',
    importJson: 'استيراد JSON', browseTemplates: 'تصفّح القوالب',
    preview: 'معاينة حية', live: 'مباشر', previewChannel: 'الدعم', editJump: 'عدّل ↓',
    code: 'كود جاهز للنسخ', tabRegJs: 'تسجيل (JS)', tabRegPy: 'تسجيل (PY)',
    downloadFile: 'حمّل الملف', copy: 'انسخ', copied: 'اتنسخ!',
    editHeading: 'محرّر الأوامر', commands: 'الأوامر', addCommand: 'أمر جديد',
    cmdName: 'اسم الأمر', cmdDesc: 'الوصف', descPlaceholder: 'الأمر ده بيعمل إيه؟',
    options: 'الخيارات', addOption: 'ضيف خيار', addSub: 'ضيف أمر فرعي / مجموعة',
    detailTitle: 'إعدادات الأمر', fPerms: 'الصلاحيات الافتراضية (رقم)',
    buildInPerm: 'ابنيه في بيرم فورج ↗',
    ctxGuild: 'يشتغل في السيرفرات', ctxDm: 'يشتغل في خاص البوت', ctxPrivate: 'يشتغل في الجروبات',
    fNsfw: 'أمر مقيّد بالعمر (NSFW)',
    replyTitle: 'رد البوت التجريبي (إيمبيد)', replyHint: 'ده الرد اللي بيظهر في المعاينة. صمّمه في إيمبيد فورج والصق JSON بتاعه هنا — أو عدّل الخانات مباشرة.',
    rTitle: 'عنوان الإيمبيد', rDesc: 'نص الإيمبيد', rColor: 'اللون', rFooter: 'الفوتر',
    rImport: 'الصق JSON من إيمبيد فورج', rClear: 'امسح الرد', openEmbed: 'افتح إيمبيد فورج ↗',
    exportJson: 'صدّر المشروع JSON',
    templates: 'قوالب الأوامر', templateSearch: 'دوّر في القوالب…', cancel: 'إلغاء', importApply: 'استيراد',
    importHint: 'الصق مشروع CommandForge، أو مصفوفة أوامر بصيغة Discord API، أو أمر واحد.',
    suiteLabel: 'FORGE SUITE', permCopy: 'راجع الصلاحيات اللي أوامرك محتاجاها بالظبط قبل التشغيل.', openPerm: 'افتح بيرم فورج',
    embedCopy: 'صمّم الإيمبيد اللي الأمر بيرد بيه، مع معاينة حية بشكل ديسكورد.', openEmbedCard: 'افتح إيمبيد فورج',
    footerPrivacy: 'يشتغل محليًا. لا يتم رفع أي شيء.', backHub: 'صفحة المجموعة',
    optName: 'اسم الخيار', optDesc: 'الوصف', optType: 'النوع', required: 'مطلوب',
    choices: 'الاختيارات', addChoice: 'ضيف اختيار', choiceName: 'الاسم الظاهر', choiceValue: 'القيمة',
    limits: 'الحدود', minLen: 'أقل طول', maxLen: 'أقصى طول', minVal: 'أقل قيمة', maxVal: 'أقصى قيمة',
    autocomplete: 'إكمال تلقائي', chanTypes: 'أنواع الرومات المسموحة',
    asSub: 'أمر فرعي', asGroup: 'مجموعة أوامر', backToCmd: 'الأمر',
    usedCmd: 'استخدم', botName: 'FVox', todayAt: 'اليوم 9:30 م',
    noReply: 'لسه مفيش رد تجريبي — ضيف واحد تحت عشان تشوف شكل الإجابة.',
    signatures: 'أنماط استخدام', deleteCmd: 'امسح', moveUp: 'فوق', moveDown: 'تحت',
    statusOk: 'جاهز للتسجيل', statusIssues: 'محتاج مراجعة',
    optionSingular: 'خيار', optionPlural: 'خيارات', addTemplate: 'ضيف',
    emptyCmdName: 'بدون-اسم',
  },
};

const i18n = createI18n(STRINGS);
const $ = (id) => document.getElementById(id);
const STORE_KEY = 'commandforge-project-v1';

let project = loadProject();
let selectedId = project.commands[0]?.id;
let nodePath = [];           // ids of branch nodes from the command into the tree
let codeTab = 'js';
const expanded = new Set();

function loadProject() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return projectFromJson(raw);
  } catch { /* corrupted store: start fresh */ }
  const starter = newProject();
  const ticket = TEMPLATES[0].build();
  starter.commands = [ticket];
  return starter;
}
function save() { localStorage.setItem(STORE_KEY, projectToJson(project)); }

function selectedCommand() {
  return project.commands.find((c) => c.id === selectedId) || project.commands[0];
}
function nodeAtPath(cmd) {
  let node = { options: cmd.options, node: null };
  let list = cmd.options;
  let current = null;
  for (const id of nodePath) {
    current = list.find((o) => o.id === id);
    if (!current) { nodePath = []; return { list: cmd.options, node: null }; }
    list = current.options;
  }
  return { list, node: current };
}

// ---------- rendering ----------
function esc(s) { return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

function renderEmbedHtml(embed) {
  if (!embed) return '';
  const color = /^#[0-9a-fA-F]{6}$/.test(embed.color || '') ? embed.color : '#5865F2';
  let html = `<div class="embed" style="border-inline-start-color:${esc(color)}">`;
  if (embed.title) html += `<div class="embed-title">${esc(embed.title)}</div>`;
  if (embed.description) html += `<div class="embed-desc" dir="auto">${esc(embed.description).replace(/\n/g, '<br>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')}</div>`;
  if (embed.fields?.length) {
    html += '<div class="embed-fields">';
    for (const f of embed.fields) {
      html += `<div class="embed-field${f.inline ? ' inline' : ''}"><div class="embed-field-name" dir="auto">${esc(f.name)}</div><div class="embed-field-value" dir="auto">${esc(f.value)}</div></div>`;
    }
    html += '</div>';
  }
  if (embed.footer) html += `<div class="embed-footer" dir="auto">${esc(embed.footer)}</div>`;
  return html + '</div>';
}

function avatarHtml(letter) {
  return `<div class="avatar" aria-hidden="true"><span>${esc(letter)}</span></div>`;
}

function renderPreview() {
  const cmd = selectedCommand();
  const box = $('preview');
  if (!cmd) { box.innerHTML = ''; return; }

  // slash menu: every command in the project, selected one highlighted
  const menu = [`<div class="slash-menu"><div class="sm-head">${esc(i18n.t('tabComposer'))}</div>`];
  for (const c of project.commands.slice(0, 8)) {
    menu.push(`<div class="slash-cmd${c.id === cmd.id ? ' active' : ''}"><span class="sc-name">/${esc(c.name || i18n.t('emptyCmdName'))}</span><span class="sc-desc" dir="auto">${esc(c.description)}</span></div>`);
  }
  menu.push('</div>');

  // signature for the current path
  const { node } = nodeAtPath(cmd);
  let leaves = node ? (node.type === 2 ? [] : node.options.filter((o) => !isBranch(o))) : (cmd.options.some(isBranch) ? [] : cmd.options);
  if (!leaves.length && !node) {
    // Show the first subcommand's options so the signature is never bare.
    const firstSub = cmd.options.find((o) => o.type === 1) || cmd.options.find((o) => o.type === 2)?.options[0];
    if (firstSub) leaves = firstSub.options.filter((o) => !isBranch(o));
  }
  const pathNames = nodePath.map((id) => {
    let list = cmd.options; let found = null;
    for (const pid of nodePath.slice(0, nodePath.indexOf(id) + 1)) {
      found = list.find((o) => o.id === pid); if (found) list = found.options;
    }
    return found?.name || '';
  }).filter(Boolean);
  const sig = [`<span class="sig-cmd">/${esc([cmd.name || '…', ...pathNames].join(' '))}</span>`];
  for (const o of leaves) {
    sig.push(`<span class="sig-opt${o.required ? ' req' : ''}">${esc(o.name || '?')}: <span class="sig-type">${esc((OPTION_TYPES[o.type] || {}).en || '?')}</span></span>`);
  }
  const signature = `<div class="slash-signature">${sig.join('')}</div>`;

  // usage message + bot reply
  const sigText = commandSignatures(cmd)[0] || `/${cmd.name}`;
  const usage = `<div class="msg"><div class="msg-row">${avatarHtml('ع')}<div class="msg-body"><div class="msg-head"><span class="msg-author">Abdelrhman</span><span class="msg-time">${esc(i18n.t('todayAt'))}</span></div><div class="msg-used"><b>Abdelrhman</b> ${esc(i18n.t('usedCmd'))} <b>${esc(sigText)}</b></div></div></div></div>`;
  const reply = cmd.reply
    ? renderEmbedHtml(cmd.reply)
    : `<div class="embed" style="border-inline-start-color:#5865F2"><div class="embed-desc" dir="auto">${esc(i18n.t('noReply'))}</div></div>`;
  const botMsg = `<div class="msg"><div class="msg-row">${avatarHtml('F')}<div class="msg-body"><div class="msg-head"><span class="msg-author">${esc(i18n.t('botName'))}</span><span class="bot-tag">BOT</span><span class="msg-time">${esc(i18n.t('todayAt'))}</span></div><div class="msg-content">${reply}</div></div></div></div>`;
  box.innerHTML = menu.join('') + signature + usage + botMsg;
}

const CODE_FILES = {
  js: { name: 'commands.js', type: 'text/javascript', make: () => toDiscordJs(project) },
  py: { name: 'commands.py', type: 'text/x-python', make: () => toDiscordPy(project) },
  json: { name: 'commands.json', type: 'application/json', make: () => toApiJsonString(project) },
  regjs: { name: 'register.js', type: 'text/javascript', make: () => toRegisterJs(project) },
  regpy: { name: 'register-notes.py', type: 'text/x-python', make: () => toRegisterPy() },
};

function renderCode() {
  $('code-output').textContent = CODE_FILES[codeTab].make();
  document.querySelectorAll('.code-tabs .tab').forEach((tab) => {
    const on = tab.dataset.code === codeTab;
    tab.classList.toggle('active', on);
    tab.setAttribute('aria-pressed', String(on));
  });
}

function renderWarnings() {
  const issues = validateProject(project);
  const box = $('warnings');
  box.innerHTML = issues.length
    ? `<ul>${issues.slice(0, 8).map((i) => `<li><b>${esc(i.path)}</b> — ${esc(i18n.lang === 'ar' ? i.ar : i.en)}</li>`).join('')}${issues.length > 8 ? `<li>+${issues.length - 8}</li>` : ''}</ul>`
    : '';
  $('preview-status').textContent = issues.length ? `⚠ ${issues.length} ${i18n.t('statusIssues')}` : `✓ ${i18n.t('statusOk')}`;
}

function renderChips() {
  const wrap = $('cmd-chips');
  wrap.replaceChildren(...project.commands.map((cmd) => {
    const chip = el('button', { class: `cmd-chip${cmd.id === selectedId ? ' active' : ''}`, type: 'button', onclick: () => { selectedId = cmd.id; nodePath = []; renderAll(); } },
      `/${cmd.name || i18n.t('emptyCmdName')}`);
    if (project.commands.length > 1) {
      chip.append(' ', el('span', { class: 'chip-del', role: 'button', title: i18n.t('deleteCmd'), onclick: (ev) => {
        ev.stopPropagation();
        project.commands = project.commands.filter((c) => c.id !== cmd.id);
        if (selectedId === cmd.id) selectedId = project.commands[0]?.id;
        nodePath = [];
        renderAll();
      } }, '×'));
    }
    return chip;
  }), el('button', { class: 'cmd-chip add', type: 'button', onclick: () => {
    const cmd = newCommand();
    project.commands.push(cmd);
    selectedId = cmd.id;
    nodePath = [];
    renderAll();
    $('f-name').focus();
  } }, '＋ ' + i18n.t('addCommand')));
}

function renderCommandFields() {
  const cmd = selectedCommand();
  if (!cmd) return;
  $('f-name').value = cmd.name;
  $('f-description').value = cmd.description;
  $('count-name').textContent = `${cmd.name.length}/${LIMITS.name}`;
  $('count-description').textContent = `${cmd.description.length}/${LIMITS.description}`;
  $('f-perms').value = cmd.defaultMemberPermissions;
  $('ctx-guild').checked = cmd.contexts.includes(0);
  $('ctx-dm').checked = cmd.contexts.includes(1);
  $('ctx-private').checked = cmd.contexts.includes(2);
  $('f-nsfw').checked = !!cmd.nsfw;
  const reply = cmd.reply;
  $('r-title').value = reply?.title ?? '';
  $('r-description').value = reply?.description ?? '';
  $('r-footer').value = reply?.footer ?? '';
  const color = reply?.color && /^#[0-9a-fA-F]{6}$/.test(reply.color) ? reply.color : '#F5F2EA';
  $('r-color').value = color;
  $('r-color-hex').value = color;
  $('toolbar-context').textContent = `/${cmd.name || i18n.t('emptyCmdName')} — ${commandSignatures(cmd).length} ${i18n.t('signatures')}`;
}

function renderSubNav() {
  const cmd = selectedCommand();
  const nav = $('sub-nav');
  const { node } = nodeAtPath(cmd);
  const parts = [el('button', { class: 'crumb', type: 'button', onclick: () => { nodePath = []; renderAll(); } }, `/${cmd.name || i18n.t('emptyCmdName')}`)];
  nodePath.forEach((id, idx) => {
    let list = cmd.options; let found = null;
    for (const pid of nodePath.slice(0, idx + 1)) { found = list.find((o) => o.id === pid); if (found) list = found.options; }
    parts.push(el('span', { class: 'sep' }, '›'));
    parts.push(idx === nodePath.length - 1
      ? el('span', { class: 'crumb', style: 'color:var(--ink)' }, found?.name || '?')
      : el('button', { class: 'crumb', type: 'button', onclick: () => { nodePath = nodePath.slice(0, idx + 1); renderAll(); } }, found?.name || '?'));
  });
  nav.replaceChildren(...parts);
  $('options-heading').textContent = node ? (node.type === 2 ? i18n.t('options') : i18n.t('options')) : i18n.t('options');
  $('btn-add-sub').hidden = !!(node && node.type === 1);
}

function renderOptions() {
  const cmd = selectedCommand();
  const { list, node } = nodeAtPath(cmd);
  const wrap = $('options-list');
  const rows = [];
  list.forEach((opt, index) => {
    const typeInfo = OPTION_TYPES[opt.type] || {};
    const row = el('div', { class: 'opt-row', dataset: { id: opt.id } });
    const head = el('div', { class: 'opt-head' },
      el('span', { class: 'opt-name' }, opt.name || '?'),
      el('span', { class: 'opt-type' }, i18n.lang === 'ar' ? typeInfo.ar : typeInfo.en),
      opt.required && !isBranch(opt) ? el('span', { class: 'req-dot' }, i18n.t('required')) : null,
      el('div', { class: 'opt-tools' },
        isBranch(opt) ? el('button', { class: 'secondary small', type: 'button', onclick: () => { nodePath = [...nodePath, opt.id]; renderAll(); } }, '›') : null,
        el('button', { class: 'secondary small', type: 'button', title: i18n.t('moveUp'), disabled: index === 0 ? '' : null, onclick: () => { [list[index - 1], list[index]] = [list[index], list[index - 1]]; renderAll(); } }, '↑'),
        el('button', { class: 'secondary small', type: 'button', title: i18n.t('moveDown'), disabled: index === list.length - 1 ? '' : null, onclick: () => { [list[index + 1], list[index]] = [list[index], list[index + 1]]; renderAll(); } }, '↓'),
        el('button', { class: 'secondary small', type: 'button', title: i18n.t('deleteCmd'), onclick: () => { list.splice(index, 1); renderAll(); } }, '×'),
        el('button', { class: 'secondary small', type: 'button', onclick: () => { expanded.has(opt.id) ? expanded.delete(opt.id) : expanded.add(opt.id); renderAll(); } }, expanded.has(opt.id) ? '▾' : '▸'),
      ),
    );
    row.append(head);
    if (expanded.has(opt.id) && !isBranch(opt)) row.append(optionEditor(opt));
    if (expanded.has(opt.id) && isBranch(opt)) row.append(branchEditor(opt));
    rows.push(row);
  });
  wrap.replaceChildren(...rows);
}

function field(labelText, input) {
  return el('div', {}, el('label', {}, labelText), input);
}

function optionEditor(opt) {
  const body = el('div', { class: 'opt-body grid-2' });
  body.append(
    field(i18n.t('optName'), el('input', { class: 'mono', dir: 'ltr', value: opt.name, oninput: (e) => { opt.name = e.target.value; const row = e.target.closest('.opt-row'); const n = row && row.querySelector('.opt-name'); if (n) n.textContent = opt.name || '?'; lightRender(); } })),
    field(i18n.t('optDesc'), el('input', { dir: 'auto', value: opt.description, oninput: (e) => { opt.description = e.target.value; lightRender(); } })),
    field(i18n.t('optType'), (() => {
      const sel = el('select', { class: 'select', onchange: (e) => { opt.type = Number(e.target.value); renderAll(); } });
      for (const [id, info] of Object.entries(OPTION_TYPES)) {
        if (id === '1' || id === '2') continue;
        sel.append(el('option', { value: id, selected: String(opt.type) === id ? '' : null }, i18n.lang === 'ar' ? info.ar : info.en));
      }
      return sel;
    })()),
    el('label', { class: 'toggle', style: 'align-self:end' }, (() => { const c = el('input', { type: 'checkbox', onchange: (e) => { opt.required = e.target.checked; renderAll(); } }); c.checked = !!opt.required; return c; })(), el('span', {}, i18n.t('required'))),
  );
  if ([3, 4, 10].includes(opt.type)) {
    body.append(el('label', { class: 'toggle' }, (() => { const c = el('input', { type: 'checkbox', onchange: (e) => { opt.autocomplete = e.target.checked; renderAll(); } }); c.checked = !!opt.autocomplete; return c; })(), el('span', {}, i18n.t('autocomplete'))));
  }
  if (opt.type === 3) {
    body.append(
      field(i18n.t('minLen'), numInput(opt.minLength, (v) => { opt.minLength = v; })),
      field(i18n.t('maxLen'), numInput(opt.maxLength, (v) => { opt.maxLength = v; })),
    );
  }
  if (opt.type === 4 || opt.type === 10) {
    body.append(
      field(i18n.t('minVal'), numInput(opt.minValue, (v) => { opt.minValue = v; })),
      field(i18n.t('maxVal'), numInput(opt.maxValue, (v) => { opt.maxValue = v; })),
    );
  }
  if (opt.type === 7) {
    const box = el('div', { class: 'check-grid' });
    box.append(el('label', {}, i18n.t('chanTypes')));
    for (const ct of CHANNEL_TYPES) {
      const c = el('input', { type: 'checkbox', onchange: () => {
        opt.channelTypes = c.checked ? [...opt.channelTypes, ct.id] : opt.channelTypes.filter((x) => x !== ct.id);
        renderAll();
      } });
      c.checked = opt.channelTypes.includes(ct.id);
      box.append(el('label', { class: 'toggle' }, c, el('span', {}, i18n.lang === 'ar' ? ct.ar : ct.en)));
    }
    body.append(box);
  }
  if ([3, 4, 10].includes(opt.type) && !opt.autocomplete) {
    const choicesBox = el('div', { style: 'grid-column: 1 / -1' });
    choicesBox.append(el('div', { class: 'field-head' }, el('h3', {}, i18n.t('choices')), el('button', { class: 'secondary small', type: 'button', onclick: () => { opt.choices.push({ name: '', value: '' }); renderAll(); } }, i18n.t('addChoice'))));
    opt.choices.forEach((choice, ci) => {
      choicesBox.append(el('div', { class: 'choice-row' },
        el('input', { dir: 'auto', placeholder: i18n.t('choiceName'), value: choice.name, oninput: (e) => { choice.name = e.target.value; lightRender(); } }),
        el('input', { class: 'mono', dir: 'ltr', placeholder: i18n.t('choiceValue'), value: choice.value, oninput: (e) => { choice.value = e.target.value; lightRender(); } }),
        el('button', { class: 'secondary small', type: 'button', onclick: () => { opt.choices.splice(ci, 1); renderAll(); } }, '×'),
      ));
    });
    body.append(choicesBox);
  }
  return body;
}

function branchEditor(opt) {
  const body = el('div', { class: 'opt-body grid-2' });
  body.append(
    field(i18n.t('optName'), el('input', { class: 'mono', dir: 'ltr', value: opt.name, oninput: (e) => { opt.name = e.target.value; const row = e.target.closest('.opt-row'); const n = row && row.querySelector('.opt-name'); if (n) n.textContent = opt.name || '?'; lightRender(); } })),
    field(i18n.t('optDesc'), el('input', { dir: 'auto', value: opt.description, oninput: (e) => { opt.description = e.target.value; lightRender(); } })),
  );
  return body;
}

function numInput(value, set) {
  return el('input', { class: 'mono', dir: 'ltr', inputmode: 'numeric', value: value ?? '', oninput: (e) => {
    const v = e.target.value.trim();
    set(v === '' ? null : Number(v));
    lightRender();
  } });
}

// ---------- templates ----------
function renderTemplates() {
  const query = $('template-search').value.trim().toLowerCase();
  const list = $('template-list');
  const groups = [];
  for (const group of TEMPLATE_GROUPS) {
    const items = TEMPLATES.filter((t) => t.group === group.key).filter((t) =>
      !query || t.names.en.toLowerCase().includes(query) || t.names.ar.includes(query) || t.key.includes(query));
    if (!items.length) continue;
    groups.push(el('h3', { class: 'library-group' }, i18n.lang === 'ar' ? group.ar : group.en));
    for (const t of items) {
      groups.push(el('button', { class: 'template-card', type: 'button', onclick: () => {
        const built = t.build();
        project.commands.push(built);
        selectedId = built.id;
        nodePath = [];
        $('template-dialog').close();
        renderAll();
      } },
        el('span', { class: 'template-name' }, i18n.pick(t.names)),
        el('span', { class: 'template-blurb' }, i18n.pick(t.blurb)),
        el('span', { class: 'template-apply' }, `＋ ${i18n.t('addTemplate')}`),
      ));
    }
  }
  $('library-count').textContent = `${TEMPLATES.length}`;
  list.replaceChildren(...groups);
}

// ---------- import / export ----------
function wireDialogs() {
  $('template-open').addEventListener('click', () => { renderTemplates(); $('template-dialog').showModal(); });
  $('template-close').addEventListener('click', () => $('template-dialog').close());
  $('template-search').addEventListener('input', renderTemplates);

  let importMode = 'project';
  $('import-open').addEventListener('click', () => { importMode = 'project'; $('import-text').value = ''; $('import-error').hidden = true; $('import-dialog').showModal(); });
  $('r-import').addEventListener('click', () => { importMode = 'reply'; $('import-text').value = ''; $('import-error').hidden = true; $('import-dialog').showModal(); });
  $('import-close').addEventListener('click', () => $('import-dialog').close());
  $('import-form').addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      if (importMode === 'project') {
        project = projectFromJson($('import-text').value);
        selectedId = project.commands[0]?.id;
        nodePath = [];
      } else {
        const data = JSON.parse($('import-text').value);
        const embed = Array.isArray(data?.embeds) ? data.embeds[0] : data;
        if (!embed || typeof embed !== 'object' || (!embed.title && !embed.description)) throw new Error('no embed');
        selectedCommand().reply = {
          title: embed.title ?? '',
          description: embed.description ?? '',
          color: typeof embed.color === 'number' ? `#${embed.color.toString(16).padStart(6, '0')}` : (embed.color || '#F5F2EA'),
          footer: embed.footer?.text ?? (typeof embed.footer === 'string' ? embed.footer : ''),
          fields: (embed.fields ?? []).map((f) => ({ name: String(f.name ?? ''), value: String(f.value ?? ''), inline: !!f.inline })),
        };
        $('reply-card').open = true;
      }
      $('import-dialog').close();
      renderAll();
    } catch (err) {
      $('import-error').textContent = String(err.message || err);
      $('import-error').hidden = false;
    }
  });
}

function wireStatic() {
  $('btn-add-command').addEventListener('click', () => {
    const cmd = newCommand();
    project.commands.push(cmd);
    selectedId = cmd.id;
    nodePath = [];
    renderAll();
  });
  $('f-name').addEventListener('input', (e) => { selectedCommand().name = e.target.value; lightRender(); });
  $('f-description').addEventListener('input', (e) => { selectedCommand().description = e.target.value; lightRender(); });
  $('f-perms').addEventListener('input', (e) => { selectedCommand().defaultMemberPermissions = e.target.value; lightRender(); });
  $('f-nsfw').addEventListener('change', (e) => { selectedCommand().nsfw = e.target.checked; renderAll(); });
  const ctxWire = (id, bit) => $(id).addEventListener('change', () => {
    const cmd = selectedCommand();
    const set = new Set(cmd.contexts);
    if ($(id).checked) set.add(bit); else set.delete(bit);
    cmd.contexts = set.size ? [...set].sort() : [0];
    renderAll();
  });
  ctxWire('ctx-guild', 0); ctxWire('ctx-dm', 1); ctxWire('ctx-private', 2);

  $('btn-add-option').addEventListener('click', () => {
    const { list, node } = nodeAtPath(selectedCommand());
    if (node && node.type === 2) {
      const sub = { ...newOption(1), name: 'sub', description: 'Subcommand' };
      node.options.push(sub);
      nodePath = [...nodePath, sub.id];
    } else {
      const opt = newOption(3);
      list.push(opt);
      expanded.add(opt.id);
    }
    renderAll();
  });
  $('btn-add-sub').addEventListener('click', () => {
    const cmd = selectedCommand();
    const { list, node } = nodeAtPath(cmd);
    const target = node ? node.options : list;
    const sub = { ...newOption(1), name: 'sub', description: 'Subcommand' };
    target.push(sub);
    if (!node) nodePath = [sub.id];
    renderAll();
  });

  // reply embed fields
  const ensureReply = () => { const cmd = selectedCommand(); if (!cmd.reply) cmd.reply = { title: '', description: '', color: '#F5F2EA', footer: '', fields: [] }; return cmd.reply; };
  $('r-title').addEventListener('input', (e) => { ensureReply().title = e.target.value; lightRender(); });
  $('r-description').addEventListener('input', (e) => { ensureReply().description = e.target.value; lightRender(); });
  $('r-footer').addEventListener('input', (e) => { ensureReply().footer = e.target.value; lightRender(); });
  $('r-color').addEventListener('input', (e) => { ensureReply().color = e.target.value; lightRender(); });
  $('r-color-hex').addEventListener('input', (e) => { ensureReply().color = e.target.value; lightRender(); });
  $('r-clear').addEventListener('click', () => { selectedCommand().reply = null; renderAll(); });

  $('btn-export-json').addEventListener('click', () => download('commandforge-project.json', projectToJson(project)));
  $('btn-copy').addEventListener('click', async () => { await copyText($('code-output').textContent, $('btn-copy'), i18n.t('copied')); });
  $('download-code').addEventListener('click', () => { const f = CODE_FILES[codeTab]; download(f.name, f.make(), f.type); });
  document.querySelectorAll('.code-tabs .tab').forEach((tab) => {
    tab.addEventListener('click', () => { codeTab = tab.dataset.code; renderCode(); });
  });
}

// Light refresh for keystrokes: never rebuilds the element being typed in.
function lightRender() {
  renderChips();
  renderSubNav();
  renderPreview();
  renderCode();
  renderWarnings();
  const cmd = selectedCommand();
  if (cmd) {
    $("count-name").textContent = `${cmd.name.length}/${LIMITS.name}`;
    $("count-description").textContent = `${cmd.description.length}/${LIMITS.description}`;
  }
  save();
}

function renderAll() {
  i18n.apply();
  renderChips();
  renderCommandFields();
  renderSubNav();
  renderOptions();
  renderPreview();
  renderCode();
  renderWarnings();
  save();
}

wireLangButton(i18n);
i18n.onChange(() => renderAll());
wireStatic();
wireDialogs();
if (selectedCommand()?.options[0]) expanded.add(selectedCommand().options[0].id);
renderAll();

if (new URLSearchParams(location.search).has('selftest')) {
  import('./selftest.js').then((m) => m.runSelfTest({ get project() { return project; }, i18n }));
}
