// Forge Suite test suite — run with: node tests/run-tests.mjs
// Covers the pure modules: command model, codegen, templates, permissions.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import {
  OPTION_TYPES, LIMITS, newCommand, newOption, newProject, isBranch, isNameValid,
  validateCommand, validateProject, commandToApi, projectToApi, projectToJson, projectFromJson,
  apiToCommand, commandSignatures,
} from '../commandforge/js/model.js';
import { toApiJsonString, toDiscordJs, toDiscordPy, toRegisterJs } from '../commandforge/js/codegen.js';
import { TEMPLATES, TEMPLATE_GROUPS, templateByKey } from '../commandforge/js/templates.js';
import {
  PERMISSIONS, GROUPS, permByKey, bitOf, hasPerms, applicableOn, ALL_PERMISSIONS,
  decodeInteger, resolveChannel, PRESETS, inviteUrl,
} from '../permforge/js/perms.js';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
let passed = 0;
let failed = 0;

function check(name, cond) {
  if (cond) { passed += 1; console.log(`  ok  ${name}`); }
  else { failed += 1; console.error(`FAIL  ${name}`); }
}

// ---------- model: validation ----------
check('names: lowercase ascii ok', isNameValid('ticket') && isNameValid('give-me_role2'));
check('names: uppercase rejected', !isNameValid('Ticket'));
check('names: spaces rejected', !isNameValid('my command'));
check('names: arabic lowercase allowed', isNameValid('تذكرة'));
check('names: empty rejected', !isNameValid(''));

const empty = newCommand();
check('empty command flagged (name+description)', validateCommand(empty).length >= 2);

const good = newCommand();
good.name = 'ping';
good.description = 'Ping the bot';
check('minimal valid command passes', validateCommand(good).length === 0);

const reqAfterOpt = newCommand();
reqAfterOpt.name = 'x';
reqAfterOpt.description = 'x';
const o1 = newOption(3); o1.name = 'a'; o1.description = 'a';
const o2 = newOption(3); o2.name = 'b'; o2.description = 'b'; o2.required = true;
reqAfterOpt.options = [o1, o2];
check('required after optional flagged', validateCommand(reqAfterOpt).some((i) => i.en.includes('before optional')));

const dup = newCommand();
dup.name = 'x'; dup.description = 'x';
const d1 = newOption(5); d1.name = 'same'; d1.description = 'd';
const d2 = newOption(5); d2.name = 'same'; d2.description = 'd';
dup.options = [d1, d2];
check('duplicate option names flagged', validateCommand(dup).some((i) => i.en.includes('Duplicate')));

const mixed = newCommand();
mixed.name = 'x'; mixed.description = 'x';
const sub = newOption(1); sub.name = 'sub'; sub.description = 's'; sub.options = [d1];
mixed.options = [sub, o1];
check('mixing subcommands with plain options flagged', validateCommand(mixed).some((i) => i.en.includes('mix')));

const badPerms = newCommand();
badPerms.name = 'x'; badPerms.description = 'x'; badPerms.defaultMemberPermissions = 'abc';
check('non-numeric default permissions flagged', validateCommand(badPerms).some((i) => i.en.includes('integer')));

const ac = newCommand(); ac.name = 'x'; ac.description = 'x';
const ao = newOption(5); ao.name = 'b'; ao.description = 'b'; ao.autocomplete = true;
ac.options = [ao];
check('autocomplete on boolean flagged', validateCommand(ac).some((i) => i.en.includes('autocomplete')));

// ---------- model: API shape ----------
const ticket = templateByKey('ticket').build();
const api = commandToApi(ticket);
check('ticket API: 3 subcommands', api.options.length === 3 && api.options.every((o) => o.type === 1));
check('ticket API: required reason', api.options[0].options[0].required === true);
check('ticket API: type is chat input', api.type === 1);
const ban = templateByKey('ban').build();
const banApi = commandToApi(ban);
check('ban API: default_member_permissions string', banApi.default_member_permissions === '4');
check('ban API: integer choice values as numbers', banApi.options[2].choices[1].value === 1);
check('API JSON parses', (() => { try { JSON.parse(toApiJsonString({ commands: [ticket] })); return true; } catch { return false; } })());

// ---------- model: import/export round trip ----------
const project = { version: 1, commands: TEMPLATES.map((t) => t.build()) };
const round = projectFromJson(projectToJson(project));
check('project round-trip keeps command count', round.commands.length === TEMPLATES.length);
check('project round-trip keeps option shape', projectToApi(round).length === TEMPLATES.length);
check('API array import works', projectFromJson(toApiJsonString(project)).commands.length === TEMPLATES.length);
check('bad import throws', (() => { try { projectFromJson('{"nope":1}'); return false; } catch { return true; } })());

// ---------- signatures ----------
check('ticket signatures cover subcommands', commandSignatures(ticket).some((s) => s.includes('/ticket open')));
check('setup template has grouped path', commandSignatures(templateByKey('setup').build()).some((s) => s.includes('/setup channels logs')));

// ---------- codegen ----------
const js = toDiscordJs(project);
check('discord.js: imports builder', js.includes("require('discord.js')"));
check('discord.js: subcommands and groups', js.includes('addSubcommand') && js.includes('addSubcommandGroup'));
check('discord.js: choices rendered', js.includes('addChoices'));
check('discord.js: channel types enum', js.includes('ChannelType.GuildText'));
check('discord.js: default perms', js.includes('.setDefaultMemberPermissions(4)'));
check('discord.js: quoting safe', toDiscordJs({ commands: [{ ...newCommand(), name: 'x', description: 'he said "hi"' }] }).includes('he said \\"hi\\"'));

