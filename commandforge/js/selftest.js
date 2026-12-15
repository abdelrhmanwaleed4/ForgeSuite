// selftest.js — end-to-end DOM test, runs only with ?selftest=1.
export async function runSelfTest({ i18n }) {
  const results = [];
  const check = (name, cond) => results.push(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  const $ = (id) => document.getElementById(id);
  try {
    // 1. Starter /ticket command is loaded and previewed.
    check('starter ticket command in chips', $('cmd-chips').textContent.includes('/ticket'));
    check('preview shows slash menu', !!document.querySelector('.slash-menu'));
    check('preview shows bot reply embed', $('preview').textContent.includes('Ticket opened') || $('preview').textContent.includes('ticket'));

    // 2. Edit the command description like a user typing; focus survives.
    const marker = 'SELFTEST-MARKER-42';
    const desc = $('f-description');
    desc.focus();
    desc.value = `Ticket system ${marker}`;
    desc.dispatchEvent(new Event('input'));
    check('edit updates code output', $('code-output').textContent.includes(marker));
    check('focus kept while typing', document.activeElement === desc);

    // 3. Switch code tabs and validate JSON output.
    $('export-details').open = true;
    document.querySelector('[data-code="json"]').click();
    const payload = JSON.parse($('code-output').textContent);
    check('API JSON is an array of commands', Array.isArray(payload) && payload.length === 1);
    check('ticket subcommands serialized', payload[0].options.filter((o) => o.type === 1).length === 3);

    // 4. discord.js output mentions SlashCommandBuilder.
    document.querySelector('[data-code="js"]').click();
    check('discord.js output', $('code-output').textContent.includes('SlashCommandBuilder') && $('code-output').textContent.includes('addSubcommand'));

    // 5. Add a command through the real button.
    $('btn-add-command').click();
    check('second command chip appears', document.querySelectorAll('.cmd-chip').length >= 3); // 2 commands + add button
    check('warnings appear for empty command', $('warnings').textContent.length > 0);

    // 6. Copy flow.
    $('btn-copy').click();
    for (let i = 0; i < 40 && !$('btn-copy').dataset.path; i += 1) await new Promise((r) => setTimeout(r, 100));
    check('copy path recorded', ['clipboard', 'execcommand-ok', 'execcommand-fail'].includes($('btn-copy').dataset.path || ''));

    // 7. Language toggle flips the document.
    $('btn-lang').click();
    check('language toggle sets RTL Arabic', document.documentElement.dir === 'rtl' && document.documentElement.lang === 'ar');
    $('btn-lang').click();
    check('toggle back to English', document.documentElement.dir === 'ltr');
  } catch (err) {
    results.push(`FAIL exception: ${err.message}`);
  }
  const failed = results.filter((r) => r.startsWith('FAIL')).length;
  const div = document.createElement('div');
  div.id = 'selftest-results';
  div.style.cssText = 'position:fixed;bottom:0;inset-inline-start:0;background:#000;color:#0f0;font:12px monospace;padding:8px;z-index:99;white-space:pre;direction:ltr';
  div.textContent = results.join('\n');
  document.body.appendChild(div);
  document.title = failed === 0 ? `SELFTEST ${results.length} PASS` : `SELFTEST ${failed} FAIL`;
}
