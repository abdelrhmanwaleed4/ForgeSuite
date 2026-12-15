// browser-suite-test.mjs — end-to-end Chrome checks for the whole suite.
// Starts a static server + headless Chrome, drives each tool's selftest over CDP.
// Run: node tests/browser-suite-test.mjs

import { createServer } from 'node:http';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, extname } from 'node:path';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const HTTP_PORT = 8140;
const CDP_PORT = 9223;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };

const server = createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.endsWith('/')) path += 'index.html';
    const body = await readFile(join(root, path));
    res.writeHead(200, { 'content-type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404); res.end('not found');
  }
});
await new Promise((r) => server.listen(HTTP_PORT, r));

const profile=await mkdtemp(join(tmpdir(),'forge-chrome-'));
const chrome = spawn('google-chrome', [
  '--headless=new', '--host-resolver-rules=MAP discord.com ~NOTFOUND', `--remote-debugging-port=${CDP_PORT}`, '--no-sandbox', '--disable-gpu',
  `--user-data-dir=${profile}`, '--window-size=1440,1000', 'about:blank',
], { stdio: 'ignore' });
const stop = () => { try { chrome.kill(); } catch {} server.close(); };
process.on('exit', stop);

for (let i = 0; i < 50; i += 1) {
  try { await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`)).json(); break; }
  catch { await new Promise((r) => setTimeout(r, 200)); }
}

async function withTab(url, fn) {
  const target = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let seq = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  };
  const send = (method, params = {}) => {
    const id = ++seq;
    ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res) => pending.set(id, res));
  };
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if(r.result?.exceptionDetails) throw Error(r.result.exceptionDetails.exception?.description||r.result.exceptionDetails.text);
    return r.result?.result?.value;
  };
  try {
    return await fn({ send, evaluate });
  } finally {
    ws.close();
    await fetch(`http://127.0.0.1:${CDP_PORT}/json/close/${target.id}`);
  }
}

const results = {};
let failures = 0;

async function selftestPage(name, path) {
  const url = `http://127.0.0.1:${HTTP_PORT}/${path}?selftest=1&lang=en`;
  await withTab(url, async ({ evaluate }) => {
    let title = '';
    for (let i = 0; i < 60; i += 1) {
      title = await evaluate('document.title');
      if (/SELFTEST/.test(title)) break;
      await new Promise((r) => setTimeout(r, 500));
    }
    const details = await evaluate('document.getElementById("selftest-results")?.textContent || ""');
    results[name] = { title, details };
    if (!/ PASS$/.test(title)) failures += 1;
  });
}

async function hubCheck() {
  const url = `http://127.0.0.1:${HTTP_PORT}/?lang=en`;
  await withTab(url, async ({ evaluate }) => {
    await new Promise((r) => setTimeout(r, 1500));
    const cards = await evaluate('document.querySelectorAll(".tool-card").length');
    const links = await evaluate('[...document.querySelectorAll(".tool-card a")].map((a) => a.getAttribute("href"))');
    await evaluate('document.getElementById("btn-lang").click()');
    const rtl = await evaluate('document.documentElement.dir === "rtl" && document.documentElement.lang === "ar"');
    const arCards = await evaluate('document.querySelectorAll(".tool-card").length');
    results.hub = {
      title: cards === 6 && rtl && arCards === 6 ? 'SELFTEST 3 PASS' : 'SELFTEST FAIL',
      details: `cards=${cards} rtl-toggle=${rtl} ar-cards=${arCards} links=${JSON.stringify(links)}`,
    };
    if (cards !== 6 || !rtl || arCards !== 6) failures += 1;
  });
}