const py = toDiscordPy(project);
check('discord.py: app_commands import', py.includes('app_commands'));
check('discord.py: group class emitted', py.includes('app_commands.Group('));
check('discord.py: choices decorator', py.includes('@app_commands.choices('));
check('discord.py: sync notes', toRegisterJs(project).includes('applicationGuildCommands'));

// ---------- templates ----------
check('templates: 12 unique keys', TEMPLATES.length === 12 && new Set(TEMPLATES.map((t) => t.key)).size === 12);
check('templates: groups all named bilingually', TEMPLATE_GROUPS.every((g) => g.en && g.ar));
check('templates: every template validates clean', TEMPLATES.every((t) => validateCommand(t.build()).length === 0));
check('templates: EN+AR names', TEMPLATES.every((t) => t.names.en && t.names.ar));

// ---------- permissions ----------
check('perms: 52 flags listed', PERMISSIONS.length === 52);
check('perms: unique bits', new Set(PERMISSIONS.map((p) => p.bit)).size === 52);
check('perms: every flag has EN+AR', PERMISSIONS.every((p) => p.en && p.ar));
check('perms: known values', permByKey('administrator').bit === 3 && permByKey('send_messages').bit === 11 && permByKey('use_application_commands').bit === 31 && permByKey('pin_messages').bit === 51 && permByKey('bypass_slowmode').bit === 52);
check('perms: toggle math', (bitOf(permByKey('view_channel')) | bitOf(permByKey('send_messages'))) === 3072n);
check('perms: decode integer', decodeInteger('3072') === 3072n && decodeInteger('x') === null && decodeInteger('-1') === null);
check('perms: voice perm not applicable on text', !applicableOn(permByKey('connect'), 'text') && applicableOn(permByKey('connect'), 'voice'));
check('perms: ALL covers every flag', PERMISSIONS.every((p) => hasPerms(ALL_PERMISSIONS, p)));

// ---------- overwrite resolution ----------
const everyone = { id: '@everyone', name: '@everyone', perms: bitOf(permByKey('view_channel')) | bitOf(permByKey('send_messages')) };
const base = resolveChannel({ roles: [everyone], memberRoleIds: [], overwrites: [] });
check('resolve: base passes through', hasPerms(base.perms, permByKey('send_messages')));

const denied = resolveChannel({ roles: [everyone], memberRoleIds: [], overwrites: [{ target: '@everyone', allow: 0n, deny: bitOf(permByKey('view_channel')) }] });
check('resolve: @everyone deny strips permission', !hasPerms(denied.perms, permByKey('view_channel')));
check('resolve: denial explains cascade', denied.steps.some((s) => s.kind === 'bad' && s.en.includes('View Channel')));

const roleOw = { target: 'r1', allow: bitOf(permByKey('view_channel')), deny: 0n };
const withRole = resolveChannel({
  roles: [everyone, { id: 'r1', name: 'Bot', perms: 0n }],
  memberRoleIds: ['r1'],
  overwrites: [{ target: '@everyone', allow: 0n, deny: bitOf(permByKey('view_channel')) }, roleOw],
});
check('resolve: role allow wins over everyone deny', hasPerms(withRole.perms, permByKey('view_channel')));

const memberOw = resolveChannel({
  roles: [everyone, { id: 'r1', name: 'Bot', perms: 0n }],
  memberRoleIds: ['r1'],
  overwrites: [
    { target: 'r1', allow: 0n, deny: bitOf(permByKey('send_messages')) },
    { target: 'member', allow: bitOf(permByKey('send_messages')), deny: 0n },
  ],
});
check('resolve: member overwrite wins over role deny', hasPerms(memberOw.perms, permByKey('send_messages')));

const admin = resolveChannel({ roles: [{ ...everyone, perms: everyone.perms | bitOf(permByKey('administrator')) }], memberRoleIds: [], overwrites: [{ target: '@everyone', allow: 0n, deny: bitOf(permByKey('view_channel')) }] });
check('resolve: administrator bypasses overwrites', admin.admin && hasPerms(admin.perms, permByKey('view_channel')));

// ---------- presets & invite ----------
check('presets: five presets', PRESETS.length === 5);
check('presets: ticket bot can manage channels', hasPerms(PRESETS.find((p) => p.key === 'ticket').perms, permByKey('manage_channels')));
check('presets: mute role denies sending', hasPerms(PRESETS.find((p) => p.key === 'mute-role').deny, permByKey('send_messages')));
const invite = inviteUrl('123456789012345678', 3072n);
check('invite: oauth2 url shape', invite.startsWith('https://discord.com/oauth2/authorize?') && invite.includes('permissions=3072') && invite.includes('applications.commands'));

// ---------- static files ----------
for (const [file, needle] of [
  ['index.html', 'Forge Suite'],
  ['commandforge/index.html', 'CommandForge'],
  ['permforge/index.html', 'PermForge'],
  ['shared/css/suite.css', '.perm-grid'],
  ['shared/js/ui.js', 'createI18n'],
]) {
  const text = readFileSync(join(root, file), 'utf8');
  check(`static: ${file} present with content`, text.includes(needle));
}
check('static: hub links both tools', readFileSync(join(root, 'hub.js'), 'utf8').includes('commandforge/') && readFileSync(join(root, 'hub.js'), 'utf8').includes('permforge/'));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
