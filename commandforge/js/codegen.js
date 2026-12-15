// codegen.js — CommandForge code generation: API JSON, discord.js, discord.py, registration. Pure module.

import { commandToApi, projectToApi, isBranch } from './model.js';

export function toApiJsonString(project) {
  return JSON.stringify(projectToApi(project), null, 2);
}

// ---------- discord.js v14 ----------
const JS_OPTION_METHOD = {
  3: 'addStringOption',
  4: 'addIntegerOption',
  5: 'addBooleanOption',
  6: 'addUserOption',
  7: 'addChannelOption',
  8: 'addRoleOption',
  9: 'addMentionableOption',
  10: 'addNumberOption',
  11: 'addAttachmentOption',
};

const js = (value) => JSON.stringify(String(value));

function jsOptionLines(opt, indent) {
  const pad = '\t'.repeat(indent);
  const lines = [`${pad}.${JS_OPTION_METHOD[opt.type]}((option) =>`];
  let body = `${pad}\toption.setName(${js(opt.name)}).setDescription(${js(opt.description)})`;
  if (opt.required) body += '.setRequired(true)';
  if (opt.autocomplete) body += '.setAutocomplete(true)';
  if (opt.type === 3) {
    if (opt.minLength != null) body += `.setMinLength(${opt.minLength})`;
    if (opt.maxLength != null) body += `.setMaxLength(${opt.maxLength})`;
  }
  if (opt.type === 4 || opt.type === 10) {
    if (opt.minValue != null) body += `.setMinValue(${opt.minValue})`;
    if (opt.maxValue != null) body += `.setMaxValue(${opt.maxValue})`;
  }
  if (opt.type === 7 && opt.channelTypes.length) {
    const CT = { 0: 'GuildText', 2: 'GuildVoice', 4: 'GuildCategory', 5: 'GuildAnnouncement', 13: 'GuildStageVoice', 15: 'GuildForum' };
    body += `.addChannelTypes(${opt.channelTypes.map((t) => (CT[t] ? `ChannelType.${CT[t]}` : String(t))).join(', ')})`;
  }
  if (opt.choices.length) {
    body += `.addChoices(\n${opt.choices.map((c) => `${pad}\t\t{ name: ${js(c.name)}, value: ${opt.type === 3 ? js(c.value) : Number(c.value)} },`).join('\n')}\n${pad}\t)`;
  }
  lines.push(`${body},`);
  lines.push(`${pad})`);
  return lines;
}

function jsNodeLines(node, indent) {
  const pad = '\t'.repeat(indent);
  if (node.type === 2) {
    const lines = [`${pad}.addSubcommandGroup((group) =>`, `${pad}\tgroup.setName(${js(node.name)}).setDescription(${js(node.description)})`];
    for (const sub of node.options) lines.push(...jsNodeLines(sub, indent + 1));
    lines[lines.length - 1] += ',';
    lines.push(`${pad})`);
    return lines;
  }
  if (node.type === 1) {
    const lines = [`${pad}.addSubcommand((sub) =>`, `${pad}\tsub.setName(${js(node.name)}).setDescription(${js(node.description)})`];
    for (const opt of node.options) lines.push(...jsOptionLines(opt, indent + 1));
    lines[lines.length - 1] += ',';
    lines.push(`${pad})`);
    return lines;
  }
  return jsOptionLines(node, indent);
}

function jsCommandBlock(cmd) {
  const lines = [
    '\tnew SlashCommandBuilder()',
    `\t\t.setName(${js(cmd.name)})`,
    `\t\t.setDescription(${js(cmd.description)})`,
  ];
  if (cmd.defaultMemberPermissions.trim()) lines.push(`\t\t.setDefaultMemberPermissions(${cmd.defaultMemberPermissions.trim()})`);
  if (cmd.contexts && cmd.contexts.length < 3) {
    const map = { 0: 'Guild', 1: 'BotDM', 2: 'PrivateChannel' };
    lines.push(`\t\t.setContexts(${cmd.contexts.map((c) => `InteractionContextType.${map[c]}`).join(', ')})`);
  }
  if (cmd.nsfw) lines.push('\t\t.setNSFW(true)');
  for (const opt of cmd.options) lines.push(...jsNodeLines(opt, 2));
  return lines.join('\n');
}

