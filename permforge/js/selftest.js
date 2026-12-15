// selftest.js — end-to-end DOM test, runs only with ?selftest=1.
import { PERMISSIONS, permByKey, bitOf } from './perms.js';

export async function runSelfTest() {
  const results = [];
  const check = (name, cond) => results.push(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  const $ = (id) => document.getElementById(id);
  const tick = () => new Promise((r) => setTimeout(r, 30));
  try {
    // 1. Calculator renders every documented permission.
    check('every documented permission tile rendered', document.querySelectorAll('#perm-groups .perm-item').length === PERMISSIONS.length && PERMISSIONS.length === 52);

    // 2. Toggling view_channel + send_messages yields 1024 + 2048 = 3072.
    const tile = [...document.querySelectorAll('#perm-groups .perm-item')].find((n) => n.textContent.includes('view_channel'));
    tile.click();
    const tile2 = [...document.querySelectorAll('#perm-groups .perm-item')].find((n) => n.textContent.includes('send_messages') && !n.textContent.includes('in_threads'));
    tile2.click();
    check('integer is 3072 after two toggles', $('perm-int').textContent === '3072');

    // 3. Decode an integer back into toggles.
    $('perm-decode').value = '8';
    $('perm-decode').dispatchEvent(new Event('input'));
    check('decode 8 selects administrator only', $('perm-int').textContent === '8');
    $('btn-clear').click();
    check('clear resets to 0', $('perm-int').textContent === '0');

    // 4. Simulator: default scenario resolves, bot holds role.
    document.querySelector('[data-pane="sim"]').click();
    await tick();
    check('simulator resolves an integer', /^\d+$/.test($('sim-int').textContent) && $('sim-int').textContent !== '0');
    check('trace has base step', $('sim-trace').textContent.includes('@everyone'));
    const viewBefore = $('sim-int').textContent;

    // 5. Add an @everyone overwrite denying view_channel → result drops it.
    $('btn-add-ow').click();
    await tick();
    const rows = document.querySelectorAll('#ow-list .ow-row');
    const denyBtn = rows[rows.length - 1].querySelectorAll('.ow-pill')[1];
    denyBtn.click();
    await tick();
    const pickerTile = [...document.querySelectorAll('#picker-body .perm-item')].find((n) => n.textContent.includes('view_channel'));
    pickerTile.click();
    $('picker-done').click();
    await tick();
    check('deny view_channel removes it from result', (BigInt(viewBefore) & bitOf(permByKey('view_channel'))) !== 0n && (BigInt($('sim-int').textContent) & bitOf(permByKey('view_channel'))) === 0n);
    check('trace explains the view_channel denial', $('sim-trace').textContent.toLowerCase().includes('view channel'));

    // 6. Presets pane renders and loads a preset.
    document.querySelector('[data-pane="presets"]').click();
    await tick();
    check('five presets rendered', document.querySelectorAll('.preset-card').length === 5);
    document.querySelector('.preset-card .preset-actions button').click();
    await tick();
    check('preset loads into calculator', $('perm-int').textContent !== '0' && !$('pane-calc').hidden);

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
