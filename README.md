# Forge Suite — أدوات مطوّري ديسكورد

A family of free, private, local-first tools for Discord developers.
مجموعة أدوات مجانية لمطوّري ديسكورد — كل أداة تشتغل لوحدها من المتصفح، من غير تسجيل دخول أو توكن، ومن غير ما يترفع أي شيء.

## The tools | الأدوات

| Tool | What it does | ماذا تفعل |
| --- | --- | --- |
| **CommandForge** | Visual slash-command designer: options, choices, subcommands & groups, live Discord preview, 12 bilingual templates, discord.js / discord.py / API JSON export + registration scripts. | مصمّم أوامر سلاش بالشكل: خيارات واختيارات وأوامر فرعية ومجموعات، معاينة حية، ١٢ قالب ثنائي اللغة، وتصدير كود جاهز. |
| **PermForge** | Permission lab: calculator for all 52 documented permissions, role + channel-overwrite simulator with step-by-step explanation, bot presets and an OAuth2 invite-link generator. | مختبر صلاحيات: حاسبة لكل الصلاحيات الـ٥٢، محاكي رتب وأوفرايدات بشرح خطوة بخطوة، إعدادات جاهزة ومولّد روابط دعوة. |
| **RoleForge** | Role hierarchy planner: starter layouts, add/copy/reorder roles, color and member-list settings, permission search, JSON import/export and open a selected role in PermForge. | خطّط لترتيب الرتب وألوانها وصلاحياتها، واحفظ الخطة أو افتح رقم الصلاحيات في PermForge. |
| **WidgetForge** | Custom invite banners, five official image styles, and a Discord iframe. Make a banner by hand or paste public widget JSON. Copy HTML or download a complete page. | اعمل بانر دعوة أو ودجت ديسكورد رسمي. انسخ HTML أو نزّل صفحة كاملة. |
| **EmbedForge** | The published embed studio (separate repo): github.com/abdelrhmanwaleed4/EmbedForge | استوديو الإيمبيدات المنشور (مستودع مستقل). |

The ticket workflow connects them: design `/ticket` in CommandForge, design its panel embed in EmbedForge and paste the JSON into the command's sample reply, then check the bot's permissions in PermForge. Start a staff role plan from the ticket template in RoleForge, or use WidgetForge to add an existing Discord invite to a website.

## Run it | التشغيل

**Run offline from GitHub (no install):**

1. Click **Code → Download ZIP**, or [download the ZIP directly](https://github.com/abdelrhmanwaleed4/ForgeSuite/archive/refs/heads/main.zip).
2. Extract the whole ZIP, keeping the `dist-standalone` folder next to the launcher.
3. Double-click `Forge-Suite-Hub.html` in the extracted `ForgeSuite-main` folder. You can also open `dist-standalone/Forge-Suite-Hub.html` directly. Do not open `index.html` for offline use.

**التشغيل من GitHub من غير إنترنت أو تثبيت:** اختار **Code → Download ZIP** أو [نزّل الملف مباشرة](https://github.com/abdelrhmanwaleed4/ForgeSuite/archive/refs/heads/main.zip). فكّ ضغط الملف بالكامل، وبعدها افتح `Forge-Suite-Hub.html` بدبل كليك من فولدر `ForgeSuite-main`. خلّي فولدر `dist-standalone` جنب ملف التشغيل، وما تفتحش `index.html` للتشغيل من غير إنترنت.

CommandForge, PermForge, RoleForge and WidgetForge's custom banner editor work offline. EmbedForge is a separate download; opening external links or loading official Discord widget previews requires internet access.

**From source:** serve this folder with any static server (`python3 -m http.server`) and open `index.html`. ES modules need HTTP(S), not `file://`.

### RoleForge and WidgetForge | الأداتان الجديدتان

- To save your RoleForge plan, download JSON. Import it back into RoleForge on another device. This is a design file, not a Discord import format. The tool does not apply roles to a server.
- To make a custom WidgetForge banner, fill in the name and description and paste an existing Discord invite if you want a join button. You can optionally paste the Discord widget JSON; its count is a snapshot. Usernames and channels in that data are not saved.
- For the official Discord image or panel, turn on the widget in Discord’s server settings and paste the server ID. Use the online preview button to load the result from Discord. If a widget invite channel is configured, loading the official panel may generate a widget invite. [Discord’s widget docs](https://docs.discord.com/developers/resources/guild) explain the widget settings and image styles.
- Copy the HTML into your site, or open the downloaded HTML to try it. The custom banner does not need a connection except when a visitor follows its invite. The official widget needs Discord to load.

## Tests | الاختبارات

- `node tests/run-tests.mjs` — 62 unit checks (model, validation, codegen, permissions math, overwrite resolution, presets).
- `node tests/next-tests.mjs` — 24 unit checks for roles, project validation, and widget HTML.
- `node tests/browser-suite-test.mjs` — 51 Chrome checks, including standalone tool navigation and exports.

## Privacy | الخصوصية

Editing happens in the browser; draft state is saved locally when browser storage is available. No accounts or tokens. Official widget previews and embeds load from Discord.

License: MIT (see LICENSE). Bundled fonts under their own licenses (see FONT-LICENSES.txt).