export function toDiscordJs(project) {
  const needsContext = project.commands.some((c) => c.contexts && c.contexts.length < 3);
  const needsChannelType = project.commands.some(function walk(c) {
    return c.options.some((o) => (o.type === 7 && o.channelTypes.length) || (isBranch(o) && walk({ options: o.options })));
  });
  const imports = ['SlashCommandBuilder'];
  if (needsContext) imports.push('InteractionContextType');
  if (needsChannelType) imports.push('ChannelType');
  return `const { ${imports.join(', ')} } = require('discord.js');\n\nconst commands = [\n${project.commands.map(jsCommandBlock).join(',\n')}\n].map((command) => command.toJSON());\n\nmodule.exports = { commands };\n`;
}

// ---------- discord.py (app_commands) ----------
const PY_OPTION_TYPE = {
  3: 'str', 4: 'int', 5: 'bool', 6: 'discord.Member', 7: 'discord.abc.GuildChannel',
  8: 'discord.Role', 9: 'discord.abc.Snowflake', 10: 'float', 11: 'discord.Attachment',
};

function pyIdent(name) { return name.replace(/-/g, '_'); }

function pyChoices(opt) {
  if (!opt.choices.length) return '';
  const vals = opt.choices.map((c) => `app_commands.Choice(name=${JSON.stringify(c.name)}, value=${opt.type === 3 ? JSON.stringify(c.value) : Number(c.value)})`);
  return `[${vals.join(', ')}]`;
}

function pyDescribe(opt) {
  return `app_commands.describe(${pyIdent(opt.name)}=${JSON.stringify(opt.description)})`;
}

function pyParam(opt) {
  const type = PY_OPTION_TYPE[opt.type] || 'str';
  return opt.required ? `${pyIdent(opt.name)}: ${type}` : `${pyIdent(opt.name)}: ${type} | None = None`;
}

// Build a python function for a leaf (command or subcommand path).
function pyLeafFunction(cmd, path, leaf) {
  const opts = leaf.options.filter((o) => !isBranch(o));
  const fname = pyIdent(path.map((p) => p.name).join('_'));
  const params = ['interaction: discord.Interaction', ...opts.map(pyParam)];
  const lines = [];
  const decorators = [];
  const withChoices = opts.filter((o) => o.choices.length);
  if (withChoices.length) decorators.push(`@app_commands.choices(${withChoices.map((o) => `${pyIdent(o.name)}=${pyChoices(o)}`).join(', ')})`);
  if (opts.length) decorators.push(`@app_commands.describe(${opts.map((o) => `${pyIdent(o.name)}=${JSON.stringify(o.description)}`).join(', ')})`);
  return { fname, params, decorators, desc: leaf.description || cmd.description };
}

