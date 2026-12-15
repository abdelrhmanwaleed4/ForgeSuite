import { createI18n, wireLangButton } from './ui.js';
export const by = (id) => document.getElementById(id);
export function setup(pairs) {
  const core = {suite:['Suite home','صفحة الأدوات'], color:['Color','اللون'], preview:['Preview','المعاينة'], edit:['Edit settings','عدّل الإعدادات'], name:['Name','الاسم'], copied:['Copied','اتنسخ'], copyFail:['Could not copy. Select the code and copy it manually.','النسخ ما اشتغلش. حدّد الكود وانسخه يدويًا.']};
  const strings = Object.fromEntries(['en','ar'].map((lang,index) => [lang,Object.fromEntries(Object.entries({...core,...pairs}).map(([key,pair]) => [key,pair[index]]))]));
  const i18n = createI18n(strings, {defaultLang:'ar'});
  let storage;
  try { if(!new URLSearchParams(location.search).has('selftest')) storage=localStorage; } catch {}
  wireLangButton(i18n);
  i18n.apply();
  return {i18n, t: key => i18n.t(key), notify: (key) => {by('status').hidden=!key;by('status').textContent=key ? i18n.t(key) : '';}, read: (key)=> storage?.getItem(key), write: (key,v)=>{try{storage?.setItem(key,v);}catch{}}};
}
