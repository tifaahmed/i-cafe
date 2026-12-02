# خطة لوحة تحكم iCafe — تطبيق كل قوانين Hugo/Remote/العامة

> تاريخ: 2026-12-02 · المالك: "كل القوانين من ~/projects/hugo، مش عايز أرجع أقول ليه قانون ما اتطبقش" · "الموقع عربي بس".
> المصادر (نسخ في `docs/claude-rules-admin/`): `ADMIN-RULES.md` (الملزم)، `HUGO-CLAUDE.md` (§1–24)، `GLOBAL-CLAUDE.md`، `source/` ×63، `source-extra/` ×28، `dashboard-searches.md`.
> الملخصات التفصيلية لكل قاعدة (متطلبات + تطبيق + اختبار قبول): `digest-1.md` … `digest-4.md` **هي جزء من الخطة** — مرجع المتطلبات الدقيقة؛ هذا الملف هو القرارات والمعمارية والمراحل والمصفوفة.
> ترتيب الأولوية عند التعارض: قرارات المالك الصريحة ← `GLOBAL-CLAUDE` ← `ADMIN-RULES` ← `source`.

---

## 0. قرارات مثبّتة (ما حدش يسأل عنها تاني)

| # | القرار | المصدر |
|---|---|---|
| D1 | **الموقع واللوحة عربيين فقط** (RTL). مفيش أعمدة `_en`، ولا مبدّل لغة، ولا hreflang، ولا alt/عنوان بلغتين. قواعد "عربي+إنجليزي" و23 (كاش بلغة) = "لا تنطبق: لغة واحدة" مسجلة في المصفوفة. لو اتطلبت إنجليزي بعدين = مرحلة مستقلة (أعمدة `_en` additive). | المالك 2026-12-02 |
| D2 | **كل ما يجي من ibusiness = عرض فقط** (منتجات، أقسام، عروض، طلبات، حالة OTP): جدول + صفحة عرض + «افتح في ibusiness»، ومفيش زر تعديل/إضافة/حذف. باقي الكيانات = تحكم كامل. | المالك |
| D3 | **الستاك**: Next 16 + SQLite (`better-sqlite3`) + اللوحة المخصصة الحالية. ما ننقلش لـ Payload. كل ما في المصدر من Laravel/Spatie/Inertia/Payload يتترجم لـ Server Actions + `entities.ts` + جداول SQLite. | الأعلى |
| D4 | **التصميم**: ألوان وتقسيم Hugo/Remote (كحلي `#0f2b5b`، سماوي `#0ea5e9`، كهرماني `#f59e0b`، كارت أبيض `.75rem`، سايدبار شمال دايمًا `16rem/3rem`، شريط علوي `4rem`، أزرار `2.5rem`، كروت `rounded-3xl`، اسكرول `6px`، ثيم فاتح افتراضي + غامق بكوكي) — **اتنفذ في المرحلة 1 (commit 603f3b7)**. | ADMIN-RULES §6/§8/§19 |
| D5 | **التعارضات**: (أ) صفحات التعديل ما بتتخزنش في الكاش + معاينة قراءة فقط فورية من نسخة الصف (ADMIN-RULES §15/§20). (ب) API فحص التكرار للمسجلين فقط ومحدود (§16). (ج) حدود SEO الأحدث: عنوان البحث ≤58، الوصف 70–160 (ويتفحصوا وقت الحفظ). (د) الإطار الذهبي المتحرك ملغي، باقي قاعدة popup سارية (أقل من 4 خيارات = أزرار). (هـ) الإيميلات والجرس وإشعارات لكل جدول **ملغية** (قرار 2026-12-01)؛ رسائل الفورم تتحفظ من غير إيميل. (و) popups في اللوحة حالتها في الـ hash `#اسم-النافذة`؛ على الموقع `?popup=`. | ADMIN-RULES + digests |
| D6 | **حقول HTML**: صفحات الموقع الحالية (`pages.body`) HTML. نبقيها لكن **تتنضف على السيرفر وقت الحفظ** بـ `sanitize-html` (موجود)، مع محرر Markdown بسيط وزرارين معاينة؛ مفيش Tiptap. الوصف الغني للمنتجات (من ibusiness) Markdown وعرضه فقط. لو المالك طلب محرر غني = قرار لاحق. | ADMIN-RULES §1 + 37 |
| D7 | **المنطقة الزمنية**: `Africa/Cairo`، تواريخ بدالة واحدة `fmtDate/fmtDateTime` (12 ساعة، لا تتكسر، تتخزن UTC ISO). | 24/48 |
| D8 | **كل migration إضافي فقط** (`CREATE TABLE IF NOT EXISTS`, `ADD COLUMN`, `INSERT OR IGNORE`) مع **نسخة احتياطية متحقق منها** من `data/icafe.db` قبل أي تغيير بيانات (`VACUUM INTO` + `PRAGMA integrity_check`). ممنوع DROP/DELETE بلا إذن. | GLOBAL no-delete |
| D9 | **OTP/SMS (قاعدة G1)**: iCafe **لا يرسل SMS**؛ السياسة والإرسال والتحقق في ibusiness (فيه مفتاح SMS، وضع الكود الثابت، كود رئيسي بانتهاء، كود لكل عميل، سجل). iCafe: صفحة `/ibusinessc/otp` (قراءة + تحذير) **اتعملت**؛ يتبقى (أ) فحص مكتوب إن لوحة ibusiness تغطي البنود الأربعة وتوثيقه في الخطة، (ب) أي ميزة OTP جديدة في iCafe نفسه تتبني بالأربع بنود من البداية. | G1 |
| D10 | **Next 16 مختلف**: قبل أي كود كاش/revalidate/route handler/cookies/proxy اقرأ `node_modules/next/dist/docs/` (AGENTS.md). | AGENTS.md |
| D11 | **الموقع العام ما يخسرش أداء**: أي JS جديد على الموقع العام deferred بعد أول تفاعل؛ Lighthouse يتقاس بعد أي تغيير في صفحة عامة (skill `page-performance`). | 43/67/page-performance |