function pyCommandLines(cmd) {
  const lines = [];
  const branches = cmd.options.filter(isBranch);
  const perms = cmd.defaultMemberPermissions.trim() ? `, default_permissions=discord.Permissions(${cmd.defaultMemberPermissions.trim()})` : '';
  const nsfw = cmd.nsfw ? ', nsfw=True' : '';
  if (!branches.length) {
    const leaf = { description: cmd.description, options: cmd.options };
    const fn = pyLeafFunction(cmd, [cmd], leaf);
    lines.push(`@tree.command(name=${JSON.stringify(cmd.name)}, description=${JSON.stringify(cmd.description)}${perms}${nsfw})`);
    for (const d of fn.decorators) lines.push(d);
    lines.push(`async def ${pyIdent(cmd.name)}(${fn.params.join(', ')}):`);
    lines.push(`    # TODO: your handler here`);
    lines.push(`    await interaction.response.send_message("Done!", ephemeral=True)`);
    return lines;
  }
  const groups = cmd.options.filter((o) => o.type === 2);
  const subs = cmd.options.filter((o) => o.type === 1);
  const className = cmd.name.replace(/(^|_|-)(\w)/g, (_, __, c) => c.toUpperCase());
  for (const sub of subs) {
    const fn = pyLeafFunction(cmd, [cmd, sub], sub);
    lines.push(`@tree.command(name=${JSON.stringify(sub.name)}, description=${JSON.stringify(sub.description)}${perms}${nsfw})`);
    for (const d of fn.decorators) lines.push(d);
    lines.push(`async def ${fn.fname}(${fn.params.join(', ')}):`);
    lines.push(`    # TODO: your handler here`);
    lines.push(`    await interaction.response.send_message("Done!", ephemeral=True)`);
    lines.push('');
  }
  for (const group of groups) {
    lines.push(`${pyIdent(group.name)}_group = app_commands.Group(name=${JSON.stringify(group.name)}, description=${JSON.stringify(group.description)})`);
    for (const sub of group.options) {
      const fn = pyLeafFunction(cmd, [cmd, group, sub], sub);
      lines.push(`@${pyIdent(group.name)}_group.command(name=${JSON.stringify(sub.name)}, description=${JSON.stringify(sub.description)})`);
      for (const d of fn.decorators) lines.push(d);
      lines.push(`async def ${fn.fname}(${fn.params.join(', ')}):`);
      lines.push(`    # TODO: your handler here`);
      lines.push(`    await interaction.response.send_message("Done!", ephemeral=True)`);
      lines.push('');
    }
    lines.push(`tree.add_command(${pyIdent(group.name)}_group)`);
  }
  return lines.filter((l, i) => !(l === '' && lines[i - 1] === ''));
}

export function toDiscordPy(project) {
  const body = project.commands.flatMap((cmd) => [...pyCommandLines(cmd), '']);
  return `import discord\nfrom discord import app_commands\n\n# In your bot setup:\n#   tree = app_commands.CommandTree(client)\n#   await tree.sync()  # after adding the commands below\n\n${body.join('\n')}`;
}

// ---------- Registration scripts ----------
export function toRegisterJs(project) {
  return `// Register ${project.commands.length} command(s) with Discord.\n// Needs your application's credentials as environment variables:\n//   DISCORD_APP_ID, DISCORD_BOT_TOKEN, optional DISCORD_GUILD_ID (instant, guild-only)\nconst { REST, Routes } = require('discord.js');\nconst { commands } = require('./commands');\n\nconst rest = new REST().setToken(process.env.DISCORD_BOT_TOKEN);\nconst appId = process.env.DISCORD_APP_ID;\nconst guildId = process.env.DISCORD_GUILD_ID;\nconst route = guildId\n\t? Routes.applicationGuildCommands(appId, guildId)\n\t: Routes.applicationCommands(appId);\n\nrest.put(route, { body: commands })\n\t.then((result) => console.log(\`Registered \${result.length} command(s).\`))\n\t.catch(console.error);\n`;
}

export function toRegisterPy() {
  return `# Registering with discord.py is one line inside your setup_hook:\n#\n#   class MyBot(discord.Client):\n#       def __init__(self):\n#           intents = discord.Intents.default()\n#           super().__init__(intents=intents)\n#           self.tree = app_commands.CommandTree(self)\n#\n#       async def setup_hook(self):\n#           # Global (takes up to an hour to roll out):\n#           await self.tree.sync()\n#           # Or one guild, instant while testing:\n#           # await self.tree.sync(guild=discord.Object(id=GUILD_ID))\n#\n# The decorators in the generated code add the commands to the tree.\n`;
}
