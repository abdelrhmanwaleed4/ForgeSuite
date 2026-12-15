// hub.js — Forge Suite entry page.
import { createI18n, wireLangButton, el } from './shared/js/ui.js';

const STRINGS = {
  en: {
    tools: 'Suite tools',
    navCommand: 'CommandForge',
    navPerm: 'PermForge',
    navEmbed: 'EmbedForge',
    heroCaption: 'A family of free tools for Discord developers. Each project works on its own, right in your browser. No login or bot token.',
    step1num: 'STEP 01 — COMMANDFORGE',
    step1title: 'Design the command',
    step1copy: 'Build /ticket with its options, then copy ready discord.js or discord.py code.',
    step2num: 'STEP 02 — EMBEDFORGE',
    step2title: 'Design the reply',
    step2copy: 'Shape the ticket panel embed with a live Discord preview, export JSON or code.',
    step3num: 'STEP 03 — PERMFORGE',
    step3title: 'Check the permissions',
    step3copy: 'Confirm the bot can create ticket channels and send embeds before you deploy.',
    privacyTitle: 'Private by design. ',
    privacyCopy: 'Your commands, roles and permission plans stay on your device. Official widgets connect to Discord when you load them.',
    footerBy: 'Made by Abdelrhman Waleed',
    footerContact: 'Contact & more projects ↗',
    open: 'Open tool',
    visit: 'Visit site',
    soon: 'SOON',
    live: 'READY',
    github: 'Source',
    statusLive: 'LIVE',
  },
  ar: {
    tools: 'أدوات المجموعة',
    navCommand: 'كوماند فورج',
    navPerm: 'بيرم فورج',
    navEmbed: 'إيمبيد فورج',
    heroCaption: 'مجموعة أدوات مجانية لمطوّري ديسكورد. كل مشروع يشتغل لوحده من المتصفح، من غير تسجيل دخول أو توكن.',
    step1num: 'الخطوة 01 — كوماند فورج',
    step1title: 'صمّم الأمر',
    step1copy: 'ابني أمر ‎/ticket بخياراته، وانسخ كود discord.js أو discord.py جاهز.',
    step2num: 'الخطوة 02 — إيمبيد فورج',
    step2title: 'جهّز الرسالة',
    step2copy: 'صمّم إيمبيد لوحة التذاكر مع معاينة حية بشكل ديسكورد، وصدّره JSON أو كود.',
    step3num: 'الخطوة 03 — بيرم فورج',
    step3title: 'راجع الصلاحيات',
    step3copy: 'اتأكد إن البوت يقدر ينشئ رومات التذاكر ويرسل الإيمبيدات قبل التشغيل.',
    privacyTitle: 'خصوصيتك أولًا. ',
    privacyCopy: 'أوامرك ورتبك وخطط الصلاحيات بتفضل على جهازك. الودجت الرسمي بيتصل بديسكورد وقت ما تحمّله.',
    footerBy: 'من صنع عبدالرحمن وليد',
    footerContact: 'للتواصل وباقي المشاريع ↗',
    open: 'افتح الأداة',
    visit: 'زيارة الموقع',
    soon: 'قريبًا',
    live: 'جاهز',
    github: 'المصدر',
    statusLive: 'منشور',
  },
};