أسئلة مفتوحة للمالك (لها افتراض شغال، تتغير لو قال):
- ألوان اللوحة: كحلي Hugo ✔ (مش بني iCafe). اللوجو: نص «iCafe» الحالي من `site.logo` لحد ما يرفع لوجو.
- الاستضافة: SQLite محتاج قرص دائم (لا serverless) — موثق في `docs/SERVER-REQUIREMENTS.md` (مرحلة 8).

---

## 1. المعمارية المستهدفة (كل الكود)

### 1.1 مصدر واحد للكيان — `src/lib/entities.ts` (يتوسع)
```ts
export type FieldType = "text"|"textarea"|"markdown"|"url"|"slug"|"phone"|"email"|"number"|"bool"|"date"|"select"|"icon"|"image"|"color"|"parent"|"relation"|"gps";
export type Field = { name; label; type: FieldType; required?; hint?; options?; maxLength?; min?; max?;
  unique?: boolean; secret?: boolean; seo?: "title"|"description"; relation?: {entity: string; many?: boolean};
  readonlyAfterPublish?: boolean /* slug */; hideInForm?: boolean };
export type Entity = {
  key; table; label; plural; group: GroupKey;            // sidebar group (NAV_GROUPS)
  icon: string; color: string;                           // sidebar + places search
  fields: Field[]; title: string; extra?: string[]; searchable: string[];
  perm: string;                                          // permission resource name = key
  hidden: boolean;                                       // has `published`/hidden switch (§24)
  sortable: boolean; trash: boolean; versions?: boolean;
  siteLinks: (row) => {label: string; url: string}[];    // «على الموقع» (§20) — مطلوب، فاضي = لا صفحة
  seo?: boolean;                                         // تبويب SEO (§21) لو كل سجل = صفحة
  children?: {entity: string; fk: string; onDelete: "block"|"trash"}[];   // الحذف يعرض الأبناء
  external?: false;                                      // true = ibusiness read-only (لا CRUD)
};
export const NAV_GROUPS = [...]  // محتوى الموقع | نصوص وصور | المتجر (ibusiness) | العملاء والرسائل | الإعدادات | النظام
```
**اختبار بنية واحد** `tests/structure.test.ts` يمر على كل الكيانات: group صحيح، perm مسجّل، siteLinks معرّف، لو `seo` فالحقول موجودة، لا `hint` فيه «مثال/demo»، الأعمدة الرقمية بلا «يحتوي»، لا `seo:true` في filters، لو `trash` فهو داخل السلة المجمعة، حقول `secret` ما بتتعرضش/بتتبحث.

### 1.2 طبقة البيانات — `src/lib/crud.ts` يبقى **نقطة الكتابة الوحيدة**
كل أمر: `can(user, perm.verb)` ← validate (`rules.ts` نفس قواعد الفرونت) ← transaction { كتابة + `withAudit()` + `updated_at` } ← `revalidatePublic()`.
- `listRows(entity, {page, perPage, sort, dir, filters, q, trashed})`: whitelist أعمدة من `entities`، parameterized، `LIKE … ESCAPE '\'`، تطبيع عربي (ألف/ياء/تاء مربوطة/تشكيل) عبر عمود مساعد أو دالة SQLite مسجلة.
- `since` للمزامنة: `updated_at > ?` + tombstones من `deleted_at`.
- ما حدش يكتب خارج `crud.ts` (`check-rules` يفشل على `db().prepare("INSERT|UPDATE|DELETE` برا الملفات المصرح بيها).

