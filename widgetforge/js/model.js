export const WIDGET_STYLES=['shield','banner1','banner2','banner3','banner4'];
export const INITIAL={kind:'banner',name:'',description:'',join:'',invite:'',color:'#a99df6',guild:'',theme:'dark',style:'banner2',width:350,height:500,count:null};
export const esc=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function inviteURL(text){
  const match=/^https:\/\/(?:discord\.gg\/|(?:www\.)?discord\.com\/invite\/)([a-z0-9-]{2,64})\/?$/i.exec(text.trim());
  return match?`https://discord.gg/${match[1]}`:'';
}
export const snowflake=(text)=>/^[1-9]\d{16,19}$/.test(text)&&BigInt(text)<=18446744073709551615n;
export function widgetURL(s){
  if(!snowflake(s.guild))return '';
  if(s.kind==='badge')return `https://discord.com/api/guilds/${s.guild}/widget.png?style=${WIDGET_STYLES.includes(s.style)?s.style:'shield'}`;
  if(s.kind==='iframe')return `https://discord.com/widget?id=${s.guild}&theme=${s.theme==='light'?'light':'dark'}`;
  return '';
}
const size=(value,min,max,def)=>Number.isFinite(Number(value))&&String(value).length?Math.min(max,Math.max(min,Math.round(Number(value)))):def;
export function widgetMarkup(s, labels){
  if(s.kind==='banner'){
    const name=s.name.trim()||labels.name, desc=s.description.trim()||labels.desc, join=s.join.trim()||labels.join;
    const color=/^#[0-9a-f]{6}$/i.test(s.color)?s.color:INITIAL.color;
    const url=inviteURL(s.invite);
    const count=Number.isSafeInteger(s.count)&&s.count>=0 ? `<span style="color:#a4ecc7;font-size:13px">● ${esc(labels.online)}: ${s.count}</span>`:'';
    return `<section dir="${labels.dir==='rtl'?'rtl':'ltr'}" aria-label="${esc(name)}" style="box-sizing:border-box;max-width:580px;margin:0 auto;padding:23px;border:1px solid ${color};border-radius:18px;color:#f5f2ea;background:radial-gradient(ellipse at top,${color}2c,transparent 79%),#14131b;font:15px/1.6 system-ui,sans-serif;overflow-wrap:anywhere"><div style="display:inline-block;padding:4px 10px;border:1px solid ${color};border-radius:50px;color:#fff;font-size:11px;font-weight:700;letter-spacing:.08em">DISCORD</div><h3 dir="auto" style="color:#fff;font-size:25px;line-height:1.25;margin:12px 0 6px">${esc(name)}</h3><p dir="auto" style="color:#e0dfea;margin:0 0 15px">${esc(desc).replace(/\r?\n/g,'<br>')}</p><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#eeeaf5;color:#17151e;padding:8px 14px;border-radius:8px;text-decoration:none;font-weight:700">${esc(join)} ↗</a>`:''}${count}</div></section>`;
  }
  const src=widgetURL(s);
  if(!src)return '';
  const width=size(s.width,180,900,350);
  if(s.kind==='badge')return `<img src="${esc(src)}" alt="${esc(labels.widget)}" style="width:${width}px;max-width:100%;height:auto" loading="lazy" referrerpolicy="no-referrer">`;
  return `<iframe title="${esc(labels.widget)}" src="${esc(src)}" width="${width}" height="${size(s.height,200,900,500)}" style="max-width:100%;border:0" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"></iframe>`;
}
export function publicFields(text){
 const data=JSON.parse(text);
 if(!data||typeof data.name!=='string'||!data.name.trim()||!Number.isSafeInteger(data.presence_count)||data.presence_count<0)throw Error('Invalid widget data');
 return {name:data.name.slice(0,85),count:data.presence_count,invite:typeof data.instant_invite==='string'?inviteURL(data.instant_invite):''};
}
export function widgetDocument(markup, labels){
 return `<!doctype html>\n<html lang="${labels.dir==='rtl'?'ar':'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(labels.widget)}</title></head><body style="background:#111;color:white;margin:0;padding:20px">${markup}</body></html>`;
}
