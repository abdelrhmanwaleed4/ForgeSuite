import { ALL_PERMISSIONS, bitOf, permByKey } from '../../permforge/js/perms.js';
export const PALETTE=['#a99df6','#6ecaf7','#66d7af','#f9cc87','#fd98af','#ece8df'];
export const ROLE_LIMIT=50;
const r=(name,color,keys=[],hoist=false,mention=false)=>({name,color,hoist,mention,permissions:String(keys.reduce((flags,key)=>flags|bitOf(permByKey(key)),0n))});
const common=['view_channel','send_messages','read_message_history','use_application_commands'];
export const PRESETS={
  ticket:{label:['Ticket support','فريق التذاكر'],roles:[r('Ticket Lead',PALETTE[0],[...common,'manage_channels','manage_threads'],true),r('Support Team',PALETTE[1],[...common,'embed_links','attach_files'],true),r('Verified',PALETTE[2],common),r('New Member',PALETTE[3],['view_channel','read_message_history'])]},
  community:{label:['Community','مجتمع'],roles:[r('Moderator',PALETTE[4],[...common,'manage_messages','moderate_members'],true),r('Events',PALETTE[0],[...common,'create_events']),r('Member',PALETTE[2],common)]},
  game:{label:['Gaming clan','فريق ألعاب'],roles:[r('Team Captain',PALETTE[3],[...common,'connect','speak','move_members'],true),r('Squad',PALETTE[1],[...common,'connect','speak']),r('Spectator',PALETTE[5],['view_channel','connect'])]},
  empty:{label:['Blank plan','خطة فاضية'],roles:[]},
};
export const roleFromPreset=(key)=>structuredClone(PRESETS[key].roles);
export const NEW_ROLE=()=>r('New Role',PALETTE[5]);
export function rolePlan(roles){return JSON.stringify({type:'roleforge-plan',version:1,order:'highest-first',roles},null,2);}
export function parseRoles(text, {draft=false}={}){
  const data=JSON.parse(text);
  if(data?.type!=='roleforge-plan'||data.version!==1||data.order!=='highest-first'||!Array.isArray(data.roles)||data.roles.length>ROLE_LIMIT) throw Error('Invalid RoleForge project');
  return data.roles.map((r)=>{
    if (!r || typeof r.name!=='string'||(!draft&&!r.name.trim())||r.name.length>100||typeof r.color!=='string'||!/^#[0-9a-f]{6}$/i.test(r.color)||typeof r.permissions!=='string'||!/^\d{1,20}$/.test(r.permissions)||typeof r.hoist!=='boolean'||typeof r.mention!=='boolean') throw Error('Invalid role');
    const bits=BigInt(r.permissions);
    if ((bits & ~ALL_PERMISSIONS)!==0n) throw Error('Unknown permission bits');
    return {name:r.name,color:r.color,permissions:bits.toString(),hoist:r.hoist,mention:r.mention};
  });
}
export function moveRole(roles,index,offset){
  const next=index+offset;
  if(index<0||index>=roles.length||next<0||next>=roles.length) return index;
  [roles[index],roles[next]]=[roles[next],roles[index]];
  return next;
}