### 1.3 الجداول الجديدة (migrations إضافية، رقمها 005+)
| migration | الجداول/الأعمدة |
|---|---|
| 005_updated_at | `updated_at`, `created_by`, `updated_by` لكل جدول محتوى ما عندوش + عمود `hidden` لكل جدول مكرر ما عندوش (`published` موجود) |
| 006_roles | `roles(id, slug unique, name, is_system)`, `role_permissions(role_id, perm)`, `user_roles(user_id, role_id)`; seed: `super-admin`,`admin`,`editor` (INSERT OR IGNORE) ؛ `admin_users.role` القديم يتحول لدور بالإضافة |
| 007_audit_v2 | `audit_log` يتوسع: `ip_hash`, `before`, `after` (JSON من←إلى)، `impersonator_id`؛ **trigger يمنع UPDATE/DELETE** على السجل |
| 008_errors | `error_logs(id, fingerprint unique, message, stack_redacted, url, count, first_at, last_at, resolved, resolved_at, resolved_by)` |
| 009_contacts | `contact_channels(id, kind phone/email/whatsapp/social/website/map, label, value, lat, lng, sort, published, deleted_at, …)` |
| 010_forms | `form_messages(id, form, name, phone_e164, email, body, ip_hash, status new/read/replied, note, created_at)` |
| 011_site_content | جداول القوائم اللي بتتنقل من الكود (انظر §3): `home_features`, `roast_levels`, `blend_options`, `story_links`, `footer_badges`, `payment_methods`, `quick_pairs`, `brew_guides` … كل واحد بـ slug/sort/published/deleted_at |
| 012_scripts_meta | `custom_scripts`, `meta_tags` (§9 ADMIN-RULES؛ السكريبتات للأدمن الأعلى بس، مقفولة افتراضيًا) |
| 013_media | `media(id, path, w, h, bytes, sizes JSON, alt, used_by …)` مع مقاسات sm480/md960/lg1600 + أصل ≤1920 WebP |
| 014_redirect_hits (اختياري) | لا — مفيش زيارات (قرار المالك) |

### 1.4 الصلاحيات — `src/lib/permissions.ts`
`resources` مولّدة من `entities` + موارد النظام (`users`,`roles`,`audit`,`errors`,`trash`,`store`,`otp`,`activity`,`scripts`,`meta`,`forms`,`reset`)؛ أفعال: `view, create, edit, hide, trash, restore, delete(force), export`. `holds(user, perm)` + حد المنح (محدش يمنح أكتر مما معاه، ولا يحذف/يوقف نفسه، ولا يلمس super-admin). شاشة «الأدوار والصلاحيات» = جدول قسم × عملية. **الحماية على السيرفر** (الإخفاء في الواجهة مش حماية). قفل بعد 8 محاولات فاشلة/دقيقة (موجود جزئيًا) + rate-limit.

### 1.5 مكونات مشتركة — `src/components/admin/ui/`
`DataTable` (صفوف/كروت، أعمدة قابلة للاختيار ومحفوظة، ترتيب لكل عمود، pagination، سطر ملخص واحد تحت الجدول) · `FilterBar` (صندوق لكل عمود، «يحتوي» للنص بس، bool/اختيار = قايمة، تاريخ من/إلى، عدّادات، إظهار العمود المخفي) · `Combo` + `useRecent` (اقتراحات: آخر 5 لكل خانة وإلا 5 عشوائي، المتشابه بصورة وعدد) · `Dialog` (حالته في الـ hash، Esc، focus-trap) · `RepeaterField` (قايمة مقفولة بعناوين، إخفاء الصف، Reset للقايمة) · `IconField` · `MediaField` · `PhoneField` (E.164) · `SlugField` · `GpsField` · `MarkdownField` · `ConfirmDiff` · `SubmitErrors (ⓘ)` · `RowTitle` · `SiteLinkButton` · `TrashButton` · `ExportButton (xlsx)` · `GuideDeck`.
**مكون واحد لكل نوع حقل** (33)، و`<img>` الخام ممنوع في اللوحة (`check-rules`).

### 1.6 سكريبتات الحماية
`scripts/check-rules.mjs` (يتشغل مع `npm test`): لا `<img>` خام في admin، لا `<table>` يدوي، لا ألوان hex خارج `admin.css` tokens، لا `hour12:false`، لا `catch {}` فاضي، لا كتابة ملفات خارج `files.ts`، لا `ON DELETE SET NULL`/DROP بلا وسم `@destructive-approved`، لا `ml-/mr-` (logical فقط)، كل `truncate` معاه `min-w-0`، لا `[object`, لا `setData({`، لا «مثال/demo/lorem» في hints، لا فلتر SEO، سطر صلاحية لكل Server Action. `scripts/check-data.mjs` (seed مقابل الملفات). `scripts/backup-db.mjs` (نسخة + integrity). `tests/admin-contract.test.ts` (ضيف/بلا صلاحية/list/show/create/update/hide/trash/restore/force-delete/مدخلات سيئة/save-and-stay على DB مؤقتة لكل الكيانات).

---

## 2. وضع ibusiness — عرض فقط (D2)