const TOOLS = [
  {
    icon: 'i-slash', name: ['Command', 'Forge'],
    status: 'live',
    href: 'commandforge/',
    desc: { en: 'Slash-command designer. Build commands, options and subcommands visually and get working code.', ar: 'مصمّم أوامر السلاش. ابنِ الأوامر والخيارات والأوامر الفرعية بالشكل، وخد كود شغال.' },
    feats: [
      { en: 'Every option type, choices & limits', ar: 'كل أنواع الخيارات والاختيارات والحدود' },
      { en: 'discord.js + discord.py + API JSON', ar: 'كود discord.js وdiscord.py وJSON' },
      { en: '12 bilingual command templates', ar: '١٢ قالب أمر جاهز بالعربي والإنجليزي' },
    ],
  },
  {
    icon: 'i-embed', name: ['Embed', 'Forge'],
    status: 'live',
    href: 'https://github.com/abdelrhmanwaleed4/EmbedForge',
    external: true,
    desc: { en: 'Discord embed studio with live preview, 28 templates and a chat-log viewer.', ar: 'استوديو إيمبيدات ديسكورد بمعاينة حية و٢٨ قالب وعارض سجلات.' },
    feats: [
      { en: 'Pixel-accurate Discord preview', ar: 'معاينة مطابقة لشكل ديسكورد' },
      { en: 'Code export in 3 formats', ar: 'تصدير الكود بثلاث صيغ' },
      { en: 'Chat log viewer with redaction', ar: 'عارض سجلات مع إخفاء البيانات' },
    ],
  },
  {
    icon: 'i-perm', name: ['Perm', 'Forge'],
    status: 'live',
    href: 'permforge/',
    desc: { en: 'Permission lab: calculate integers, simulate channel overwrites and learn why a bot can or cannot act.', ar: 'مختبر الصلاحيات: احسب الأرقام، جرّب أوفرايدات الرومات، وافهم ليه البوت يقدر أو لأ.' },
    feats: [
      { en: 'All 52 permissions, verified bits', ar: 'كل الصلاحيات الـ٥٢ بأرقامها الصحيحة' },
      { en: 'Role + overwrite simulator', ar: 'محاكي الرتب والأوفرايدات' },
      { en: 'Ready bot presets & invite links', ar: 'إعدادات جاهزة وروابط دعوة' },
    ],
  },
  {
    icon: 'i-bot', name: ['', 'FVox'],
    status: 'live',
    href: 'https://fvox-dashboard.vercel.app',
    external: true,
    statusText: 'LIVE',
    desc: { en: 'The suite’s own Discord bot: moderation, tickets, protection and a web dashboard.', ar: 'بوت المجموعة نفسه: إدارة وتذاكر وحماية ولوحة تحكم ويب.' },
    feats: [
      { en: 'Arabic dashboard on Vercel', ar: 'لوحة تحكم عربية على Vercel' },
      { en: 'Full ticket + protection systems', ar: 'أنظمة تذاكر وحماية كاملة' },
    ],
  },
  {
    icon: 'i-role', name: ['Role', 'Forge'],
    status: 'live', href: 'roleforge/',
    desc: { en: 'Plan your roles before making changes in Discord.', ar: 'خطّط لترتيب الرتب وشكلها قبل ما تغيّر أي حاجة في ديسكورد.' },
    feats: [
      { en: 'Role colors, order and permissions', ar: 'ألوان وترتيب وصلاحيات الرتب' },
      { en: 'Templates, JSON export and a PermForge bridge', ar: 'قوالب جاهزة وتصدير JSON وربط بـPermForge' },
    ],
  },
  {
    icon: 'i-widget', name: ['Widget', 'Forge'],
    status: 'live', href: 'widgetforge/',
    desc: { en: 'Make Discord widgets and invite banners for your website.', ar: 'صمّم ودجتات ديسكورد وبنرات دعوة لموقعك.' },
    feats: [
      { en: 'Custom banner and official image or panel', ar: 'بانر مخصص أو صورة أو لوحة رسمية' },
      { en: 'Live design preview and HTML export', ar: 'معاينة للتصميم وتصدير HTML' },
    ],
  },
];

const i18n = createI18n(STRINGS);

function render() {
  i18n.apply();
  document.querySelectorAll('.flow-arrow').forEach((a) => { a.textContent = i18n.lang === 'ar' ? '←' : '→'; });
  const grid = document.getElementById('tool-grid');
  grid.replaceChildren(...TOOLS.map((tool) => {
    const soon = tool.status === 'soon';
    const statusText = tool.statusText ? i18n.t('statusLive') : i18n.t(soon ? 'soon' : 'live');
    return el('article', { class: `tool-card${soon ? ' soon' : ''}` },
      el('div', { class: 'tool-head' },
        el('span', { class: 'tool-mark' }, el('svg', { viewBox: '0 0 24 24' }, el('use', { href: `#${tool.icon}` }))),
        el('h2', {}, tool.name[0], el('span', {}, tool.name[1])),
        el('span', { class: `tool-status${tool.statusText ? ' live' : ''}` }, statusText),
      ),
      el('p', {}, i18n.pick(tool.desc)),
      tool.feats.length ? el('ul', {}, tool.feats.map((f) => el('li', {}, i18n.pick(f)))) : null,
      el('div', { class: 'tool-actions' },
        tool.href ? el('a', {
          class: soon ? 'btn-secondary' : 'btn-primary',
          href: tool.href,
          ...(tool.external ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
        },
          i18n.t(tool.external ? 'visit' : 'open'),
          el('svg', { viewBox: '0 0 24 24' }, el('use', { href: '#i-arrow' })),
        ) : null,
      ),
    );
  }));
}

wireLangButton(i18n);
i18n.onChange(render);
render();
