import { el, download } from '../../shared/js/ui.js';
import { setup, by } from '../../shared/js/next.js';
import { PERMISSIONS, bitOf } from '../../permforge/js/perms.js';
import { PALETTE, PRESETS, ROLE_LIMIT, NEW_ROLE, roleFromPreset, rolePlan, parseRoles, moveRole } from './model.js';
const { i18n,t,notify,read,write }=setup({
 intro:['Design your Discord role hierarchy before touching server settings.','جهّز شكل وترتيب وصلاحيات رتب ديسكورد قبل ما تغيّر أي حاجة على السيرفر.'],
 previewSub:['Hierarchy, highest role first','ترتيب الرتب، الأعلى فوق'],editSub:['Pick a starting setup or build your own','ابدأ بقالب جاهز أو ابنِ الرتب بنفسك'],
 preset:['Starting template','قالب البداية'],apply:['Use template','استخدم القالب'],roles:['Roles','الرتب'],add:['+ Add role','+ ضيف رتبة'],up:['↑ Move up','↑ طلّع فوق'],down:['↓ Move down','↓ نزّل تحت'],duplicate:['Duplicate','كرّر'],remove:['Remove','احذف'],
 hoist:['Show separately in member list','اعرض الرتبة في قسم منفصل'],mention:['Anyone can mention this role','أي حد يقدر يعمل منشن للرتبة'],perms:['Edit role permissions','عدّل صلاحيات الرتبة'],search:['Search permissions','دوّر على صلاحية'],inPerm:['Check these bits in PermForge ↗','راجع الرقم ده في PermForge ↗'],risks:['This role has elevated permissions. Check which ones you really need before granting them.','الرتبة دي فيها صلاحيات قوية. راجع إيه اللي محتاجه فعلًا قبل ما تديها لحد.'],
 export:['Download plan JSON','نزّل الخطة JSON'],import:['Open saved plan','افتح خطة محفوظة'],bad:['Could not read this RoleForge plan. Nothing changed.','الملف مش خطة RoleForge سليمة. مفيش حاجة اتغيّرت.'],loaded:['Plan loaded.','الخطة اتحمّلت.'],empty:['No roles yet. Add a role or use a template.','لسه مفيش رتب. ضيف رتبة أو اختار قالب.'],untitled:['Untitled role','رتبة من غير اسم'],confirm:['Replace the current role plan? Download it first if you want to keep it.','تستبدل الخطة الحالية؟ نزّلها الأول لو عايز تحتفظ بيها.'],invalidName:['Give each role a name before exporting.','سمّي كل رتبة قبل ما تنزّل الخطة.'],privacy:['This is a planner, not a Discord sync. The JSON file stores your design; it does not create roles or grant permissions.','دي أداة تخطيط، مش ربط بديسكورد. ملف JSON بيحفظ التصميم؛ ما بينشئش رتب ولا بيدي صلاحيات.'],
});
const KEY='roleforge-plan-v1';
let roles=roleFromPreset('ticket');
try {const saved=read(KEY);if(saved) roles=parseRoles(saved,{draft:true});}catch{}
let index=0;
const active=()=>roles[index];
function persist(){write(KEY,rolePlan(roles));}
function sync(){
 by('preview').replaceChildren(roles.length?el('ol',{class:'forge-role-list'},roles.map((r,i)=>{
   const bits=BigInt(r.permissions);const count=PERMISSIONS.filter(p=>Boolean(bits&bitOf(p))).length;
   return el('li',{class:`forge-role${i===index?' is-selected':''}`},el('span',{class:'forge-role-swatch',style:`--role-color:${r.color}`,'aria-hidden':'true'}),
    el('div',{},el('strong',{},el('bdi',{},r.name||t('untitled'))),el('small',{},`${count} ${i18n.lang==='ar'?'صلاحيات':'permissions'}${r.hoist?` · ${i18n.lang==='ar'?'قسم منفصل':'separate group'}`:''}`)),el('span',{class:'forge-rank'},String(i+1).padStart(2,'0')));
 })):el('p',{class:'forge-demo'},t('empty')));
 const r=active();
 const canAdd=roles.length<ROLE_LIMIT;
 for(const id of ['name','color','hoist','mention','perm-search','remove','up','down','dup']) by(id).disabled=!r;
 by('add').disabled=!canAdd;
 by('up').disabled=!r||index===0;by('down').disabled=!r||index===roles.length-1;by('dup').disabled=!r||!canAdd;
 const selected=by('roles').children[index]; if(selected) selected.textContent=r.name||t('untitled');
 by('bits').textContent=r?.permissions??'0';
 by('perm-bridge').href='../permforge/'+`?perms=${r?.permissions??'0'}&lang=${i18n.lang}`;
 by('risk').hidden=!r||!PERMISSIONS.some(p=>p.priv&&(BigInt(r.permissions)&bitOf(p)));
}
function renderPerms(){
 const q=by('perm-search').value.trim().toLowerCase(), r=active();
 by('perm-list').replaceChildren(...(!r?[]:PERMISSIONS.filter(p=>`${p.en} ${p.ar} ${p.key}`.toLowerCase().includes(q)).map(p=>{
   const field=el('input',{type:'checkbox',dataset:{key:p.key}});field.checked=Boolean(BigInt(r.permissions)&bitOf(p));
   field.addEventListener('change',()=>{ const old=BigInt(r.permissions); const bit=bitOf(p);r.permissions=String(field.checked?old|bit:old&~bit);persist();sync(); });
   return el('label',{},field,el('span',{},p[i18n.lang], ' ',el('code',{dir:'ltr'},p.key)));
 })));
}
function render(){
 const r=active();
 by('roles').replaceChildren(...roles.map((role,i)=>el('button',{type:'button',class:'secondary','aria-pressed':String(i===index),dataset:{role:i},onclick:()=>{index=i;render();by('roles').children[i]?.focus();}},role.name||t('untitled'))));
 by('palette').replaceChildren(...PALETTE.map(color=>{const b=el('button',{type:'button',style:`--swatch:${color}`,title:color,'aria-label':`${t('color')} ${color}`,onclick:()=>{r.color=color;by('color').value=color;persist();sync();}});b.disabled=!r;return b;}));
 by('name').value=r?.name??'';by('color').value=r?.color??PALETTE[5];by('hoist').checked=!!r?.hoist;by('mention').checked=!!r?.mention;
 renderPerms();sync();
}
function renderPresets(){const val=by('preset').value;by('preset').replaceChildren(...Object.entries(PRESETS).map(([k,v])=>el('option',{value:k},v.label[i18n.lang==='ar'?1:0])));if(val in PRESETS)by('preset').value=val;}
for(const id of ['name','color','hoist','mention']) by(id).addEventListener('input',()=>{active()[id]=['hoist','mention'].includes(id)?by(id).checked:by(id).value;persist();sync();});
by('perm-search').addEventListener('input',renderPerms);
function commit(){persist();render();notify('');}
by('add').onclick=()=>{if(roles.length>=ROLE_LIMIT)return;roles.splice(index,0,NEW_ROLE());commit();by('name').focus();};
by('up').onclick=()=>{index=moveRole(roles,index,-1);commit();if(by('up').disabled)by('down').focus();};
by('down').onclick=()=>{index=moveRole(roles,index,1);commit();if(by('down').disabled)by('up').focus();};
by('dup').onclick=()=>{if(!active()||roles.length>=ROLE_LIMIT)return;const copy={...active()};roles.splice(++index,0,copy);commit();by('name').focus();};
by('remove').onclick=()=>{roles.splice(index,1);index=Math.max(0,Math.min(index,roles.length-1));commit();if(by('remove').disabled)by('add').focus();};
by('apply').onclick=()=>{if(roles.length&&!confirm(t('confirm')))return;roles=roleFromPreset(by('preset').value);index=0;commit();};
by('export').onclick=()=>{
  try {const text=rolePlan(roles);parseRoles(text);download('RoleForge-Plan.json',text);notify('');}catch{notify('invalidName');}
};
by('import').onclick=()=>by('file').click();
by('file').onchange=async(ev)=>{
 const f=ev.target.files[0];ev.target.value='';if(!f)return;
 try{if(f.size>128000)throw Error();const next=parseRoles(await f.text());if(roles.length&&!confirm(t('confirm')))return;roles=next;index=0;commit();notify('loaded');}catch{notify('bad');}
};
i18n.onChange(()=>{renderPresets();render();notify('');});renderPresets();render();