صفحات: `/ibusinessc/ibusiness/{products,categories,offers,orders}` (+ `/otp` الموجودة).
- **بيانات**: المنتجات/الأقسام/العروض من نسخ `ext_*` (موجودة). **الطلبات**: endpoint جديد في ibusiness `GET /api/v1/partner/icafe/orders` (فلتر `source=icafe`، ترقيم، مفيش `cost_price/profit_price/admin_note`) يتسحب بالمزامنة لجدول `ext_orders` (migration 015_ext_orders، additive) + webhook `orders` الموجود يشغّل السحب. (تعديل ibusiness = بدون commit زي باقي شغلنا هناك.)
- **الجدول**: نفس `DataTable/FilterBar` لكن `external:true` → مفيش أزرار كتابة، عمود أول = زر عين يفتح **صفحة عرض** (تبويبات: «الكل» / «بيانات خام» + عمود جانبي)، «افتح في ibusiness» (رابط admin هناك)، «على الموقع» للمنتج/القسم/العرض (صفحته العامة)، فلاتر (حالة، نوع، «ظاهر على iCafe»)، بحث، Excel، عدّادات.
- **صلاحيات**: `ibusiness.view`, `ibusiness.export` فقط؛ ما فيش verbs كتابة في السجل.
- **الأمان**: لا أسرار، `PARTNER_API_KEY` في env فقط، الصور محلية من `data/media`.
- قبول: لا يوجد في DOM أي form/زر كتابة لهذه الصفحات؛ `check-rules` يفشل لو `external` entity ليه Server Action كتابة.

---

## 3. جرد كل ما يتكرر أو يتغير في الموقع (§17) وقراره

| العنصر | الحالة اليوم | القرار |
|---|---|---|
| روابط القوائم (هيدر/فوتر) | جدول `nav_links` ✔ | يبقى + `hidden` + قنوات تواصل منفصلة |
| الأسئلة الشائعة | جدول ✔ | يبقى |
| بلاطات الرئيسية، الخدمات، الصفحات، التحويلات | جداول ✔ | تبقى + SEO tab للصفحات + `siteLinks` |
| بانر/Hero/تحضير/عناوين/الموقع | نصوص ثابتة في `settings` (5 مجموعات) | تبقى كـ Globals ثابتة الحقول (39) + حدود SEO وقت الحفظ |
| **جدول درجات التحميص** (فاتح/وسط/غامق + وصف + منتج) | مكتوب في `page.tsx` | جدول `roast_levels` |
| **سادة / محوج** (عنوان+وصف) | مكتوب | جدول `blend_options` |
| **الطحن** (صورة + نص) | مكتوب | حقول في Global «التحضير» |
| **«قعدة واحدة…»** نصوص + المنتجان المختاران | مكتوب + handles ثابتة | Global + جدول `quick_pairs` (اختيار منتجات من ibusiness) |
| **story-links** و **service-links** | مكتوبة | جدول `story_links` (+ الخدمات الموجودة) |
| **Finder «محتار تبدأ بإيه؟»** (نصوص + 6 منتجات) | مكتوب | Global «الباحث» + اختيار المنتجات من جدول |
| شارتا الفوتر (توصيل/دفع آمن) + طرق الدفع | مكتوبة | جداول `footer_badges`, `payment_methods` (بصورة) |
| نشرة بريدية (نصوص + حالة) | نصوص في settings؛ الفورم بلا باك اند | تُحفظ في `form_messages` (form=newsletter) |
| التواصل (تليفونات/إيميلات/واتساب/سوشيال/خرائط) | غير موجود | `contact_channels` + خرائط GPS في صفحة تواصل + الفوتر |
| نصوص الواجهة (أزرار السلة، الدفع، الحساب، الأخطاء…) | في الكود | سطر `ui_texts(key,value)` من `src/lib/ui-text.ts` مع seed — ولا نص ظاهر ثابت (all-page-text) |
| صفحة السلة/الدفع/الحساب/الطلب | نصوص في الكود | `ui_texts` بمفاتيح مجمعة |
| صور (Hero…) | مسارات | مكتبة `media` بمقاسات + `MediaImage` |
| سكريبتات/Meta | غير موجود | `custom_scripts`, `meta_tags` |

خطوة أولى: `scripts/audit-hardcoded.mjs` (grep عربي في `src/app/(site)` و`src/components`) يطلع قايمة النصوص الباقية، والهدف صفر خارج `content-defaults.ts`/`ui-text.ts`.

---

## 4. المراحل (كل مرحلة = migration إضافي + نسخة احتياطية + كود + اختبار + commit + تحديث ملف المهام)

**P0 — أساس (لازم الأول)**
1. `scripts/backup-db.mjs` + أخذ نسخة متحقق منها. 2. قراءة docs Next 16 للكاش/revalidate/route handlers. 3. `check-rules.mjs` + `structure.test.ts` + `admin-contract.test.ts` (هيكل فاضي يفشل مبدئيًا بحسب القواعد). 4. توسيع `entities.ts` (§1.1) وتعبئة كل الكيانات الحالية. 5. migrations 005. 6. `listRows` الجديد + `rules.ts`.
قبول: `npm test` بيمر على الكيانات الحالية؛ صفر تغيير بصري.

