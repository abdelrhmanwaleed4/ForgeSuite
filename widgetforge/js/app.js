import { el, copyText, download } from '../../shared/js/ui.js';
import { setup, by } from '../../shared/js/next.js';
import { INITIAL, WIDGET_STYLES, inviteURL, widgetMarkup, publicFields, widgetDocument } from './model.js';
const {i18n,t,notify,read,write}=setup({
 intro:['Make an invite banner or embed an official Discord server widget on your website.','اعمل بانر دعوة أو حط ودجت ديسكورد الرسمي على موقعك.'],previewSub:['Updates as you design','بتتحدّث وإنت بتعدّل'],editSub:['Choose a format, preview it, then copy the HTML','اختار الشكل، شوف المعاينة، وبعدين انسخ الـHTML'],
 format:['Widget format','نوع الودجت'],banner:['Custom invite banner','بانر دعوة مخصص'],badge:['Discord image widget','ودجت ديسكورد كصورة'],iframe:['Discord panel (iframe)','لوحة ديسكورد (iframe)'],guild:['Discord server ID','آي دي السيرفر'],load:['Use data','استخدم البيانات'],
 importPublic:['Optional: fill from public widget JSON','اختياري: املأ من JSON الودجت العام'],publicHint:['Paste widget JSON. Only the name, online count snapshot and invite URL are used.','الصق JSON الودجت. هنستخدم الاسم، وعدد المتصلين وقتها، ولينك الدعوة بس.'],
 widgetHelp:['Enable the server widget in Discord and enter the server ID. Loading the official panel connects to Discord and can generate a widget invite if an invite channel is configured.','فعّل الودجت في إعدادات السيرفر واكتب الآي دي. عرض لوحة ديسكورد الرسمية بيتصل بديسكورد وممكن يولّد دعوة للودجت لو متحدد روم دعوة.'],
 name:['Server name','اسم السيرفر'],desc:['Description','وصف السيرفر'],invite:['Discord invite link (optional)','لينك دعوة ديسكورد (اختياري)'],label:['Join button text','الكلام على زر الدعوة'],theme:['Panel theme','ثيم اللوحة'],dark:['Dark','غامق'],light:['Light','فاتح'],style:['Image style','شكل الصورة'],width:['Width (px)','العرض (px)'],height:['Height (px)','الارتفاع (px)'],
 previewOnline:['Load Discord preview','حمّل معاينة ديسكورد'],previewNote:['Online preview is off. Use the preview button to connect to Discord.','المعاينة الأونلاين مقفولة. دوس زر المعاينة عشان تحمل من ديسكورد.'],previewFail:['Discord did not return an image. Check the server ID, widget settings and connection.','الصورة ما ظهرتش. راجع الآي دي وتفعيل الودجت والاتصال.'],guildRequired:['Enter a valid server ID to generate this widget.','اكتب آي دي سيرفر صحيح عشان تطلّع كود الودجت.'],badInvite:['Use a link from discord.gg or discord.com/invite, or leave it blank.','استخدم لينك من discord.gg أو discord.com/invite، أو سيبه فاضي.'],
 copy:['Copy HTML','انسخ HTML'],download:['Download HTML','نزّل HTML'],code:['View generated HTML','شوف كود HTML'],badJson:['Could not read the public widget data. Nothing changed.','مقدرتش أقرا بيانات الودجت. مفيش حاجة اتغيّرت.'],dataLoaded:['Public widget data added. Online count is a snapshot, not live.','البيانات اتضافت. عدد المتصلين لقطة من وقتها، مش مباشر.'],
 sampleName:['Your Discord community','مجتمعك على ديسكورد'],sampleDesc:['A place for your team, events and conversations. Add your invite link to show a join button.','مكان يجمع فريقك وفعالياتك وكلامك مع الناس. ضيف لينك الدعوة عشان زر الانضمام يظهر.'],sampleJoin:['Join on Discord','انضم على ديسكورد'],online:['Online at import','متصل وقت الاستيراد'],widget:['Discord server widget','ودجت سيرفر ديسكورد'],privacy:['Custom banners are built on your device. Official widgets connect to Discord when you load their preview or embed them. No bot token or login needed.','البانر المخصص بيتعمل على جهازك. الودجت الرسمي بيتصل بديسكورد وقت المعاينة أو بعد ما تحطه على موقع. مش محتاج توكن ولا تسجيل دخول.'],
});
const KEY='widgetforge-config-v1';
const s={...INITIAL};
try{const saved=JSON.parse(read(KEY));for(const k of Object.keys(INITIAL)){if(typeof saved?.[k]===typeof INITIAL[k] || (k==='count'&&Number.isSafeInteger(saved?.[k])))s[k]=saved[k];}}catch{}
if(!['banner','badge','iframe'].includes(s.kind))s.kind='banner';
const ids={preset:'kind',name:'name',desc:'description',join:'join',invite:'invite',color:'color',guild:'guild',width:'width',height:'height'};
let online=false,lastMarkup='';
const labels=()=>({name:t('sampleName'),desc:t('sampleDesc'),join:t('sampleJoin'),online:t('online'),widget:t('widget'),dir:i18n.lang==='ar'?'rtl':'ltr'});
function render(fresh=false){
 const banner=s.kind==='banner', badge=s.kind==='badge';const opt=badge?'style':'theme';
 if(fresh){
  for(const [id,k] of Object.entries(ids))by(id).value=s[k];
  by('theme').replaceChildren(...(badge?WIDGET_STYLES:['dark','light']).map(key=>el('option',{value:key},badge?key:t(key))));
  by('theme').value=s[opt];
 }
 by('theme-label').textContent=t(opt);by('banner-fields').hidden=!banner;by('guild-field').hidden=banner;by('platform-fields').hidden=banner;by('height-field').hidden=badge;
 const bad=banner&&s.invite.trim()&&!inviteURL(s.invite);
 const html=bad?'':widgetMarkup(s,labels());
 for(const id of ['copy','download','live-preview'])by(id).disabled=!html;
 by('code').value=html;
 const preview=by('preview');
 if(banner){
    preview.innerHTML=widgetMarkup(s,labels());
    const link=preview.querySelector('a');if(!link){preview.querySelector('section').append(el('span',{class:'forge-demo-join'},`${s.join.trim()||t('sampleJoin')} ↗`));}if(link){link.removeAttribute('href');link.setAttribute('aria-disabled','true');}
    lastMarkup='';
 }else if(!online||!html){
    preview.replaceChildren(el('p',{class:'forge-demo'},t(html?'previewNote':'guildRequired')));lastMarkup='';
 }else if(lastMarkup!==html){
    preview.innerHTML=html;lastMarkup=html;
    preview.querySelector('img')?.addEventListener('error',()=>preview.replaceChildren(el('p',{class:'forge-demo'},t('previewFail'))));
 }
 if(bad)notify('badInvite');
}
const persist=()=>write(KEY,JSON.stringify(s));
for(const [id,k] of Object.entries(ids)){by(id).addEventListener(id==='preset'?'change':'input',()=>{
 s[k]=['width','height'].includes(k)?Number(by(id).value)||INITIAL[k]:by(id).value;
 if(id==='preset'||id==='guild')online=false;
 notify('');persist();render(id==='preset');
});}
by('theme').onchange=()=>{s[s.kind==='badge'?'style':'theme']=by('theme').value;online=false;notify('');persist();render();};
by('live-preview').onclick=()=>{online=true;lastMarkup='';render();};
by('load').onclick=()=>{try{const text=by('public-json').value;if(text.length>256000)throw Error();Object.assign(s,publicFields(text));by('public-json').value='';persist();render(true);notify('dataLoaded');}catch{notify('badJson');}};
by('copy').onclick=async()=>{if(!by('code').value)return;const ok=await copyText(by('code').value,by('copy'),t('copied'));if(ok==='execcommand-fail'){by('widget-code').open=true;by('code').focus();by('code').select();notify('copyFail');}};
by('download').onclick=()=>{if(by('code').value)download('WidgetForge-Export.html',widgetDocument(by('code').value,labels()),'text/html');};
i18n.onChange(()=>{notify('');render(true);});render(true);
