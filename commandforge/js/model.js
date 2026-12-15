// model.js — CommandForge command model, factories and Discord rule validation. Pure module.

export const OPTION_TYPES = {
  1: { key: 'subcommand', en: 'Subcommand', ar: 'أمر فرعي' },
  2: { key: 'group', en: 'Subcommand group', ar: 'مجموعة أوامر' },
  3: { key: 'string', en: 'String', ar: 'نص' },
  4: { key: 'integer', en: 'Integer', ar: 'عدد صحيح' },
  5: { key: 'boolean', en: 'Boolean', ar: 'نعم / لا' },
  6: { key: 'user', en: 'User', ar: 'عضو' },
  7: { key: 'channel', en: 'Channel', ar: 'روم' },
  8: { key: 'role', en: 'Role', ar: 'رتبة' },
  9: { key: 'mentionable', en: 'Mentionable', ar: 'منشن' },
  10: { key: 'number', en: 'Number', ar: 'عدد عشري' },
  11: { key: 'attachment', en: 'Attachment', ar: 'مرفق' },
};

export const CHANNEL_TYPES = [
  { id: 0, en: 'Text', ar: 'نصي' },
  { id: 2, en: 'Voice', ar: 'صوتي' },
  { id: 4, en: 'Category', ar: 'قسم' },
  { id: 5, en: 'Announcement', ar: 'إعلانات' },
  { id: 13, en: 'Stage', ar: 'مسرح' },
  { id: 15, en: 'Forum', ar: 'منتدى' },
];

export const LIMITS = {
  name: 32,
  description: 100,
  options: 25,
  choices: 25,
  choiceName: 100,
  choiceValue: 100,
  commands: 100,
  minLengthMax: 6000,
};

// Discord chat-input names: lowercase unicode letters/numbers plus _ and -, 1-32 chars.
const NAME_RE = /^[-_\p{L}\p{N}]{1,32}$/u;

let seq = 0;
const uid = () => `n${Date.now().toString(36)}${(seq += 1).toString(36)}`;

export function newOption(type = 3) {
  return {
    id: uid(),
    type,
    name: '',
    description: '',
    required: false,
    choices: [],       // { name, value }
    autocomplete: false,
    minLength: null,
    maxLength: null,
    minValue: null,
    maxValue: null,
    channelTypes: [],
    options: [],       // for subcommand / group nodes
  };
}

export function newCommand() {
  return {
    id: uid(),
    name: '',
    description: '',
    options: [],
    defaultMemberPermissions: '',   // string bitfield, '' = everyone
    contexts: [0, 1, 2],            // 0 guild, 1 bot DM, 2 private channels
    nsfw: false,
    reply: null,                    // sample bot reply embed (EmbedForge-shaped)
  };
}

export function newProject() {
  return { version: 1, commands: [newCommand()] };
}

export function isBranch(node) { return !!node && (node.type === 1 || node.type === 2); }

export function isNameValid(name) {
  if (!NAME_RE.test(name)) return false;
  return name === name.toLowerCase();
}

function issue(en, ar, path) { return { en, ar, path }; }

// Validate one command. Returns issues with bilingual messages; empty = valid.
export function validateCommand(cmd, path = `/${cmd.name || '…'}`) {
  const issues = [];
  if (!cmd.name) issues.push(issue('Command name is required', 'اسم الأمر مطلوب', path));
  else if (!isNameValid(cmd.name)) issues.push(issue(`"${cmd.name}": names must be 1-32 lowercase letters, numbers, - or _`, `«${cmd.name}»: الاسم لازم يكون حروف أو أرقام صغيرة من 1 لـ32 حرف، و - أو _ فقط`, path));
  if (!cmd.description) issues.push(issue(`Description is required`, 'الوصف مطلوب', path));
  else if (cmd.description.length > LIMITS.description) issues.push(issue(`Description is over ${LIMITS.description} characters`, `الوصف أطول من ${LIMITS.description} حرف`, path));
  if (cmd.defaultMemberPermissions && !/^\d+$/.test(cmd.defaultMemberPermissions.trim())) {
    issues.push(issue('Default permissions must be an integer (build it in PermForge)', 'الصلاحيات الافتراضية لازم تكون رقم صحيح (ابنيه في بيرم فورج)', path));
  }
  validateOptions(cmd.options, issues, path, true);
  return issues;
}