**P1 — الإطار** ✔ (603f3b7). متبقي: خط Instrument Sans self-hosted، لوجو، ربط OTP في السايدبار، فحص الموبايل 390.

**P2 — المستخدمين والأدوار والصلاحيات (45/40/66)**: 006، `permissions.ts`، شاشات «المستخدمين» و«الأدوار والصلاحيات»، قفل/حدود المنح، دخول باسم مستخدم (login-by-username: `username` عمود، الإيميل اختياري)، سجل دخول/خروج، «حسابي» (تغيير كلمة السر). اختبار بمستخدم محدود (محرر لا يرى المستخدمين ولا يحذف نهائيًا).

**P3 — السجل والأخطاء (18/43/§10/§16/§22)**: 007/008، `withAudit` مكان واحد، سجل من←إلى + تاريخ كل سجل + استرجاع نسخة، `logCatch`، `POST /api/client-logs` (محدود، نفس الموقع)، ⓘ تبويبا الأخطاء/المتقدم، «تم الحل/إعادة فتح/احذف المحلول»، تنظيف 14 يوم، `X-Request-Id`.

**P4 — محرك الجداول (55/57/58/61/63/UI/CRUD/filters/counters/info/export)**: `DataTable`+`FilterBar`+`Combo` (§15 GLOBAL)، فلاتر لكل عمود، اختيار أعمدة محفوظ، ترتيب، pagination، صفوف/كروت، عرض سريع (instant visit للقراءة فقط)، صفحة عرض بتبويبات `?tab=` + عمود جانبي قابل للطي، Excel (RTL) بالفلاتر، عدّادات، ⓘ شرح، نسخ الجداول في IndexedDB (دفعات 200، صلاحية يوم، `since=`، سقف 30,000، لا تخزين لصفحات التعديل)، رسائل «من الكاش/السيرفر»، مسح عند الكتابة/الخروج، popups في الـ hash.

**P5 — الفورم (05/17/20/21/24/26/33/37/46/47/65/§16/§20)**: كل حقول `FieldType` كمكونات مشتركة، نجمة حمرا، أخطاء تحت الحقل، تحقق فرونت=سيرفر، فحص تكرار مباشر `POST /api/validate/:entity/:field`، «حفظ والبقاء»، تأكيد بقايمة التغييرات، القيمة القديمة+Reset، `RepeaterField` (مقفول بعنوان، إخفاء، Reset)، `IconField` بالشكل، `SlugField` (إنجليزي، يتقفل بعد النشر)، `PhoneField` E.164 (+ `public/data/phone-codes.json` للوحة)، رفع الصور (معاينة، أنواع/حجم، WebP، 3 مقاسات + أصل، alt إجباري **بالعربي** فقط، لا SVG، أسماء مولدة، لا استبدال لملف موجود)، `MarkdownField` + تنضيف `pages.body`، علاقات تتعدل من الطرفين (children/parents)، حجم الخانات `auto-fit minmax(280px,1fr)`، الحقل اللي ما بيأثرش مخفي.

**P6 — ibusiness عرض فقط (§2)**: endpoint الطلبات في ibusiness + 015 + الصفحات الأربع + ربط الـ webhook.

**P7 — المحتوى (§3)**: 009/010/011/012، نقل كل النصوص الثابتة لجداول/Globals/`ui_texts` (seed إضافي بنفس النص حرفيًا ثم **مقارنة HTML قبل/بعد = مطابق**)، `contact_channels` + خرائط (iframe كسول OpenStreetMap + CSP)، `site-links.ts` (`siteLinks` لكل كيان)، تبويب SEO (`AiFill` بزر، عنوان ≤58/وصف 70–160 يتفحصوا وقت الحفظ) لجداول الصفحات، تحويلات، `custom_scripts`/`meta_tags` (الأدمن الأعلى للسكريبتات، تحذير ظاهر)، رسائل الفورم (`/api/intake`: honeypot، 20KB، 6/دقيقة و40/يوم، تكرار، IP مملّح، بدون إيميل).

**P8 — الصفحة الأولى والنظام**: الباحثان (موجودين؛ يكمل: اقتراحات Combo، الذكاء الاصطناعي لو مضبوط، اختبار الجمل «عايز اضيف خدمة»)، بطاقة «محتاج انتباهك» (رسائل جديدة، مشاكل 7 أيام، سكريبت شغال، استثناء OTP، فشل مزامنة)، شرائح الشرح `GuideDeck`، صفحة «النشاط» (`/ibusinessc/activity`)، **سلة واحدة مجمعة** (`/trash` موجودة؛ يضاف فلتر بالجدول/بحث/استرجاع/رابط سلة الجدول)، **زرار إعادة الضبط** (أدمن أعلى، تأكيد بالخطوات، يمسح IndexedDB/localStorage/sessionStorage/Cache/SW/الكوكيز، خروج، restart لسيرفر التطوير عبر `.restart-request` ومراقب `scripts/dev.mjs`، غير متاح على الإنتاج، يتسجل)، أيقونة الجرس **لا** (ملغية)، توست «من الكاش»، صفحة OTP (G1) + فحص ibusiness، `favicon` + صفحة دخول بهوية الموقع، `docs/SERVER-REQUIREMENTS.md`، `docs/portable-kit` لا (غير مطلوب).

