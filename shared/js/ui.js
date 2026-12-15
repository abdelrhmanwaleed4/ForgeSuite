// ui.js — shared Forge Suite helpers: i18n, DOM, clipboard, download. Pure module.

const SVG_NS = 'http://www.w3.org/2000/svg';
const SVG_TAGS = new Set(['svg', 'path', 'circle', 'rect', 'use', 'symbol', 'g', 'line', 'polyline', 'polygon', 'ellipse', 'defs', 'title']);

export function el(tag, attrs = {}, ...children) {
  const node = SVG_TAGS.has(tag) ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key === 'html') node.innerHTML = value;
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2), value);
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else node.setAttribute(key, value);
  }
  for (const child of children.flat(9)) {
    if (child == null || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

export const LANG_KEY = 'forge-suite-lang';

export function createI18n(strings, { defaultLang = 'en' } = {}) {
  const forced = new URLSearchParams(location.search).get('lang');
  let stored;
  try { stored = localStorage.getItem(LANG_KEY); } catch {}
  let lang = (forced && strings[forced]) ? forced : (stored || defaultLang);
  if (!strings[lang]) lang = defaultLang;
  const listeners = new Set();
  const i18n = {
    get lang() { return lang; },
    strings,
    t(key) {
      const pack = strings[lang] || {};
      const fallback = strings.en || {};
      const value = pack[key] ?? fallback[key];
      return typeof value === 'string' ? value : (fallback[key] ?? key);
    },
    pick(pair) {
      if (pair == null) return '';
      if (typeof pair === 'string') return pair;
      return pair[lang] ?? pair.en ?? Object.values(pair)[0] ?? '';
    },
    setLang(next) {
      if (!strings[next] || next === lang) return;
      lang = next;
      try { localStorage.setItem(LANG_KEY, next); } catch {}
      i18n.apply();
      listeners.forEach((fn) => fn(lang));
    },
    toggle() { i18n.setLang(lang === 'ar' ? 'en' : 'ar'); },
    onChange(fn) { listeners.add(fn); },
    apply(root = document) {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      root.querySelectorAll('[data-i18n]').forEach((node) => { node.textContent = i18n.t(node.dataset.i18n); });
      root.querySelectorAll('[data-i18n-placeholder]').forEach((node) => { node.setAttribute('placeholder', i18n.t(node.dataset.i18nPlaceholder)); });
      root.querySelectorAll('[data-i18n-aria]').forEach((node) => { node.setAttribute('aria-label', i18n.t(node.dataset.i18nAria)); });
      root.querySelectorAll('[data-i18n-title]').forEach((node) => { node.setAttribute('title', i18n.t(node.dataset.i18nTitle)); });
      const btn = document.getElementById('btn-lang');
      if (btn) btn.textContent = lang === 'ar' ? 'English' : 'العربية';
    },
  };
  return i18n;
}

export function wireLangButton(i18n) {
  const btn = document.getElementById('btn-lang');
  if (btn) btn.addEventListener('click', () => i18n.toggle());
}

// Clipboard with a real fallback, mirroring EmbedForge: records which path ran.
export async function copyText(text, btn, doneLabel) {
  const restore = btn ? btn.textContent : '';
  let path = 'execcommand-fail';
  try {
    await navigator.clipboard.writeText(text);
    path = 'clipboard';
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:0;inset-inline-start:0;opacity:0';
    document.body.appendChild(area);
    area.select();
    try { path = document.execCommand('copy') ? 'execcommand-ok' : 'execcommand-fail'; }
    catch { path = 'execcommand-fail'; }
    area.remove();
  }
  if (btn) {
    btn.dataset.path = path;
    if (path !== 'execcommand-fail' && doneLabel) {
      btn.textContent = doneLabel;
      setTimeout(() => { btn.textContent = restore; }, 1400);
    }
  }
  return path;
}

export function download(filename, text, type = 'application/json') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function debounce(fn, ms = 120) {
  let timer = 0;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