function validateOptions(options, issues, path, topLevel) {
  if (options.length > LIMITS.options) {
    issues.push(issue(`Too many options at ${path} (max ${LIMITS.options})`, `خيارات كتير عند ${path} (الحد ${LIMITS.options})`, path));
  }
  const seen = new Set();
  let seenOptional = false;
  let branchCount = 0;
  options.forEach((opt, index) => {
    const at = `${path} ${opt.name || `#${index + 1}`}`;
    if (isBranch(opt)) branchCount += 1;
    if (!opt.name) issues.push(issue(`Option #${index + 1} needs a name`, `الخيار رقم ${index + 1} محتاج اسم`, at));
    else if (!isNameValid(opt.name)) issues.push(issue(`"${opt.name}": option names must be lowercase, 1-32 chars, - or _`, `«${opt.name}»: اسم الخيار لازم يكون حروف صغيرة من 1 لـ32، و - أو _ فقط`, at));
    if (seen.has(opt.name)) issues.push(issue(`Duplicate option name "${opt.name}"`, `اسم الخيار «${opt.name}» مكرر`, at));
    seen.add(opt.name);
    if (!opt.description) issues.push(issue(`"${opt.name || `#${index + 1}`}" needs a description`, `«${opt.name || `#${index + 1}`}» محتاج وصف`, at));
    else if (opt.description.length > LIMITS.description) issues.push(issue(`Description of "${opt.name}" is over ${LIMITS.description} characters`, `وصف «${opt.name}» أطول من ${LIMITS.description} حرف`, at));
    if (!isBranch(opt)) {
      if (opt.required && seenOptional) issues.push(issue(`Required option "${opt.name}" must come before optional ones`, `الخيار المطلوب «${opt.name}» لازم ييجي قبل الاختيارية`, at));
      if (!opt.required) seenOptional = true;
    }
    if ((opt.type === 3) && opt.autocomplete && opt.choices.length) {
      issues.push(issue(`"${opt.name}": autocomplete and choices cannot be used together`, `«${opt.name}»: لا يمكن استخدام الإكمال التلقائي مع الاختيارات`, at));
    }
    if (opt.choices.length > LIMITS.choices) {
      issues.push(issue(`"${opt.name}" has over ${LIMITS.choices} choices`, `«${opt.name}» فيه أكتر من ${LIMITS.choices} اختيار`, at));
    }
    opt.choices.forEach((choice) => {
      if (!choice.name) issues.push(issue(`A choice in "${opt.name}" needs a name`, `فيه اختيار في «${opt.name}» من غير اسم`, at));
      if (choice.name.length > LIMITS.choiceName) issues.push(issue(`Choice name in "${opt.name}" is over ${LIMITS.choiceName} characters`, `اسم اختيار في «${opt.name}» أطول من ${LIMITS.choiceName} حرف`, at));
      if ((opt.type === 3) && String(choice.value).length > LIMITS.choiceValue) issues.push(issue(`Choice value in "${opt.name}" is over ${LIMITS.choiceValue} characters`, `قيمة اختيار في «${opt.name}» أطول من ${LIMITS.choiceValue} حرف`, at));
      if ((opt.type === 4 || opt.type === 10) && (choice.value === '' || Number.isNaN(Number(choice.value)))) {
        issues.push(issue(`Choice "${choice.name}" in "${opt.name}" needs a numeric value`, `الاختيار «${choice.name}» في «${opt.name}» محتاج قيمة رقمية`, at));
      }
    });
    if (opt.minLength != null && opt.maxLength != null && opt.minLength > opt.maxLength) {
      issues.push(issue(`"${opt.name}": min length is above max length`, `«${opt.name}»: أقل طول أكبر من أقصى طول`, at));
    }
    if (opt.minValue != null && opt.maxValue != null && Number(opt.minValue) > Number(opt.maxValue)) {
      issues.push(issue(`"${opt.name}": min value is above max value`, `«${opt.name}»: أقل قيمة أكبر من أقصى قيمة`, at));
    }
    if (opt.autocomplete && opt.type !== 3 && opt.type !== 4 && opt.type !== 10) {
      issues.push(issue(`"${opt.name}": autocomplete only works on string, integer and number options`, `«${opt.name}»: الإكمال التلقائي يشتغل مع النصوص والأرقام فقط`, at));
    }
    if (isBranch(opt)) {
      if (topLevel === false && opt.type === 2) {
        issues.push(issue('Groups can only sit at the top level of a command', 'المجموعات تتحط في المستوى الأول من الأمر فقط', at));
      }
      validateOptions(opt.options, issues, at, opt.type === 2);
      if (!opt.options.length) issues.push(issue(`"${opt.name}" needs at least one ${opt.type === 2 ? 'subcommand' : 'option'}`, `«${opt.name}» محتاج ${opt.type === 2 ? 'أمر فرعي واحد على الأقل' : 'خيار واحد على الأقل'}`, at));
    }
  });
  if (topLevel && branchCount && branchCount !== options.length) {
    issues.push(issue('A command cannot mix subcommands and plain options at the same level', 'الأمر لا يمكنه خلط أوامر فرعية مع خيارات عادية في نفس المستوى', path));
  }
}

export function validateProject(project) {
  const issues = [];
  if (!project.commands.length) issues.push(issue('Add at least one command', 'ضيف أمر واحد على الأقل', '/'));
  if (project.commands.length > LIMITS.commands) issues.push(issue(`Over ${LIMITS.commands} commands`, `أكتر من ${LIMITS.commands} أمر`, '/'));
  const seen = new Set();
  for (const cmd of project.commands) {
    if (seen.has(cmd.name)) issues.push(issue(`Duplicate command name "${cmd.name}"`, `اسم الأمر «${cmd.name}» مكرر`, `/${cmd.name}`));
    seen.add(cmd.name);
    issues.push(...validateCommand(cmd));
  }
  return issues;
}

// ---------- API shape ----------
function optionToApi(opt) {
  const out = {
    type: opt.type,
    name: opt.name,
    description: opt.description,
  };
  if (isBranch(opt)) {
    out.options = opt.options.map(optionToApi);
    return out;
  }
  out.required = !!opt.required;
  if (opt.choices.length && (opt.type === 3 || opt.type === 4 || opt.type === 10)) {
    out.choices = opt.choices.map((c) => ({
      name: c.name,
      value: opt.type === 3 ? String(c.value) : Number(c.value),
    }));
  }
  if (opt.autocomplete) out.autocomplete = true;
  if (opt.type === 3) {
    if (opt.minLength != null) out.min_length = opt.minLength;
    if (opt.maxLength != null) out.max_length = opt.maxLength;
  }
  if (opt.type === 4 || opt.type === 10) {
    if (opt.minValue != null) out.min_value = Number(opt.minValue);
    if (opt.maxValue != null) out.max_value = Number(opt.maxValue);
  }
  if (opt.type === 7 && opt.channelTypes.length) out.channel_types = opt.channelTypes;
  return out;
}

export function commandToApi(cmd) {
  const out = {
    name: cmd.name,
    description: cmd.description,
    type: 1,
    options: cmd.options.map(optionToApi),
  };
  if (cmd.defaultMemberPermissions.trim()) out.default_member_permissions = cmd.defaultMemberPermissions.trim();
  if (cmd.contexts && cmd.contexts.length < 3) out.contexts = [...cmd.contexts].sort();
  if (cmd.nsfw) out.nsfw = true;
  return out;
}

export function projectToApi(project) {
  return project.commands.map(commandToApi);
}

// ---------- Import ----------
export function projectToJson(project) {
  return JSON.stringify(project, null, 2);
}

export function projectFromJson(text) {
  const data = JSON.parse(text);
  // Accept a full project, one command array (API shape), or one command.
  if (data && Array.isArray(data.commands)) return normalizeProject(data);
  if (Array.isArray(data)) return normalizeProject({ version: 1, commands: data.map(apiToCommand) });
  if (data && typeof data === 'object' && data.name) return normalizeProject({ version: 1, commands: [apiToCommand(data)] });
  throw new Error('Unrecognized command JSON');
}

function normalizeProject(data) {
  return {
    version: 1,
    commands: data.commands.map((raw) => {
      const base = newCommand();
      const cmd = { ...base, ...raw };
      cmd.id = raw.id || base.id;
      cmd.options = (raw.options ?? []).map(normalizeNode);
      if (!Array.isArray(cmd.contexts)) cmd.contexts = [0, 1, 2];
      return cmd;
    }),
  };
}

function normalizeNode(raw) {
  const base = newOption(raw.type ?? 3);
  const node = { ...base, ...raw };
  node.id = raw.id || base.id;
  node.options = (raw.options ?? []).map(normalizeNode);
  node.choices = (raw.choices ?? []).map((c) => ({ name: String(c.name ?? ''), value: String(c.value ?? '') }));
  if (!Array.isArray(node.channelTypes)) node.channelTypes = [];
  return node;
}

function apiToOption(api) {
  const opt = newOption(api.type ?? 3);
  opt.name = api.name ?? '';
  opt.description = api.description ?? '';
  opt.required = !!api.required;
  opt.choices = (api.choices ?? []).map((c) => ({ name: String(c.name), value: String(c.value) }));
  opt.autocomplete = !!api.autocomplete;
  opt.minLength = api.min_length ?? null;
  opt.maxLength = api.max_length ?? null;
  opt.minValue = api.min_value ?? null;
  opt.maxValue = api.max_value ?? null;
  opt.channelTypes = api.channel_types ?? [];
  opt.options = (api.options ?? []).map(apiToOption);
  return opt;
}

export function apiToCommand(api) {
  const cmd = newCommand();
  cmd.name = api.name ?? '';
  cmd.description = api.description ?? '';
  cmd.defaultMemberPermissions = api.default_member_permissions != null ? String(api.default_member_permissions) : '';
  cmd.contexts = api.contexts ?? [0, 1, 2];
  cmd.nsfw = !!api.nsfw;
  cmd.options = (api.options ?? []).map(apiToOption);
  return cmd;
}

// Flatten a command tree into display signatures: ["ticket open reason:…", ...]
export function commandSignatures(cmd) {
  const out = [];
  const walk = (prefix, options) => {
    const branches = options.filter(isBranch);
    const leaves = options.filter((o) => !isBranch(o));
    if (!branches.length) {
      out.push(`${prefix}${leaves.map((o) => ` ${o.name}:〈${(OPTION_TYPES[o.type] || {}).key || '?'}〉`).join('')}`);
      return;
    }
    for (const branch of branches) walk(`${prefix} ${branch.name}`, branch.options);
  };
  walk(`/${cmd.name}`, cmd.options);
  return out;
}

export function countLeafCommands(project) {
  let count = 0;
  for (const cmd of project.commands) count += commandSignatures(cmd).length || 1;
  return count;
}