**P9 — تسليم**: شغّل المصفوفة كاملة (§6) على الأحجام 1440/1024/768/390، فاتح/غامق، مستخدم محدود، قاعدة اختبار منفصلة (`ICAFE_DB_PATH` مؤقت)، `tsc`، `check-rules`، `npm test`، Lighthouse للموقع، تحديث `CLAUDE.md` للمشروع بقواعد اللوحة، وتقرير فجوات صريح.

---

## 5. قواعد تنفيذ تسري على كل مرحلة
- ملف المهام يتحدث بعد كل خطوة؛ commit+push لـ `main` بعد كل مرحلة (مصرح به).
- نسخة احتياطية قبل أي migration؛ إضافي فقط؛ ما نمسحش/نستبدل شيء بدون إذن (الاستبدال في السكريبتات = "اكتب لو فاضي").
- قاعدة التكبير/popup: أقصى 20–24rem، 16:9، overlay، داخل الشاشة فوق/تحت/جنب، يتجرب بلقطات أعلى/أسفل/جانبي.
- كل جدول جديد = سطر في: `entities` (كل الخصائص) + `siteLinks` + البحث + السلة المجمعة + الصلاحيات + `usedMedia` + PagePicker + اختبار البنية. جدول بلا هذه = غير مسلّم.
- تباين 4.5:1 في الثيمين، `prefers-reduced-motion`، `min-w-0` على flex/grid، أرقام/تواريخ بدالة واحدة، لا `<img>` خام.
- ملاحظات تعارض الـ digests: (1) 23 لا تنطبق (لغة واحدة). (2) 38: مجلد route لكل صفحة + create/edit مولّدين من نفس تعريف الكيان (route ديناميكي واحد `e/[entity]/new|[id]` مقبول = استثناء موثق هنا). (3) 37: D6.

---

## 6. مصفوفة التتبع (كل ملف قاعدة ← مرحلة ← الحالة). التفاصيل الدقيقة في digest المذكور.

الحالة: ✔ اتنفذ · ◐ جزئي · ○ لسه · ✖ لا ينطبق (السبب).

### digest-1
| القاعدة | مرحلة | حالة | ملاحظة |
|---|---|---|---|
| 01 progress/resumable | عملية | ✔ | `.claude/tasks/` |
| 02 portable rules | عملية | ✔ | نسخة القواعد في `docs/claude-rules-admin/` |
| 03 report every 3 min | سلوك الوكيل | ✔ | |
| 05 form red star | P5 | ◐ | نجمة في الدفع؛ اللوحة ○ |
| 07 edit pencils | — | ✖ | ملغي بقرار المالك |
| 12 popups | P4/P5 | ○ | بدون إطار ذهبي |
| 17 relation both forms | P5 | ○ | |
| 18 CRUD history | P3 | ◐ | audit موجود، من←إلى ○ |
| 19 show/edit page links | P4/P7 | ○ | عبر `siteLinks` |
| 20 file upload | P5 | ◐ | رفع موجود؛ مقاسات/WebP/alt ○ |
| 21 repeated blocks | P7 | ◐ | جداول موجودة؛ باقي المتكرر ○ |
| 22 sidebar current | P1 | ✔ | |
| 23 language cache | — | ✖ | لغة واحدة (D1) |
| 24 dates | P5 | ○ | `fmtDate` Africa/Cairo |
| 26 phone E.164 | P5 | ○ | وفي تسجيل العملاء |
| 32 page text from admin | P7 | ◐ | |
| 33 shared inputs | P5 | ○ | |
| 37 html fields | P5 | ○ | D6 |
| 38 folder per page | P0 | ◐ | استثناء موثق §5 |
| 39 site-wide data | P7 | ◐ | 5 مجموعات موجودة |
| 40 users/roles | P2 | ○ | |