async function newToolChecks() {
  const file=(name)=>pathToFileURL(join(root,'dist-standalone',name+'.html')).href;
  for(const tool of ['RoleForge','WidgetForge']) {
    const role=tool==='RoleForge';
    const checks=[];
    const check=(name,pass)=>checks.push([name,!!pass]);
    const hub=file('Forge-Suite-Hub')+'?lang=ar';
    await withTab(hub,async({send,evaluate})=>{
      const delay=async()=>{await new Promise(r=>setTimeout(r,450));};
      await delay();
      const clicked=await evaluate(`Array.from(document.querySelectorAll('.tool-card')).find(x=>x.querySelector('h2').textContent==='${tool}').querySelector('a').click(); true`);
      await delay();
      check('offline hub card opens real tool',clicked && (await evaluate("location.pathname.endsWith('"+tool+"-Studio.html') && document.getElementById('preview').children.length>0")));
      await send('Page.navigate',{url:file(tool+'-Studio')+'?lang=ar&selftest=1'});await delay();
      if(process.env.FORGE_SHOTS){
        for(const [mode,w,h] of [['Desktop',1360,1050],['Mobile',390,920]]){
          await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:mode==='Mobile'});
          await evaluate('document.fonts.ready.then(()=>true)');await delay();
          const snap=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
          await writeFile(join(process.env.FORGE_SHOTS,tool+'-'+mode+'.png'),Buffer.from(snap.result.data,'base64'));
        }
      }
      const run=async(code)=>evaluate(`(() => { const $=id=>document.getElementById(id);const put=(id,value)=>{ const elem=$(id);elem.value=value;elem.dispatchEvent(new Event('input')); };${code}})()`);
      check('mobile page does not overflow horizontally',await evaluate('document.documentElement.scrollWidth<=innerWidth'));
      const exported = async (id) => evaluate(`(async()=>{let captured;const create=URL.createObjectURL;const click=HTMLAnchorElement.prototype.click;URL.createObjectURL=b=>{captured={body:b};return create.call(URL,b);};HTMLAnchorElement.prototype.click=function(){if(captured)captured.name=this.download;};try {document.getElementById('${id}').click();return captured?{name:captured.name,text:await captured.body.text()}:null;}finally{URL.createObjectURL=create;HTMLAnchorElement.prototype.click=click;}})()`);
      if(role){
        check('ticket hierarchy populated',await run("return document.querySelectorAll('.forge-role').length===4 && $('preview').textContent.includes('Ticket Lead');"));
        check('move down changes hierarchy',await run("$('down').click();return document.querySelector('.forge-role strong').textContent==='Support Team';"));
        check('renaming is live and preserves focus',await run("$('name').focus();put('name','قائد الاختبار');return document.activeElement===$('name')&&$('preview').textContent.includes('قائد الاختبار');"));
        check('add, duplicate and remove',await run("$('add').click();$('dup').click();$('remove').click();return document.querySelectorAll('.forge-role').length===5;"));
        check('search and toggle permissions',await run("put('perm-search','administrator');const before=BigInt($('bits').textContent);$('perm-list').querySelector('input').click();return BigInt($('bits').textContent)===(before|8n)&&!$('risk').hidden;"));
        check('local JSON round trip in browser',await evaluate(`(async()=>{const e=document.getElementById('file');const p={type:'roleforge-plan',version:1,order:'highest-first',roles:[{name:'QA',color:'#f5f2ea',permissions:'3072',hoist:true,mention:false}]};const data=new DataTransfer();data.items.add(new File([JSON.stringify(p)],'test.json',{type:'application/json'}));window.confirm=()=>true;e.files=data.files;e.dispatchEvent(new Event('change'));await new Promise(r=>setTimeout(r,200));return document.getElementById('name').value==='QA'&&document.getElementById('hoist').checked;})()`));
        const plan=await exported('export');
        check('RoleForge downloads imported plan as usable JSON',plan?.name==='RoleForge-Plan.json'&&JSON.parse(plan.text).roles[0].permissions==='3072');
        check('RoleForge renders Arabic and toggles direction',await run("const ar=document.documentElement.dir==='rtl';$('btn-lang').click();return ar&&document.documentElement.dir==='ltr';"));
        await evaluate("document.getElementById('perm-bridge').click()");await delay();
        check('role bits open standalone PermForge',await evaluate("location.pathname.endsWith('PermForge-Lab.html') && document.getElementById('perm-int').textContent==='3072'"));
      } else {
        check('initial preview is rendered offline',await run("return $('preview').querySelector('h3').textContent.length>5&&!$('preview').querySelector('iframe,img');"));
        check('HTML escapes pasted markup',await run("put('name','<img onerror=test>');return !$('preview').querySelector('img')&&$('code').value.includes('&lt;img');"));
        check('invalid invite blocks export',await run("put('invite','https://bad.test/xyz');return $('copy').disabled&&$('download').disabled;"));
        check('valid invite generates working markup',await run(`put('invite','https://discord.gg/test-code');return $('code').value.includes('href="https://discord.gg/test-code"')&&!$('copy').disabled;`));
        check('public JSON imports limited data',await run("put('public-json',JSON.stringify({name:'Example',presence_count:19,members:[{username:'PRIVATE'}]}));$('load').click();return $('preview').textContent.includes('19')&&!$('code').value.includes('PRIVATE');"));
        const widget=await exported('download');
        check('WidgetForge exports full HTML document',widget?.name==='WidgetForge-Export.html'&&widget.text.startsWith('<!doctype html>')&&widget.text.includes('Example'));
        check('official image code works without automatic network',await run("$('preset').value='badge';$('preset').dispatchEvent(new Event('change'));put('guild','123456789012345678');return $('code').value.includes('widget.png?style=banner2')&&!$('preview').querySelector('img');"));
        check('iframe code and dimensions',await run(`$('preset').value='iframe';$('preset').dispatchEvent(new Event('change'));put('width','450');return $('code').value.includes('width="450"')&&!$('preview').querySelector('iframe');`));
        check('optional iframe preview only on explicit click',await run("$('live-preview').click();const frame=$('preview').querySelector('iframe');const valid=frame?.src==='https://discord.com/widget?id=123456789012345678&theme=dark';frame?.remove();return valid;"));
        check('WidgetForge renders Arabic and toggles direction',await run("const ar=document.documentElement.dir==='rtl';$('btn-lang').click();return ar&&document.documentElement.dir==='ltr';"));
      }
    });
    const failed=checks.filter(([,p])=>!p).length;failures+=failed;
    results[tool]={title:`SELFTEST ${checks.length} ${failed?'FAIL':'PASS'}`,details:checks.map(([n,p])=>`${p?'PASS':'FAIL'} ${n}`).join('\n')};
  }
}

await selftestPage('commandforge', 'commandforge/');
await selftestPage('permforge', 'permforge/');
await hubCheck();
await newToolChecks();

for (const [name, r] of Object.entries(results)) {
  console.log(`== ${name}: ${r.title}`);
  console.log(r.details);
}
console.log(failures ? `\n${failures} page(s) FAILED` : '\nAll browser checks passed');
stop();
if(chrome.exitCode===null)await new Promise(resolve=>chrome.once('exit',resolve));
await rm(profile,{recursive:true,force:true});
process.exit(failures ? 1 : 0);
