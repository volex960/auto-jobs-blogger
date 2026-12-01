# وظائف تلقائي — قالب بلوجر للوظائف (مفتوح المصدر)

قالب بلوجر عربي، من اليمين للشمال، سريع، بيتظبط على الموبايل الأول، وبيسحب الوظائف من خلاصة JSON فتتحدّث لوحدها — مع لوحة تحكم كاملة للمصادر والأقسام والشكل.

**ديمو حي:** https://volex960.github.io/auto-jobs-blogger/demo/
**خطوات التركيب بالعربي:** [INSTALL-ar.md](INSTALL-ar.md)
**الترخيص:** MIT

![ديمو](https://img.shields.io/badge/demo-live-brightgreen) ![license](https://img.shields.io/badge/license-MIT-blue)

---

## المميزات

- **RTL عربي بالكامل**، خطوط النظام (مفيش تحميل خطوط خارجية)، أول تحميل خفيف.
- **موبايل أولًا:** عمود واحد على الموبايل، ٢ على التابلت، ٣ على الديسكتوب.
- **وظائف تلقائية:** بيقرأ مصدر JSON (أو أكتر) ويعرضها كروت، مع بحث وأقسام وترتيب و«عرض المزيد».
- **صفحة وظيفة** لكل وظيفة برابط مستقل (`#/job/...`) مع زر تقديم.
- **لوحة تحكم** (`#/dashboard`): إضافة/حذف مصادر واختبارها، إدارة الأقسام، الألوان، عدد الوظائف في الصفحة، استدارة الكروت، الوضع الليلي، وتصدير الإعدادات كـ JSON.
- **وضع ليلي**، حالة تحميل (skeleton)، رسائل خطأ واضحة بالعربي لو المصدر وقع.
- **متغيرات مصمم القوالب:** تتحكم في الألوان والاستدارة من «المظهر ← تخصيص» في بلوجر.
- **صفر اعتماديات مدفوعة.** مفيش jQuery، مفيش خطوط مدفوعة، مفيش سيرفر.

## إيه معنى «تلقائي» على بلوجر بالظبط؟

بلوجر منصة تدوين شبه ثابتة: مفيش سيرفر بيشتغل عندك، ومفيش cron. فـ«تلقائي» ليها ٣ مستويات حقيقية، والقالب بيدعم التلاتة:

| المستوى | إيه اللي بيحصل | السرعة | الظهور في جوجل |
|---|---|---|---|
| **١. سحب عند التحميل** (افتراضي) | المتصفح بيجيب ملف JSON كل ما حد يفتح الصفحة، ويعيد المحاولة كل ٣٠ دقيقة | فوري | الوظائف مش مقالات، فمش بتتأرشف لوحدها |
| **٢. أداة Feed الأصلية** | تحط أداة «Feed» أو «Blog List» في تخطيط بلوجر تشد RSS/Atom من موقع تاني | فوري | لا |
| **٣. استيراد مجدول** (`apps-script/`) | سكربت جوجل بيشتغل كل ساعة وبيعمل **مقالات حقيقية** في بلوجر من نفس المصدر | كل ساعة | أيوه، الوظائف بتتأرشف |

اللي القالب **مش** بيعمله: مفيش قاعدة بيانات، مفيش تسجيل دخول للمشرف، مفيش تعديل على السيرفر. لوحة التحكم بتسجّل التغييرات في المتصفح (localStorage) للتجربة السريعة، ولتثبيتها لكل الزوار بتنسخ الـ JSON وتحطه في بلوك `WAZAEF_CONFIG` جوه القالب (خطوة واحدة في دليل التركيب).

### ملاحظة CORS (مهمة)

المتصفح مش بيسمح لأي موقع يقرأ JSON من موقع تاني إلا لو التاني سامح. علشان كده:

- **شغّال مضمون:** ملف JSON على مستودع GitHub (`raw.githubusercontent.com`) — بيرجّع `Access-Control-Allow-Origin: *`.
- **شغّال كمان:** أي رابط JSON سامح بـ CORS. جرّبه من زر «اختبار» في لوحة التحكم.
- **مش شغّال من المتصفح:** مصادر من غير CORS (كتير من واجهات الـ APIs). الحل: استخدم المستوى ٣ (الاستيراد المجدول) — السكربت بيجيب البيانات من السيرفر، فمفيش مشكلة CORS أصلًا.

## هيكل الملفات

```
theme.xml              ← القالب اللي بتحمله على بلوجر (جاهز، مفيش تعديل عليه)
INSTALL-ar.md          ← خطوات التركيب بالعربي
demo/index.html        ← صفحة الديمو (نفس CSS/JS)
demo/jobs.json         ← بيانات وظائف نموذجية بصيغة الخلاصة
config/site.json       ← مثال لإعدادات الموقع (نفس بلوك WAZAEF_CONFIG)
apps-script/import-jobs.gs ← استيراد مجدول بيعمل مقالات حقيقية
assets/app.css, assets/app.js ← التصميم والمنطق (مشتركين بين الديمو والقالب)
src/theme.tpl + build.py ← مصدر القالب وسكربت البناء (بس لو عايز تعدّل الكود)
```

بعد أي تعديل على `assets/` أو `src/` شغّل:

```bash
python3 build.py    # بيعيد بناء theme.xml
```

## صيغة الخلاصة

مصفوفة وظائف، أو كائن فيه `jobs` (وبيقبل كمان `items`, `data`, `results`, `entries`):

```json
{
  "jobs": [
    {
      "id": "j1",
      "title": "مطوّر واجهات أمامية",
      "company": "شركة نيل سوفت",
      "location": "القاهرة · هجين",
      "type": "دوام كامل",
      "category": "تطوير وبرمجة",
      "salary": "18,000 - 25,000 ج.م",
      "posted": "2026-12-01T10:20:00+02:00",
      "url": "https://example.com/apply",
      "description": "<p>وصف الوظيفة…</p>"
    }
  ]
}
```

أسماء الحقول البديلة مدعومة (`job_title`, `company_name`, `city`, `apply_url`, `date` …)، فتقدر تربط خلاصة جاهزة من غير ما تعدّل بياناتها.

## الترخيص

MIT — استخدمه وعدّل عليه وبيعه، بس سيب حقوق النشر.
<!-- ARABIC-END -->

---

# Wazaef Auto — Arabic jobs template for Blogger (open source)

An RTL Arabic Blogger theme built for job boards. It pulls jobs from a JSON feed so the listings stay current, and ships with a full control dashboard for sources, categories and appearance.

**Live demo:** https://volex960.github.io/auto-jobs-blogger/demo/
**Arabic install guide:** [INSTALL-ar.md](INSTALL-ar.md)
**License:** MIT

## What you get

- Fully RTL Arabic UI, system fonts only (no external font requests), light first paint.
- Mobile-first: 1 column on phones, 2 on tablets, 3 on desktop.
- Automatic jobs: reads one or more JSON feeds, renders cards, with search, category chips, sorting and "load more".
- A shareable job page per listing (`#/job/...`) with an apply button.
- Dashboard at `#/dashboard`: add/remove/test sources, manage categories, accent colour, page size, card radius, dark mode, export config as JSON.
- Dark mode, skeleton loading states, Arabic error messages when a source fails.
- Blogger theme-designer variables for colours and radius (Appearance → Customise).

## What "automatic" really means on Blogger

Blogger is a mostly static blog platform: no server of yours, no cron. Three real levels of automation, all supported here:

1. **Fetch on page load** (default) — the browser reads a JSON file, refreshes every 30 minutes. Instant, but jobs are not blog posts, so they are not indexed on their own.
2. **Native Feed / Blog List gadget** — pull an external RSS/Atom feed into the layout.
3. **Scheduled import** (`apps-script/import-jobs.gs`) — a Google Apps Script timer creates **real Blogger posts** from the same feed. Hourly, and indexed by Google.

There is no database, no admin login and no server-side editing. The dashboard saves changes in the browser (localStorage) for quick preview; to make them permanent for every visitor you paste the exported JSON into the `WAZAEF_CONFIG` block inside the theme.

### CORS caveat

Browsers block cross-origin JSON unless the source allows it. A JSON file on GitHub (`raw.githubusercontent.com`) works. Many third-party job APIs do not send CORS headers, so use the scheduled import for those — it runs server-side and never hits CORS.

## Feed format

An array of jobs, or an object with `jobs` (`items`, `data`, `results`, `entries` also accepted). Field aliases such as `job_title`, `company_name`, `city`, `apply_url` and `date` are normalised automatically.

## Build

```bash
python3 build.py    # rebuilds theme.xml from src/theme.tpl + assets/
```

## License

MIT.