### digest-2
| 41 backend structure | P0 | ○ | ملف/مجلد لكل كيان، منطق في ملفات صغيرة |
| 42 action pattern | P0/P3 | ○ | `withAudit`/actions رفيعة |
| 43 errors logging | P3 | ○ | |
| 44 admin front rules | P4 | ○ | |
| 45 roles/perms | P2 | ○ | |
| 46 forms validation | P5 | ○ | |
| 47 files/images | P5 | ○ | zoom popup حسب G4 |
| 48 dates | P5 | ○ | |
| 51 process | عملية | ✔ | |
| 52 engineering rules | عملية | ✔ | |
| 53 safety rails | P0 | ○ | backup + @destructive-approved |
| 54 language/layout | P1 | ◐ | سايدبار شمال ✔؛ AR فقط |
| 55 look/tables | P1/P4 | ◐ | الإطار ✔، الجداول ○ |
| 57 create/edit/delete | P4/P5 | ○ | |
| 58 search | P4/P8 | ◐ | الباحثان ✔ |
| 61 filters | P4 | ○ | |
| 62 cache toasts | P4 | ○ | |
| 63 table cache + save-and-stay + SEO | P4/P7 | ○ | |
| 64 soft delete/trash | P4/P8 | ◐ | سلة موجودة |
| 65 slug english | P5 | ○ | |
| 67 brand/login | P1/P8 | ◐ | |

### digest-3
| CRUD-RULES | P0..P5 | ○ | قايمة «كيان جديد» = §5 |
| PAGE-CONTENT-RULES | P7 | ○ | seed + مقارنة قبل/بعد |
| TABLE-CACHE-RULES | P4 | ○ | |
| UI-RULES | P1/P4/P5 | ◐ | |
| all-page-text-from-the-database | P7 | ○ | `audit-hardcoded` |
| dashboard-first-page | P8 | ◐ | |
| data-before-code | P0 | ○ | |
| delete-shows-the-child-rows | P5 | ○ | `children` |
| edit-page-links | P4/P7 | ○ | |
| every-row-in-both-languages | — | ✖ | لغة واحدة |
| filters-must-work | P4 | ○ | كل فلتر بيتختبر |
| load-the-essentials-first | P4 | ○ | |
| login-by-username | P2 | ○ | |
| no-demo-or-example-wording | P0 | ○ | تنضيف `hint` الحالية |
| page-performance | P9 | ○ | |
| popups-in-the-url | P4 | ○ | hash |
| public-pages-follow-the-dashboard | P7 | ○ | المحذوف/المخفي يختفي من الموقع |
| record-every-idea | عملية | ✔ | |
| row-see-on-site | P7 | ○ | |
| server-requirements-file | P8 | ○ | |
| sidebar-groups | P1/P8 | ◐ | `NAV_GROUPS` |

### digest-4 (source-extra + العامة)
| القاعدة | مرحلة | حالة |
|---|---|---|
| 08 tabs/steps in URL | P4 | ○ |
| 23 (extra) | — | ✖ لغة واحدة |
| 25 quick view | P4 | ○ |
| 62/63 (extra) | P4 | ○ |
| dashboard-guides | P8 | ○ (نسخة خفيفة) |
| excel-export | P4 | ○ |
| filter-box-per-column | P4 | ○ |
| filter-reveals-hidden-column | P4 | ○ |
| filters-must-work | P4 | ○ |
| impersonation | P2 | ○ (دخول كمستخدم، صلاحية `impersonation.start`) |
| no-seo-filters | P4 | ○ |
| record-every-idea | عملية | ✔ |
| table-counters / table-info-icon | P4 | ○ |
| table-number-filters-and-picture-usage | P4/P5 | ○ |
| collapsed-rows-with-titles | P5 | ○ |
| dashboard-first-page | P8 | ◐ |
| dashboard-form-clarity | P5 | ○ |
| dashboard-reset-button | P8 | ○ |
| everything-editable-from-dashboard | P7 | ○ |
| hide-without-delete-and-contact-channels | P5/P7 | ○ |
| images-auto-fit | P5 | ○ |
| one-trash-in-sidebar | P8 | ◐ |
| page-tables-have-seo-tab | P7 | ○ |
| record-see-on-site-button | P7 | ○ |
| search-box-suggestions | P4 | ○ |
| public-forms-intake | P7 | ◐ (بدون إيميل/جرس) |
| ACTIVITY-BOARD-RULES | P8 | ○ |
| DASHBOARD-SEARCH-RULES / dashboard-searches | P8 | ✔ أساسي، ○ اقتراحات + AI |
| G1 OTP admin panel | P8/D9 | ◐ |
| G2 task file | عملية | ✔ |
| G3 no delete | كل مرحلة | ✔ |
| G4 zoom popups | P4/P5 | ○ |
| G5 two searches | P8 | ✔ |
| G6 everything editable | P7 | ○ |
| G7 one trash | P8 | ◐ |
| G8 reset button | P8 | ○ |
| G9 on-site button | P7 | ○ |
| G10 SEO tab | P7 | ○ |
| G11 hide + contact channels | P7 | ○ |

---

## 7. تعريف «خلصت» لكل مرحلة وللمشروع
- المصفوفة: لا يوجد سطر ○ عند التسليم النهائي، وكل ✖ له سبب مكتوب.
- `tsc` + `check-rules` + `structure.test` + `admin-contract.test` + `check-data` نجحوا.
- لقطات 1440/1024/768/390 فاتح وغامق؛ لوحة بمستخدم محدود.
- Lighthouse للموقع ما نزلش (Performance 90+، A11y/BP/SEO 100 كهدف).
- تقرير نهائي يقول بالأرقام: ما اتعمل، ما اتجرب، ما اتأجل ولماذا.

---

## 8. ملحق المراجعة (بنود طلعت من مراجعة الـ digests وما كانتش في الأقسام فوق — ملزمة)

1. **منع الإرسال المزدوج:** كل فورم لوحة يمر بـ `useAdminForm` (hook واحد، مش `useActionState` خام) + `<SubmitButton>`؛ بيضيف `_idempotency_key` (يتخزن 10 دقايق في SQLite، تكرار = نفس النتيجة بلا كتابة تانية)، ويمسح الكاش المرتبط بس عند النجاح، ويسجل الفشل. `check-rules` يمنع `useActionState` برا الـ hook.
2. **IDOR/SQLi:** كل Server Action بتتحقق إن `id` تبع الكيان والمستخدم مسموح له (`getRow` بلا صلاحية ممنوع)؛ أسماء الأعمدة من `entities` فقط (`col()`) والقيم parameterized؛ `LIKE … ESCAPE`.
3. **مفتاح نسخة الجدول في المتصفح:** `userId + hash(permissions) + schemaVersion`، و`schemaVersion` = hash من `Field[]` للكيان (تغيير الحقول يبطل النسخة). الصف يتقارن بـ `created_day` بتوقيت القاهرة مش UTC. مسار `/api/admin/[entity]/sync` يتعرّف قبل `[id]`. تسخين الصور عبر HTTP cache.
4. **صور SEO:** `seo_cover` = نسخة **منفصلة** من الصورة الرئيسية (ملف جديد مش نفس المسار)، المرفوعة تكسب، تغيير الرئيسية لاحقًا لا يغيّر الـSEO تلقائيًا بل يسأل «استخدم الصورة الجديدة للـSEO كمان؟».
5. **`column-reveal`:** مخزن واحد لإظهار العمود المخفي لما فلتر عليه يتطبق (peek/pinned)، والـFilterBar يرسم صندوق لكل عمود من أعمدة الـDataTable؛ وضع الكروت بلا أعمدة.
6. **ملفات مشتركة اسمها ثابت:** `table-query.ts` (نفس منطق الفلترة/الفرز في السيرفر والمتصفح)، `useLocalTable`، `table-store.ts` (IndexedDB)، `cache-log.ts`، `rules.ts`، `datetime.ts`، `files.ts`، `log.ts`، `permissions.ts`. أي منطق مكرر بين الاتنين = bug.
7. **توليد Excel:** `exceljs` على السيرفر (RTL، بنفس الفلاتر والأعمدة)، للجداول فوق 30,000 يقرا دفعات `/sync`.
8. **الصور:** `sharp` للتحويل (WebP، أصل ≤1920 + sm480/md960/lg1600)، `MediaImage` بـ `srcset+sizes+width+height+alt`، ما يتمسحش ملف إلا بالحذف النهائي ومن غير ملف مشترك بنفس الهاش.
9. **`SITE_URL`:** متغير env مطلوب لروابط «على الموقع» المطلقة وcanonical/OG؛ يتوثق في `docs/SERVER-REQUIREMENTS.md`.
10. **استيراد المحتوى الثابت (`zip_value`):** كل نص ينتقل من الكود لجدول/Global يتخزن معاه `zip_value` (النص الأصلي) لإثبات المطابقة، والـseed **ما يكتبش فوق صف موجود أبدًا** ويدعم `--dry-run`، ومقارنة HTML قبل/بعد لازم تطلع مطابقة.
11. **قوائم الأقسام من جداولها:** قسم الرئيسية اللي كارتاته صفوف جدول: صف منشور = يظهر؛ مفيش صف منشور = القسم يختفي؛ جدول ما اتعملهوش seed أبدًا = القسم يفضل بالنص الافتراضي من `content-defaults.ts`.
12. **زيارات:** `admin_visits/page_visits` **مش هتتبني** (قرار المالك: مفيش صفحة زيارات)؛ ⓘ شرح الجدول وبطاقة الانتباه من غير عدّاد زيارات.
13. **`X-Admin-Locale`/`LocaleSwitcher`/`label_en`/`BilingualCell`:** لا تنطبق (لغة واحدة، D1).
14. **`revalidateTag`/`unstable_cache`:** ما تتكتبش قبل قراءة docs Next 16 (D10)؛ الافتراض: `revalidatePath` بعد كل كتابة كما هو حاليًا لحد ما نثبت بديل.
15. **تكرار الحجز لـ slug:** `slug` فريد على الجدول، يتولد من العنوان (إنجليزي)، ويتقفل بعد أول نشر (`readonlyAfterPublish`)؛ لو العنوان عربي فقط المستخدم يكتب slug إنجليزي بإيده (حقل إجباري) مع فحص تكرار مباشر.
