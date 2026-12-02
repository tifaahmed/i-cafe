# Digest 3 — قواعد لوحة التحكم (مجموعة 3) مطبّقة على iCafe

مصدر القواعد: `docs/claude-rules-admin/source/*` (Laravel/Inertia/Remote Pro Ai). ستاك iCafe: Next 16 App Router + better-sqlite3 (`data/icafe.db`) + لوحة مخصصة في `src/app/(admin)/ibusinessc`، الكيانات في `src/lib/entities.ts`، الـ CRUD في `src/lib/crud.ts`، الأماكن/البحث في `src/lib/admin-nav.ts` + `api/search/route.ts`، المحتوى الافتراضي في `src/lib/content.ts` + `content-defaults.ts`. (ملاحظة من الكود: `entities.ts` كل الـ labels عربية فقط وحقول المحتوى مش `{ar,en}` — قرار اللغتين مفتوح، انظر آخر الملف.)

مرجع الاختصار: «حالة الكود» = الموجود الآن في iCafe (Entity: key/table/fields/title/extra/searchable/publicUrl؛ `listRows` بيستبعد `deleted_at`؛ `saveUpload` بيمنع الكتابة فوق ملف؛ `places()` مصدر واحد للسايدبار وبحث الأماكن).

---

### CRUD-RULES.md
- **Applies?** adapt (قائمة تحقق لـ «موديل جديد»؛ الأسماء والأدوات خاصة بـ Laravel، المحتوى قابل للنقل).
- **Concrete requirements**
  1. قبل البناء: اعرض الحقول من الصفحة العامة الفعلية؛ ما تخترعش قواعد عمل؛ اسأل لو معنى الحقل غامض.
  2. الاسم مفرد StudlyCase، الجدول/URL/الصلاحية/التاج مشتقة منه (`auctions`, `/admin/auctions`, `auctions.list`). أسماء الحقول `snake_case`، من غير كلمات محجوزة (`type`, `class`, `id`).
  3. أنواع الحقول: `string,text,integer,decimal,boolean,date,image,file`؛ الرفع دائماً nullable؛ الاختياري `:nullable`.
  4. أعمدة التاريخ **ما تنتهيش بـ `_at`** (`opens_on`, `due_date`)؛ `*_at` = timestamp فقط (`created_at/updated_at`).
  5. حقل HTML = محرر غني برفع صور + تنضيف على السيرفر (`SafeHtml::rich()`)؛ `text` للنص العادي فقط.
  6. محتوى عربي+إنجليزي في نفس الفورم: `:i18n` = عمود واحد JSON `{ar,en}` والفورم بيعرض `title_ar`/`title_en` جنب بعض (العربي `dir=rtl`)، الاتنين متحقق منهم (فرونت وباك) ومتعرضين في الجدول والعرض؛ **ممنوع** أعمدة `_ar`/`_en` منفصلة يدوي، ولا حقل بلغتين مخلوطتين؛ فقط `string/text`؛ لكل نص عام (عناوين، ملخصات، أسماء) — مش للأكواد والأرقام والتواريخ والروابط.
  7. توليد: الـ generator بيعمل controllers/requests/actions/resources/routes/pages/tests؛ ممنوع بناء الشريحة يدوي. بعده بالترتيب: (أ) شدّ القواعد (`max/min/in/exists`) في الـ Request و`create/rules.ts` **و** `edit/rules.ts`؛ (ب) المصنع (factory) يطابق القواعد؛ (ج) الترجمة العربية كاملة لكل المفاتيح + رسايل الفلاش (`{Label} created./updated./deleted.`) وأسماء التحقق؛ (د) Seeder idempotent (`updateOrCreate` على مفتاح طبيعي)، بيانات حقيقية، ممنوع `->count(10)->create()` في قاعدة حقيقية؛ (هـ) أفعال مجال (`close`, `approve`) = صلاحية + route + إعادة seed؛ (و) فحوص DB (unique/exists) في الـ Request؛ (ز) الصفحات تاخد Resource فقط، العلاقات eager.
  8. **كل قايمة paginated**: افتراضي **10**، اختيار 10/20/30/40/50/100 عبر `?per_page=`، أي قيمة تانية ترجع 10، حد أقصى 100؛ الصفحة تنتهي بـ `<Pagination>` (اختيار حجم + إجمالي + روابط)؛ ممنوع حجم ثابت أو `get()` على قايمة.
  9. Apply: migration إضافية فقط؛ seeders idempotent؛ build. ممنوع `migrate:fresh|refresh|rollback` على قاعدة التطوير — التصحيح للأمام (migration جديدة) أو اسأل.
  10. شروط «تم»: 7 controllers لكل واحد صلاحيته (على الـ route وفي الـ Request) + اختبار الممنوع (viewer/editor).
  11. إنشاء/تعديل/حذف بيسجّلوا `RecordAuditAction`، والكتابة داخل transaction.
  12. صفحة العرض فيها تبويب أخير «History» (سجل التغييرات).
  13. البحث جزء من شريط الفلاتر: بحث بالاسم (اللغتين) + «أنشئ من/إلى» جوه `<FilterBar>`؛ الإجمالي ظاهر (`total`).
  14. كل جدول فيه قايمة «الأعمدة» (إخفاء/إظهار)، محفوظة في `localStorage` لكل صفحة+لغة **بدون انتهاء**؛ أسماء الأعمدة من labels الـ `<Th>`؛ كل عمود بيانات ليه label.
  15. المدخلات مكونات مشتركة (`fields/*-field.tsx`): ممنوع `<Input>`/`<textarea>`/`<Checkbox>` خام؛ أي سلوك جديد في ملف الحقل.
  16. نجمة حمرا للإجباري، أخطاء تحت الحقل مترجمة (en+ar)، `noValidate`، زر حفظ موحد، روابط موحدة.
  17. حقل الصورة `<ImageField>`: معاينة قبل الرفع (+ زر إزالة الاختيار) وعرض الصورة المخزنة في التعديل؛ ممنوع `<input type=file accept=image/*>` يدوي؛ **كل صورة قابلة للضغط** تفتح popup بزووم (pinch/أزرار/double tap)؛ ممنوع `<img>` خام في admin TSX.
  18. القوايم من مكونات الجدول المشتركة وألوان الثيم فقط (لا `<table>` ولا hex).
  19. الفرز + «Updated»: كل عمود بيانات `<Th sort="db_column">` (ضغطة: تصاعدي ← تنازلي ← افتراضي) وعمود **Updated**؛ عمود محسوب بلا فرز إلا لو له sort key حقيقي (ممنوع `?sort=` حر)؛ اختبر فرز نص/رقم/تاريخ بالاتجاهين قبل وبعد جاهزية النسخة المحلية.
  20. **Quick view**: أول خلية في كل صف = `<QuickView>` (رقم السجل) بيفتح popup ببيانات الصف + مبدل لغة (عربي/إنجليزي/الاتنين)؛ الأزواج المترجمة `{label,ar,en}` بأيقونة اللغات؛ أي عمود جديد يتضاف هناك.
  21. صفحة العرض: عرض كامل، تخطيط خاص بالموديل، عربي+إنجليزي مع `<Bilingual>` (الحالية كبيرة والتانية صغيرة)، عمود جانبي ثابت للمهم، تبويبات لو المحتوى طويل، SEO في تبويب `SEO` منفصل.
  22. الفلاتر: `ListFilters` لكل حقل نص قصير (الأزواج الثنائية فلتر واحد)، كل المدخلات ظاهرة على الديسكتوب مع زر إخفاء/إظهار محفوظ، الاقتراحات بعدد السجلات وبالاسمين، تطابق باللغتين؛ اختبر الفلتر والعدّ والفلاتر المجهولة.
  23. الكاش: الفورم عبر `useAdminForm`؛ ممنوع مسح كاش الـ router يدوي.
  24. SEO اختياري: **اسأل المالك** هل الجدول يحتاجه؛ لو أيوه: تبويب SEO بـ «تعبئة بالـ AI» لكل لغة (فعل `generate_seo` + route قبل `{model}` + prompt بنفس القواعد + فحص الطول + إعادة محاولة)، الرد بيملا الفورم فقط والحفظ يعدّي من نافذة التأكيد، المفتاح في `.env` فقط. صفحة التعديل لها تبويب SEO زي العرض (`Details` + `SEO`).
  25. التعديل: القيمة القديمة + Reset تحت كل حقل اتغير (`track:true` + `FormScope`).
  26. **ممنوع مسح الفورم** (`setData({..})` بيستبدل كل الداتا)؛ الدمج فقط (`setData(d => ({...d, a:1}))`).
  27. زر الحذف في كل صف = اختيار: «نقل للسلة» (soft) أو «حذف نهائي» (صلاحية `force_delete` + خطوة تانية بتحذير أحمر + checkbox «أنا فاهم»)؛ الاتنين بيفضلوا في نفس صفحة القايمة (`stay:1`). اختبار: Delete→dialog؛ Cancel يبقي الصف؛ للسلة تشيله فوراً؛ النهائي يسأل تاني ويحتاج checkbox ويشيل الصف وعلاقاته وملفاته.
  28. السلة: `SoftDeletes` + migration إضافية؛ الحذف العادي لا يمسح ملفات أبداً؛ صلاحيات `trash/restore/force_delete` مستقلة؛ زر السلة بعدّاده في القايمة؛ **الحذف النهائي هو المكان الوحيد لمسح الملفات** وبيمسح السجلات التابعة أولاً (FK `restrictOnDelete` لا `nullOnDelete`). اختبار: حذف→في السلة ومش في القايمة→استرجاع→حذف→نهائي→السجل+الملفات راحوا؛ كل خطوة ممنوعة من غير صلاحيتها.
  29. التعديل = تأكيد أولاً: الحفظ يفتح نافذة التغييرات (كل تغيير قديم→جديد + Reset لكل واحد)؛ الطلب يتبعت بعد «تأكيد وحفظ» فقط. اختبار: غيّر حقلين، Reset واحد، أكّد → التاني بس اتحفظ.
  30. التبويبات في الـ URL (`?tab=key`) في العرض والتعديل والإنشاء.
  31. الصور/الملفات عبر مكان واحد (`ManagesFiles`/`image_url()`)؛ اختبار رفع.
  32. اختبارات: regression لكل bug، اختبار حدود لكل قاعدة مشددة، `composer check` أخضر.
  33. جداول الصفوف الثابتة (إعدادات/lookups): `--fixed` = list/show/edit/update فقط، من seeder، بدون soft delete؛ فورم التعديل بيعدل القيمة فقط حسب `type` الصف.
  34. الموديل الجديد **مش** موديول جديد؛ ممنوع استيراد كود admin من guest والعكس.
  35. لو الـ generator طلّع خطأ: أصلح الـ generator مش الصفحة يدوي.
  36. CRUD في اللوحة ما بيغيّرش الموقع العام (ربطه بالبيانات مهمة منفصلة معتمدة).
  37. SEO image: الصورة الرئيسية → صورة SEO: فاضي = **نسخة منفصلة**، الرفع يكسب، ولما الرئيسية تتغير الفورم يسأل (`use_cover`/`keep`) ما يستبدلش بصمت. SEO title/description بالعربي والإنجليزي بدليل طول 25–65 / 70–160 وعدّاد حي وشارة خطأ على التبويب.
- **How it maps to iCafe**
  - `Entity` في `entities.ts` هو «الـ generator»: أي كيان جديد = إدخال واحد + جدول في `migrations.ts` (إضافي) + seed في `content.ts` (additive، لا يكتب فوق). أضف لـ `Entity` حقولاً: `published/hidden`، `seo?`، `children?` (للحذف الذكي)، `sync?`. `Field.type` يحتاج `date`, `number`, `boolean`, `html` (نص منظم/محرر لو احتجنا), `bilingual` (لو اتقرر ثنائية اللغة: عمود JSON أو زوج `title_ar/title_en` في SQLite).
  - Pagination: أضف `perPage()` في `crud.ts` (10 افتراضي، سماح 10..100) و`listRows` يتحول لـ `{rows,total}` مع LIMIT/OFFSET؛ مكون `Pagination` + `?per_page=&page=&sort=` (sort من whitelist أعمدة الـ entity، مش من الطلب).
  - Quick view/Columns menu/Rows-Items switch = مكون `DataTable` عميل مشترك واحد (لسه مش موجود: الصفحة الحالية `e/[entity]/page.tsx`). Toolbar تحت الجدول مع الـ pagination في سطر واحد.
  - الفورم: React 19 `useActionState` + مكونات `fields/*` (Text/Textarea/Url/Image/Select/Number/Parent/Checkbox/Date) + تحقق بنفس القواعد في الفرونت والسيرفر (ملف rules واحد مشترك بدل نسختين لأن Next يسمح بالمشاركة). نافذة تأكيد التغييرات (قديم→جديد + Reset) = Dialog عميل بيقارن `FormData` بالصف.
  - لا يوجد permissions per-op بعد (الأدمن واحد على الأرجح) — لو الأدوار اتطلبت: `auth.ts` + جدول roles، وكل Server Action بيفحص صلاحيته (الإخفاء في الواجهة مش حماية).
  - Laravel-only (يتترجم): `make:feature` → سكريبت `scripts/make-entity` أو نمط entry واحد؛ `StructureTest` → اختبارات Vitest/Node تفحص `entities.ts` (كل entity له title/searchable/sort whitelist/publicUrl)؛ Spatie/FormRequest/Resource/Inertia = Server Actions + zod + Route Handlers؛ `RecordAuditAction` = `audit()` الموجودة في `db.ts`.
- **Acceptance test**
  1. entity جديد بسطر واحد في `entities.ts` يظهر في السايدبار وبحث الأماكن والقايمة والإضافة والسلة والـ audit من غير ملف تاني.
  2. قايمة فيها 25 سجل: افتراضي 10/صفحة، `?per_page=50` يشتغل، `?per_page=7` و`999` يرجعوا 10 و100، والفرز بكل عمود (نص/رقم/تاريخ) بالاتجاهين، و`?sort=drop table` مرفوض.
  3. تعديل حقلين ← نافذة تأكيد بالتغييرين ← Reset لواحد ← تأكيد ← واحد بس اتكتب في DB وفي `audit`.
  4. حذف: dialog بخيارين؛ للسلة يختفي من القايمة والموقع ويظهر في السلة؛ نهائي يحتاج checkbox ويمسح الملف من `data/media` ولا يمسحه الحذف العادي.
  5. «Save and stay» ما يفضّيش أي حقل؛ تاب `?tab=` يرجع بعد reload.

---

### PAGE-CONTENT-RULES.md
- **Applies?** adapt (README: تتناول «محتوى الصفحات من اللوحة»؛ الآلية الأصلية publish-to-files/opcache/HTML cache خاصة بـ Laravel، والمبدأ ينطبق بالكامل).
- **Concrete requirements**
  1. نصوص الصفحات العامة (و`alt`/`title`/`aria-label`/`placeholder`) تتنقل لقاعدة البيانات؛ الـ layout والـ classes والروابط تفضل في الكود.
  2. جدول `site_pages`: صف **لكل صفحة** في `pages.json` (يتعمل تلقائياً، صفحة جديدة تظهر في اللوحة فوراً)؛ `slug`، `title`/`description` (`{ar,en}` = SEO)، `noindex` (يقدر يضيف noindex بس)؛ soft delete: السلة ترجع الصفحة للملف الأصلي.
  3. جدول `site_page_contents`: صف لكل slot: `site_page_id` (restrict)، `key` (`h1-1`,`p-4`,`img-3-alt`)، `kind` (`text` | `html`)، `role` (`faq_question`/`faq_answer`)، `position`، `value {ar,en}`؛ unique `(site_page_id,key)`.
  4. اللوحة: تعديل الصفحة → تبويب **Content** فيه كل الـ slots (عربي+إنجليزي جنب بعض، بحث، قديم/Reset، نافذة تأكيد). صلاحيات `site_pages.*`, `site_page_contents.*`.
  5. مسار الأداء: **الحفظ** يكتب ملف مترجم لكل لغة/صفحة + manifest؛ **القراءة** من الملف مش من DB؛ **كاش HTML** لكل صفحة ولغة (GET بس، من غير query)؛ ترويسات `ETag` و`Cache-Control: public, max-age=60, stale-while-revalidate=86400`؛ الصفحات العامة بلا session ولا cookie؛ مفتاح الكاش يحتوي mtime الـ manifest عشان الـ deploy ما يقدمش HTML بأصول قديمة.
  6. ملف ناقص يتبني من DB مرة واحدة؛ لو DB مش متاحة يتقدم النص الأصلي (ويتسجل warning).
  7. على كل deploy: build + restart SSR + `site:publish-content` (يعيد بناء الملفات ويفرّغ الـ HTML المخزن).
  8. الأمان: slots `html` تتنضف عند الحفظ **وعند الترجمة** (وسوم inline مسموحة فقط: `span strong em b i a br small sup sub u abbr mark time code wbr`، سمات قليلة، روابط `http(s)/mailto/tel/relative`؛ لا scripts ولا handlers ولا `javascript:` ولا block)؛ slots `text` تتهرّب (escaped).
  9. slot لصفحة تانية يتجاهل؛ القيم الفاضية مرفوضة؛ title/description بحدود SEO (25–65 / 70–160).
  10. FAQPage JSON-LD يتبني من slots `faq_question/faq_answer` — ما يخرجش عن النص الظاهر.
  11. المستورد (seeder): يعطي كل صفحة صفها أولاً ثم يستورد النص؛ **يضيف الناقص فقط** — إعادة التشغيل ما تكتبش فوق تعديل.
  12. الاختبارات ما تلمسش الملفات الحقيقية (مسار temp + store الكاش في الذاكرة).
  13. تحويل صفحة: سكريبت استخراج (PascalCase) يعيد كتابة ملفي اللغتين (`{t('h1-1')}`، العنصر المختلط inline = `dangerouslySetInnerHTML`) ويكتب JSON بيانات؛ **يرفض** صفحة بنية slots مختلفة بين اللغتين؛ **مقارنة HTML قبل/بعد لازم تطابق** في اللغتين؛ ما يتحول من الكتل المختلطة يتبلّغ عنه.
  14. **القوايم**: أي بلوك متكرر (FAQ، كروت اليوم، الخطوات، صفوف جدول، term/definition) = قالب واحد في JSX يتكرر على `list('l1')`، وعناصره slots `{list}-i{n}-f{k}` و`{list}-i{n}-icon` (رقم 1-based، `"0"` ممنوع)؛ `n` للترتيب فقط؛ الصفحة تعرض ما هو موجود.
  15. تبويب **Lists** في اللوحة: لكل قايمة وعنصر اللغتين، **Add item** (نسخة من الأخير)، **Delete** (للسلة، **عنصر واحد على الأقل يفضل**)، **↑ ↓**؛ صلاحيات `add_item|delete_item|move_item`؛ الأزرار تستنى لو فيه نص غير محفوظ؛ تبويب Content المسطح يعرض غير عناصر القوايم.
  16. تعريف القايمة (العنوان، حقول العنصر، الأيقونات) مكتوب مرة واحدة في ملف JSON بيانات.
  17. تحويل القوايم: dry-run أولاً، ثم فعلي، ثم أمر تحويل الصفوف الموجودة (ما يضيّعش شيء)؛ فقط البلوكات المتطابقة الماركاب تتحول؛ ما فيه فورم/hooks/ids/روابط مختلفة يتبقى كود ويتبلّغ؛ تحقق بلقطة DOM لكل الصفحات قبل/بعد (متطابقة).
  18. صفحة جديدة فيها بلوك متكرر: تتكتب كقايمة من البداية (نمط `makeList(content)`)، ومحتواها يتزرع بالـ seeder، ممنوع N نسخ ثابتة.
- **How it maps to iCafe**
  - iCafe موقع ديناميكي بيقرا من SQLite وقت الطلب، فمفيش خطوة "publish to files" ضرورية: بدلها `unstable_cache`/ISR مع `revalidateTag('content')` بيتنادى من كل write في `crud.ts` (نفس فكرة الـ forget على الـ saved/deleted). `Cache-Control` + ETag من route handlers لو الصفحات static.
  - الجدولان: `pages` موجود أصلاً (`entities.ts` key=pages: title/slug/body/meta_description) = شبه `site_pages`. الناقص: `site_page_contents`-like (slots) للنصوص المضمّنة في مكونات الصفحات (hero, banner, brewing, sections موجودين كـ `groupsDef` = نسخة مبسطة)، وقوايم الصفحات (tiles/services/faq موجودة كـ entities = تطبيق قاعدة «القوايم»).
  - `content.ts` seed additive = نفس مبدأ «يضيف الناقص فقط»؛ حافظ عليه لأي سلوك جديد، واختبره بتشغيله مرتين.
  - تنضيف html: `body` في pages بيقبل HTML → لازم sanitizer على الحفظ **وعند العرض** (مثلاً allow-list بنفس الوسوم؛ وسوم block مسموحة في صفحة المحتوى لأنها صفحة كاملة — قرار: إما تتقيد بـ inline أو بـ allow-list أوسع موثّقة).
  - JSON-LD لـ FAQ يتبني من `faq_items` المنشورة وبالترتيب.
  - Laravel-only: opcache/`storage/framework/site-content`, `php artisan site:*`, Inertia props, `make:guest-page`, سكريبت node لتحويل JSX الأصلي (يتعمل مرة لو فيه نصوص مبرمجة في مكونات iCafe — اعمل جرد أولاً).
- **Acceptance test**
  1. تعديل slot/عنصر قايمة من اللوحة يظهر على الصفحة العامة (بعد revalidate) من غير deploy، وصفحة غير معدلة تطلع HTML مطابق byte-for-byte قبل/بعد الاستيراد.
  2. إعادة تشغيل الـ seed مرتين لا تكتب فوق تعديل ولا تكرر صفوف.
  3. حذف آخر عنصر من قايمة مرفوض (واحد يفضل)؛ ↑↓/إضافة/حذف بيغيّروا الصفحة والـ JSON-LD.
  4. إدخال `<script>` أو `javascript:` في slot html يتشال عند الحفظ وعند العرض.
  5. لو DB فاضية/غير متاحة الصفحة تطلع بالنص الافتراضي مش فاضية ولا 500.

---

### TABLE-CACHE-RULES.md
- **Applies?** adapt (README: لا تنطبق كأولوية «زيادة»، لكن ADMIN-RULES §15 اتنفذت وبقت مطلوبة؛ أوافق: تنطبق بتكييف، **بعد** ما الأساسيات تشتغل). كاش = **كاش المتصفح فقط** (IndexedDB/localStorage/Cache API)، ولا كاش سيرفر.
- **Concrete requirements**
  1. تحميل مسبق في الخلفية لما تتفتح قايمة وتتعمل scroll (أو idle بعد أول رسم): الجدول كله + بيانات علاقاته + الصور؛ أول صفحة من القايمة بتيجي من السيرفر عادي (الشاشة ما تبقاش فاضية).
  2. دفعات صغيرة (مثلاً **200 صف** للطلب، طلب واحد في المرة، وقفة بينهم، توقف لو التبويب مخفي)؛ الصور بنفس الأسلوب عبر كاش المتصفح، قليل في المرة.
  3. بعد انتهاء التحميل: الفلاتر والبحث (اسم + تاريخ) والفرز وحجم الصفحة والـ pagination **كلها في المتصفح**، بنفس الـ UI.
  4. الكتابة دايماً للسيرفر (تحقق/صلاحية/audit)؛ بعد النجاح يتحدّث **السجل ده فقط** في النسخة المحلية (upsert by id / remove id)؛ ممنوع إعادة تنزيل الجدول لتغيير واحد.
  5. **الانتهاء: يوم واحد** (`savedAt` > 24 ساعة ← تُمسح وتتعاد)؛ وتُمسح عند الخروج، وعند تغيير دور/صلاحيات المستخدم، وعند تغيير `schemaVersion`.
  6. الأمان: endpoint التحميل المسبق يطلب نفس صلاحية `list`؛ الصفوف = نفس الـ Resources (لا موديل خام، لا أعمدة مخفية)؛ النسخة لكل مستخدم وتتمسح عند logout؛ من غير صلاحية = لا نسخة.
  7. UI صادق: مؤشر صغير غير حاجب «جاري تحميل البيانات في الخلفية x / total» + زر تحديث؛ لحد الانتهاء القايمة بتشتغل من السيرفر.
  8. (8a) الشو والتعديل بيستخدموا النسخة: الفتح فوري من الصف، ثم بيانات السيرفر الحقيقية تستبدلها؛ الـ shared props لازم تتضمن في النسخة الفورية؛ الفورم يعيد المزامنة مع البيانات الحقيقية إلا لو المستخدم كتب.
  9. تغييرات مستخدمين تانيين تظهر بعد الانتهاء أو بالتحديث (مقبول).
  10. بنية مقترحة: `GET /{models}/data?after=<id>&limit=200` (ترتيب id، يرجع rows + `next` + `total`، صلاحية list، حد أقصى للـ limit)؛ hook/store مشترك (IndexedDB wrapper, batch loader, local filter/search/sort/paginate, image prefetcher, expiry)؛ الصفحات ما تتغيرش غير بمفتاح الجدول.
  11. اختبارات: cursor/limit cap/صلاحية/لا حقول مخفية؛ منطق الانتهاء؛ **تطابق الفلتر المحلي مع الفلتر على السيرفر**.
  12. دروس: شكل الصف (مفاتيح الـ Resource) جزء من النسخة — شكل مختلف يبطلها؛ التواريخ تُقارن كنص يوم (`created_day`) بتوقيت العرض مش UTC؛ route الـ sync يتعرّف قبل `{model}`؛ تسخين الصور يعتمد على HTTP cache فيحتاج ترويسات كاش لـ `/media`؛ الصفحة الفورية لازم تنشر الـ shared props (وإلا crash في `auth`).
  13. جداول ضخمة (> `MAX_LOCAL_ROWS` = **30,000**) ما تتنزلش؛ تفضل من السيرفر (بحث/فلاتر/فرز/صفحات) والتصدير يقرا دفعات `/sync` عند الضغط.
- **How it maps to iCafe**
  - الجداول صغيرة (nav, faq, tiles, services, pages, redirects, منتجات/طلبات من ibusiness) فالفايدة الحقيقية: بحث/فلتر فوري. نفّذه بعد pagination سيرفر شغال (القاعدة 3 من CRUD-RULES تبقى هي الوضع الافتراضي أولاً).
  - `src/lib/sync.ts` موجود (اسمه يوحي مزامنة ibusiness؛ **اقرأه قبل** ما تسمي endpoint — مفيش تعارض أسماء): أضف `GET /ibusinessc/api/data/[entity]?after=&limit=` Route Handler (يفحص الجلسة)، ومكتبة عميل `lib/table-store.ts` (IndexedDB) + hook `useLocalTable`.
  - مفتاح الـ store: `userId + role/permissions hash + locale + schemaVersion`؛ `schemaVersion` = hash من `Field[]` الخاص بالـ entity.
  - تغيير اللغة ما يمسحش (قرار ADMIN-RULES §15)؛ logout يمسح (ربط في `actions.ts` logout + `CacheKeeper`-like client).
  - الإنتاج فقط (`npm run build && npm start`)، مش dev.
  - Laravel-only: Inertia `instantRecord`/`ActionButton instant`/`useAdminForm` → في Next: `router.prefetch` + `useOptimistic`/state من الصف، وServer Component بيحل محله.
- **Acceptance test**
  1. فتح قايمة منتجات (>200 صف مثلاً بالـ seed) ← الدفعات متتابعة، المؤشر يعدّ، وبعدها الفلتر/الفرز/البحث بدون طلبات شبكة.
  2. تعديل صف ← طلب واحد فقط + السجل ده اتحدّث في النسخة (من غير إعادة تنزيل).
  3. بعد 24 ساعة (حاكي `savedAt`)/logout/تغيير الدور/تغيير `schemaVersion` ← النسخة تتمسح وتتعاد.
  4. نتيجة فلتر محلي = نتيجة نفس الفلتر على السيرفر (اختبار تطابق).
  5. مستخدم بلا صلاحية list يتلقى 403 من endpoint الدفعات ولا يتخزن عنده شيء.

---

### UI-RULES.md
- **Applies?** adapt (README: UI/CRUD قرئت كاملة؛ الأصل Tailwind/shadcn/Inertia؛ المبادئ كلها صالحة).
- **Concrete requirements**
  1. **جدول عريض ما يخرجش من الشاشة (خصوصاً RTL):** كل flex/grid child فيه محتوى ممكن يكون أعرض من الشاشة ⇒ `min-w-0` (grid: `grid-cols-[minmax(0,1fr)]`)؛ غلاف الجدول `overflow-x-auto`؛ الـ `<main>` نفسه `min-w-0`. الجداول من مكون واحد.
  2. RTL: الإطار ما يتقلبش (السايدبار شمال، الصفحة يمين) والنص بس يتبع اللغة؛ استخدم خصائص منطقية (`ms-/me-/ps-/pe-`, `text-start/end`) ممنوع `ml/mr/text-left/right`؛ اختبر كل قايمة/فورم بعرض ضيق **باللغتين**.
  3. **اختيار الأعمدة:** قايمة Columns (checkbox لكل عمود) محفوظة في `localStorage` (`<app>.columns:{locale}:{pathname}`) بلا انتهاء، مطبقة بـ `<style>` مولّد `:nth-child` (يشتغل على صفوف تتحمل لاحقاً). المخاطر: خبّي الخلايا بـ `:not([colspan])` (صف «لا يوجد» ما يختفيش)، المفتاح بالـ label مش الفهرس، `localStorage` في try/catch. حجم الصفحة: افتراضي 10 أقصى 100.
  4. زر الحذف (destructive): `--x-foreground` ≠ `--x` وتباين ≥ **4.5:1** في الثيمين (أبيض `oklch(0.985 0 0)` على الأحمر، الغامق `oklch(0.505 0.213 27.518)`)؛ أزرار حذف ناعمة في الجداول = نص أحمر على خلفية حمرا 10%.
  5. **صفوف/كروت:** toolbar الجدول (مبدّل **Rows | Items**، أزرار 1|2|3|4 كروت في السطر، قايمة الأعمدة) **تحت الجدول في سطر واحد مع الـ pagination** (حجم الصفحة + إجمالي · روابط · مبدّل/عدد/أعمدة) ويلتف على الموبايل فقط؛ المبدّل ظاهر على الديسكتوب **والموبايل** (ممنوع إخفاؤه بـ breakpoint)؛ الكروت: `label: value` متراصة على الموبايل، grid `repeat(var(--per-row), minmax(0,1fr))` على الديسكتوب (≥768px)؛ الموبايل حد أقصى 2؛ الافتراضي: كروت+1 للموبايل (<768) وصفوف+3 للديسكتوب؛ محفوظ لكل صفحة بلا انتهاء (`table-view:{path}`, `table-per-row:{path}`, وكمان الأعمدة و`filters.open:{path}`)؛ ليست كاش الصفحات فلا تمسحها. التطبيق بـ `data-table-view` وCSS variable `--label` من `<thead>`؛ `display:none` لعمود مخفي `!important`؛ خلية `td[colspan]` الفاضية متوسّطة؛ خلية الأكشنز بلا caption.
  6. **5b القيم المترجمة:** زوج `x_ar/x_en` = **عمود واحد** (`BilingualCell`)؛ اللغة الحالية كبيرة غامقة والتانية صغيرة باهتة؛ كل سطر مقصوص **3 أسطر** (`line-clamp`)، «عرض المزيد» يظهر لو مقصوص ويضيف 3 أسطر لكل ضغطة، ثم «عرض أقل»؛ ممنوع عمودين (عربي وإنجليزي) وممنوع `String(row.title_ar)`؛ الخلية `min-w-48 max-w-md`.
  7. **النص ما يخرجش من صندوقه:** كل أب flex/grid حتى الكارت `min-w-0`؛ العنصر `min-w-0 flex-1` ويلتف (`break-words`) أو `truncate` **مع** `min-w-0` و`title` بالنص الكامل؛ الأرقام/الأيقونات `shrink-0`؛ الروابط/الـ slugs `break-all`؛ خلايا الجدول `max-w-*` + `break-words`. المربعات والقوايم المرتبة **سطر واحد** (`block min-w-0 truncate` + title)، واسم صفحة/سجل = `<a>` حقيقي (`target=_blank rel="noopener noreferrer"` للصفحة العامة). اختبار: عنوان 120 حرف + كلمة 60 حرف بلا مسافات، باللغتين، عرض 360px.
  8. **«محمّل من السيرفر» في كل صفحة (حتى لو من الكاش):** أي شيء مرة-لكل-تحميل-تطبيق يعيش على مستوى module، ما يتحطش في effect تبع layout/page (بيعاد mount مع كل تنقل)؛ مستمعو الكاش يبدأوا في ملف الدخول؛ القرار «من الكاش/من السيرفر» في أحداث `before`+`navigate` فقط. تحقق في متصفح حقيقي: hover على لينك ثم ضغطة → «من الكاش» وبلا طلب X-Inertia/RSC؛ ضغطة تانية → إشعار واحد.
  9. **زر السايدبار على الموبايل ما يتفوتش:** تحت 768px الزر كبير (3rem، أيقونة 1.6rem)، حد قوس قزح بيلف دايماً (`@property` + `conic-gradient`)، ونبض/اهتزاز دايم؛ الديسكتوب عادي؛ `prefers-reduced-motion` يشيل الحركة ويبقي الحجم والحد؛ selector `button.sidebar-trigger-attention` يغلب الـ utilities من غير `!important`؛ ألوان القوس قزح استثناء وحيد من «ألوان الثيم فقط» وتفضل في CSS.
  10. **زر جنب input ما بيشتغلش أول مرة** (blur بيحرك الزر): الزر يعمل على `onMouseDown` (مع `preventDefault`) + `onClick` للكيبورد، أو احجز مساحة الخطأ.
  11. **الفورم ما يفضاش بعد «حفظ والبقاء»:** `setData(obj)` يستبدل الكل؛ ممنوع؛ الدمج فقط؛ الـ hook يدمج الكائن؛ صلّح الـ generator؛ تقرير الأخطاء يحمل `formState.missingFields` وtrail.
  12. **تقرير الأخطاء Advanced بيحتفظ بـ trail:** ring buffer آخر **60** حدث في `sessionStorage` (فتح صفحة/تنقل/خطأ HTTP/فتح فورم/تغيير حقل (الاسم+القيمة مقصوصة 60 حرف، **الأسرار مش بتتسجل**)/حقل غير صالح/Reset/بدء الإرسال (method,url,عدد الحقول,الحقول الناقصة)/حظر المتصفح/انتظار-تأكيد-إلغاء النافذة/حفظ/فشل (errors,message,requestId)/AI)؛ الكتابة في حقل واحد تتطوي في مدخل بعدّاد؛ شكل التقرير `{…submit, formState:{expectedFields,sentFields,missingFields}, trail:[{t,event,detail?,count?}], requestId, server, note}`؛ كل ميزة جديدة تغيّر بيانات/ترسل طلب تنادي `trail('area:event',…)` عند البداية والنتيجة والفشل.
  13. **مدخلات مشتركة:** ملف لكل نوع (`text, textarea, number, date, checkbox, select, password, file, image, rich-text`) كلها على `useField` وتعرض `<FormField>` (label + نجمة + خطأ مترجم + «القيمة القديمة/Reset»)؛ checkbox «تذكرني» لازم يكون مربوط بالفورم؛ إضافة نوع = ملف + سطر في الـ generator + اختبار القايمة.
  14. **Rich text:** لكل حقل HTML؛ الصور ترفع للتخزين والـ HTML فيه `<img src width height data-align alt>` فقط؛ الصورة inline؛ شريط للعرض/الارتفاع/النسبة/alt/المحاذاة ومقبض زاوية؛ وضع `inline` بلا فقرات؛ فاضي = `''`؛ تنضيف السيرفر (مش `strip_tags`)؛ القوايم تعرض `htmlToText()`. مخاطر: `value` يتغير من برا (Reset) فـ `setContent(value,{emitUpdate:false})`؛ مئات المحررين تتركّب lazy؛ listeners الـ resize تتنضف.
  15. **مجلد لكل صفحة:** `pages/{models}/{index,show,trash,create,edit}/index.tsx` + `create|edit/form.tsx` + `rules.ts`؛ create وedit ما يشتركوش فورم (بيتفارقوا)؛ المشترك هو مكونات الحقول؛ أنواع الصفحة المحلية في مجلدها.
- **How it maps to iCafe**
  - اللوحة الحالية RTL عربية؛ ثبّت الإطار: sidebar يسار دايماً وbody `dir=rtl` للنص فقط (قرار ADMIN-RULES §6). استخدم logical properties في Tailwind.
  - مكوّنات مطلوبة في `src/components/admin/`: `DataTable` (cols menu/rows-items/per-row/pagination toolbar), `BilingualCell`, `QuickView`, `fields/*`, `ImageField`+`StoredImage`(popup بزووم), `RichTextField` (لو اتقرر), `FormField`, `TrailProvider` (module-level في entry client), `ErrorReport` ("i" popup). Next App Router: layouts **لا** تعاد mount عند التنقل — لكن الـ templates/Client components داخل الصفحات تعاد؛ فأي مرة-لكل-تحميل ينبغي في `useEffect` داخل Client Component عام في root layout مع module-level guard.
  - زر السايدبار الموبايل + حد قوس قزح = CSS في `globals.css` داخل `@media (max-width:767px)`.
  - تباين 4.5:1: افحص ألوان الأزرار/الشارات/الحذف في الثيمين (light افتراضي + dark).
  - Laravel-only: `StructureTest::*` (الاختبارات المقابلة تتكتب كـ lint/Vitest يفحص الملفات: لا `<img>` خام في admin، لا `ml-/mr-`، كل `truncate` معه `min-w-0`|`block`|`max-w`، لا `setData({`)؛ Inertia `setData`/`useForm` ينطبق على React `useState` object replace.
- **Acceptance test**
  1. قايمة بـ 10 أعمدة عند 360px بالعربي والإنجليزي: لا scroll للصفحة كلها، الجدول يتمرر داخل نفسه، والمبدّل/الأعمدة/الـ pagination في سطر تحت الجدول.
  2. عنوان 120 حرف + كلمة 60 حرف بلا مسافات داخل كارت وجدول وقايمة مرتبة ما تخرجش من الصندوق.
  3. الأعمدة المخفية، العرض (كروت/صفوف)، عدد الكروت/سطر تفضل بعد reload ومن غير انتهاء؛ صف «لا يوجد» ما يختفيش لو العمود الأول اتخبّى.
  4. زر الحذف مقروء (تباين ≥ 4.5) في الثيمين؛ زر السايدبار على 375px كبير ومتحرك، ومن غير حركة مع reduced-motion.
  5. «حفظ والبقاء» ما يفضّيش الحقول؛ زر Reset تحت input بيشتغل من أول ضغطة حتى مع خطأ blur.

---

### all-page-text-from-the-database.md
- **Applies?** adapt (README: apply). الأصل: صفحات مولّدة prerendered (980 صفحة، ~120k نص) فاحتاج `site_texts` + rewriters؛ iCafe فيه كود Next حقيقي فالحل أبسط: **ولا نص ظاهر في الكود**.
- **Concrete requirements**
  1. «ممنوع نص ثابت في الموقع، كله من قاعدة البيانات» (كلام المالك حرفياً).
  2. كل نص كتلة (heading/paragraph/list item/cell/term/button/label/caption) ليه صف؛ الماركاب inline جزء من الكتلة؛ script/style/svg/noscript ما يتقراش.
  3. الصف: `page` + `key` (`{section}.{n}`) + اللغتين في نفس الصف (أو صف لكل لغة لو البنية مختلفة) + `zip_value` (النص الأصلي)؛ الاستيراد **ما يكتبش فوق صف أبداً** (تعديل اللوحة يكسب) ويدعم `--dry-run`.
  4. **نص مربوط بسجل** (`source = {table}:{id}:{field}`): الصفحة تعرض حقل السجل نفسه فتعديل السجل يغيّر الصفحة؛ بحث اللوحة يقول «كلماته جاية من …» وحالة السلة؛ جدول جديد = سطر في `SOURCES` + أمر ربط + `forgetSource()` في أحداث الكتابة.
  5. **التقديم:** نفس الكلمات = نفس الماركاب byte-for-byte؛ قيمة معدلة تستبدل محتوى الكتلة (escaped)؛ صف في السلة يشيل الكتلة؛ لا صف/قيمة فاضية/DB واقعة = الصفحة زي ما كانت؛ كاش لكل صفحة يتنسى بالكتابة وبـ «Clear the site cache».
  6. **دليل لكل استيراد:** قبل تشغيل مجموعة صفحات: كل صفحات المجموعة متطابقة byte-for-byte من الصفوف، وتعديل حي واحد على الصفحة الحقيقية ثم رجوعه.
  7. مقارنة نص مخزن بـ `spaces()` مش `plain()` («<300 ms» كلمات مش وسم).
  8. **الهيدر/المنيو/الفوتر:** مجموعة مشتركة واحدة (`site-header`/`site-footer`) مش لكل صفحة؛ صف لكل نص مختلف باللغتين؛ يتلاقى بالكلمات (`zip_value`) مش بالمكان؛ تعديل واحد يوصل كل الصفحات؛ صف في السلة يشيله من الكل.
  9. **title وdescription** لكل صفحة صفوف (`head.title`/`head.description`) باللغتين؛ التعديل يغيّر OG/Twitter اللي بنفس الكلمات؛ نصوص المشاركة صفوف (`head.share_title`, `head.share_description`, `head.image_alt`)؛ الصفحة ما تفقدش عنوانها (فاضي/سلة = لا تغيير)؛ حدود SEO (عنوان 25–65، وصف 70–160).
  10. **من الجدول المرتبط:** نص هو حقل سجل يتربط به (يتربط بس لو العربي AND الإنجليزي = حقل واحد لسجل واحد؛ نص بلغة واحدة ≥ 12 حرف؛ عدة سجلات بنفس الكلمات → اللي slug ينهي node الصفحة وإلا يتساب)؛ تحديث سجل يتنسّى الصفحات المربوطة؛ أعد التشغيل بعد أي استيراد/ترجمة (يضيف فقط). النص اللي مفيش له جدول يفضل صف `site_texts`.
  11. صفوف مشتركة: `site-shell` (skip link، banner اللغة، منيو الموبايل، شريط التواصل، شريط الكوكيز)، `site-labels` (`aria-label, placeholder, data-label, title, alt` — صف السلة **ما يشيلش label**)، `site-figures` (كلمات داخل svg)؛ تكلف صفحة مخدومة صفر لحد ما تتعدل؛ لو العربي والإنجليزي مش متطابقين = صف بلغة واحدة.
  12. **التعديل يحافظ على ماركاب inline غير المتغير** (بداية/نهاية الكتلة، عنصر حول الباقي، الكلمات المتغيرة نص عادي escaped؛ لو مش ممكن القص بأمان = كل القيمة نص عادي).
  13. **البيانات المنظمة (JSON-LD) تتبع النص المعدل** (breadcrumb, name/description, FAQ answer, وعناوين `head.*`).
  14. `<section id>` كل نصوصه في السلة يروح كله (ما يتبقاش إطار فاضي)؛ استرجاع صف يرجّعه؛ وكذلك **عنصر قايمة/صف جدول/كارت/قايمة** كل نصوصه في السلة يروح كله (ما يتبقاش أيقونة بلا كلام)، إلا لو فيه رابط/صورة/input.
  15. أعداد الكلمات في الجمل (مثل «13 case studies») تتبع الجدول؛ الجمع العربي (3–10 → «دراسات حالة»).
  16. مجلدات خارج بادئة اللغة (`trust`, `app`): تتسجل في `FOLDERS`، الصف `page` = node الصفحة، تتبعت للـ twinning بعنوان مميز؛ **صف بلغة واحدة ما يظللش صف يدوي**؛ مجلد جديد = أضفه، hash قبل/بعد (متطابق)، تعديل حي ورجوع.
  17. صفحة تُخدم والجداول غير مقروءة **ما تتخزنش أبداً** (`Cache-Control: no-store` بلا ETag) — عشان الـ CDN ما يحتفظش بنسخة القيم القديمة.
  18. ما زال خارج: JSON-LD كامل، ملفات بيانات `public/data/*.json` اللي أدوات العميل تحملها.
- **How it maps to iCafe**
  - iCafe: بدل rewriters على HTML جاهز، **المكونات تقرا من DB**: جدول `site_texts` (`key` فريد مثل `home.hero.title`, `footer.copyright`, `a11y.cart.label`) + `getText(key, lang?)` في `content.ts` (مع كاش + fallback للافتراضي في `content-defaults.ts` لو DB واقعة أو الصف ناقص). الـ settings groups الحالية (hero/banner/brewing/sections/site) = البداية؛ وسّعها لكل نص ظاهر: الهيدر/الفوتر/الـ cart/الـ checkout/الأخطاء/placeholders/aria-labels/alt/عناوين الأقسام/رسايل الحالة.
  - جرد إلزامي أول خطوة: `grep` لكل حرف عربي/إنجليزي داخل `src/app/(site)` و`src/components` (JSX text, `aria-label`, `placeholder`, `title`, `alt`, metadata). كل نتيجة = نص من DB أو مبرر («كود/رمز» فقط). الاستثناء: لوحة التحكم نفسها (ليست "الموقع").
  - ربط بسجلات: عنوان صفحة المنتج/الصفحة/الأسئلة بيجي من حقل السجل؛ `publicUrl` + `searchable` في `Entity` هما بوابة الربط مع بحث «الكلام ده فين؟».
  - كتلة تتشال لما كل نصوصها في السلة: في React = شرط render (`if (!rows.length) return null`) لكل قسم/قايمة/عنصر.
  - title/description لكل route: `generateMetadata` من DB (قيم `head.*`) + حدود 25–65/70–160 وقت الحفظ؛ OG/Twitter تتبع نفس القيمة ما لم يُحدّد غيرها.
  - JSON-LD (FAQ/Breadcrumb/Product) يتبني من نفس الصفوف المنشورة.
  - `no-store` على أي صفحة أُخذت من fallback (DB واقعة) — لا ISR ولا CDN cache للنسخة الاحتياطية.
  - Laravel/generator-only: `SiteTextsImportCommand`, `twinAddress`, `zip_value`, `FOLDERS`, hashing 980 صفحة، `SiteTexts::rewrite/blocks/merged` (مش لازم لأن الكود مصدر الحقيقة — يتبدّل بـ seed من `content-defaults.ts` مرة واحدة).
- **Acceptance test**
  1. `grep` على `src/app/(site)` و`src/components` ما يلاقيش نص مكتوب (عربي/إنجليزي) خارج `content-defaults.ts` وملفات seed.
  2. تعديل نص من اللوحة (header link, زر, aria-label, placeholder, alt) يظهر في الموقع بعد الـ revalidate ثم يرجع بالتراجع.
  3. DB ممسوحة جزئياً (حذف صف نص): الموقع يطلع بالنص الافتراضي وليس فاضياً/500، وصف في السلة لكتلة كاملة يشيل الكتلة ولا يخلي أيقونة يتيمة.
  4. تعديل حقل سجل (اسم منتج/خدمة) يغيّر كل مكان يظهر فيه (الصفحة، الـ meta، JSON-LD).
  5. الاستيراد/seed مرتين لا يكتب فوق تعديل.

---

### dashboard-first-page.md
- **Applies?** adapt (README: أول صفحة اختصارات). ملاحظة: القاعدة العامة (`dashboard-searches.md`) تضيف الباحثين فوق الاختصارات؛ ما بتتعارضش.
- **Concrete requirements**
  1. الصفحة الأولى `/admin/dashboard` = `<QuickAccess items sections/>`: **كارت لكل قسم في السايدبار** بزر لكل صفحة يقدر الشخص يفتحها (**أول 8 + «عرض الكل (n)»**)، مبني من **نفس** `mainNavItems`/`navGroups` اللي بتبني السايدبار (مصدر واحد: صفحة/قسم جديد يظهر لوحده)؛ قسم مفيش فيه شيء قابل للفتح يتخفى.
  2. بعدها زرّا العرض التقديمي (`DashboardGuides`).
  3. **ممنوع** عدّادات زيارات/رسوم/بلاطات إحصاء في الصفحة الأولى.
  4. كل أرقام الاستخدام في صفحة `/admin/visits` (الجداول الأكثر فتحاً، الجداول اللي سجلاتها اتغيرت، بلاطات «خلي بالك»، زوار الموقع العام) — بصلاحيتها.
  5. أي لوحة مستقبلية: صفحة أولى = `QuickAccess` على سايدبارها + guides؛ أرقامها في صفحة لوحة مستقلة.
  6. اختبارات: `ShowDashboardTest`, `ShowVisitsTest`.
  - (الترتيب بحسب قاعدة الباحثين العامة: بحث المحتوى، ثم بحث الأماكن، ثم كروت الاختصارات. وADMIN-RULES §17: بطاقة «محتاج انتباهك» تظهر فقط لو فيه شيء، من غير عدّاد زيارات؛ ورسالة إعادة الضبط وتحذير الاستثناءات النشطة قواعد عامة تظهر هنا.)
- **How it maps to iCafe**
  - `(panel)/page.tsx` تتحول: `<ContentSearch/>` + `<PlacesSearch/>` (موجودة جزئياً `api/search/route.ts`) + `<QuickAccess places={places()}/>` اللي بتبنى من `admin-nav.ts` `places()` (هو بالفعل المصدر الواحد للسايدبار والبحث) مجمّعة بـ `group`. أضف `NAV_GROUPS` (id، عنوان، أيقونة، لون) إلى `admin-nav.ts` بدل نص `group` حر.
  - لا توجد صفحة Visits حالياً؛ قرار ADMIN-RULES: «مفيش صفحة زيارات عشان الأداء» (HUGO)، ولـ iCafe نقرر: لو اتطلبت إحصاءات تتحط في صفحة منفصلة، مش الأولى. بطاقة «محتاج انتباهك» اختيارية (طلبات جديدة؟ فشل مزامنة ibusiness؟).
  - الصلاحيات: لو فيه أدوار، `places()` يتفلتر بصلاحية كل مكان.
- **Acceptance test**
  1. الصفحة الأولى ما فيهاش أي رقم زيارات/رسم/بلاطة إحصاء.
  2. كل مجموعة سايدبار ليها كارت بأول 8 أزرار و«عرض الكل (n)»؛ إضافة entity جديد تظهر كزر لوحدها بدون تعديل الصفحة.
  3. مستخدم بصلاحيات قليلة يشوف الكروت اللي يقدر يفتحها فقط وقسم فاضي يتخفى.

---

### data-before-code.md
- **Applies?** apply (README: adapt بتغيير الأوامر؛ المبدأ عام لكل مشروع).
- **Concrete requirements**
  1. أي تغيير كوده بيقرا بيانات/عمود/ملف config/env جديد: الترتيب **إجباري**: (1) schema + data أولاً: migration إضافية، ملف config/env، تعبئة البيانات (seed/import)؛ (2) تحديث الكاشات (`optimize` = config+routes+views) **قبل** أن يقرأ أي شيء؛ (3) تأكد إن البيانات موجودة فعلاً بقراءتها من نفس مسار الكود (عدّ الصفوف، `config()` بعد إعادة البناء)، مش بالنظر للملف؛ seeder بيقول DONE في 0ms = ما كتبش حاجة، اقف وادرس؛ (4) **الكود آخر حاجة**: السطر الوحيد اللي يشغّل الميزة (سطر استدعاء rewriter/route/menu item/feature flag) يتحفظ بعد كل ما سبق؛ (5) تحقق حي فوراً + طريق رجوع جاهز (revert سطر/flag).
  2. الكود اللي بيقرا بيانات **يفشل بأمان**: بيانات/config ناقصة ⇒ الصفحة زي ما كانت (لا مطابقة = لا تغيير)، ما يشيلش ولا يفضّي محتوى؛ rewriter يشيل محتوى على «لا صف» فقط للصفوف اللي **كانت موجودة** (soft-deleted) أو بعد ما جدوله اتملى؛ الحالة دي مكتوبة في اختباره.
  3. على deploy حقيقي: `migrate --force` → seeders → optimize → فحص → ثم تبديل الكود.
  4. إثبات الالتزام: سطر PROGRESS للتغيير يقول بالترتيب: بيانات اتملت (عدد) → كاش اتبنى → بيانات اتقرت → كود اتشغّل → فحص حي.
- **How it maps to iCafe**
  - الترتيب في iCafe: `src/lib/migrations.ts` (إضافية، `ALTER/CREATE IF NOT EXISTS`) ثم seed إضافي في `content.ts` ثم **بعد ما** `SELECT COUNT(*)` يأكد، تحديث الكومبوننت/الصفحة اللي تقرا. ملف `.claude/tasks/…` PROGRESS يسجل الترتيب (قاعدة الـ CLAUDE.md العامة).
  - Next: `revalidateTag`/إعادة بناء بعد seed؛ `.env` جديد يحتاج restart. أي ميزة جديدة بتقرا جدول جديد: لو `SELECT` يرجع صفر = fallback للافتراضي (`content-defaults.ts`)، **مش** إخفاء القسم، إلا لو الجدول فيه صفوف محذوفة سابقاً.
  - نسخة احتياطية متحقق منها من `data/icafe.db` قبل أي migration (قاعدة عدم الحذف).
  - Laravel-only: `php artisan optimize`، `bootstrap/cache/config.php`.
- **Acceptance test**
  1. سجل المهمة يوضح الخطوات الخمس بالترتيب مع الأعداد.
  2. تشغيل الصفحة على قاعدة قبل الـ migration/seed: تطلع بالمحتوى القديم، لا 500 ولا قسم مختفي.
  3. seed بيطبع عدد صفوف مكتوبة > 0 أو يشرح لماذا 0.

---

### delete-shows-the-child-rows.md
- **Applies?** apply.
- **Concrete requirements**
  1. نافذة الحذف (مكوّن واحد `DeleteRowButton`) تحمّل عند الفتح **كل الجداول الفرعية** (من `$dependents`) بعدد السجلات المرتبطة + أول عدة صفوف كل واحد رابط لصفحته، ولو جداول فرعية كتير تتعرض كلها.
  2. لكل جدول فرعي اختيار: عند «نقل للسلة»: «انقلهم للسلة كمان» أو «سيبهم»؛ عند «حذف نهائي»: «احذفهم نهائي كمان» أو «سيبهم» (الربط بالأب يتفضّى)؛ لو عمود الربط **إجباري** (ما ينفعش يعيش من غير أب): الجدول يظهر «بيتحذف معاه» بلا اختيار.
  3. الاختيارات تسافر مع الطلب (`children[relation]=delete|keep`)؛ السيرفر يقبل علاقات السجل نفسه فقط (whitelist)؛ بدون اختيار: السلوك الافتراضي (السلة تبقي الأبناء، الحذف النهائي يحذفهم).
  4. كل صف ابن اتنقل/اتحذف له سطر History مستقل باسم الشخص اللي حذف الأب.
  5. جدول جديد ما يحتاج شيء: قايمة `dependents` هي المصدر.
  6. (ADMIN-RULES §3) لا روابط يتيمة ولا منيو بيشاور على صفحة محذوفة.
- **How it maps to iCafe**
  - أضف `children?: {table, fk, required?, label}[]` في `Entity` (مثلاً `nav_links.parent_id`، `pages` ← redirects، منتج ← صور/عروض). `GET /ibusinessc/api/dependents/[entity]/[id]` يرجع `{table,label,count,rows:[{id,title,href}]}`؛ Server Action `deleteRow(entity,id,mode,children)` تتحقق من whitelist من `entity.children`.
  - الـ FK في SQLite: `ON DELETE RESTRICT`، ولا `SET NULL` (قاعدة CRUD). `PRAGMA foreign_keys=ON` شغال؟ تحقق في `db.ts`.
  - `audit()` لكل ابن.
  - منيو/روابط تشاور على صفحة (`pages`) محذوفة: عند حذف صفحة، اعرض `nav_links`/`redirects`/`home_tiles` اللي href بتاعها = `/pages/slug` ضمن الاستخدامات (فحص `hrefUsage` — مقابل لـ «استخدامات» في §3 ADMIN).
- **Acceptance test**
  1. حذف أب له أبناء من جدولين: النافذة تعرض الجدولين بالعدد وأول صفوف بروابط.
  2. «نقل للسلة + keep» يخلي الأبناء ويفضي/يسيب الربط حسب القاعدة؛ «delete» يحذفهم وكل واحد له سطر audit.
  3. طلب مفبرك بـ `children[evil]=delete` يتجاهل.
  4. ابن بعمود ربط إجباري يظهر بلا اختيار.

---

### edit-page-links.md
- **Applies?** adapt (ينطبق، عبر رابط «على الموقع»/«عرض هذا السجل»).
- **Concrete requirements**
  1. `<EditPageLinks record={item}/>` تحت `<Heading>` في **كل** صفحة تعديل، بلا props غير السجل (يقرا الجدول من العنوان).
  2. **«عرض هذا السجل»** يفتح صفحة العرض (فقط لمن عنده صلاحية `{models}.show`).
  3. **«على الموقع»** (`SeeRowOnSite`): يفتح الصفحة العامة اللي بتعرض السجل في **تبويب جديد**، ماشي إلى المكان اللي بيستخدمه ومظلل؛ يظهر **فقط** لجدول له إدخال في `config/table-public-urls.php` وسجل له عنوان.
  4. الـ generator يضعه في قالب التعديل؛ اختبار `EditPageLinksTest`.
  (قواعد الجذر: قاعدة «على الموقع» العامة في CLAUDE.md §20: الزر في الصف وصفحة العرض وصفحة التعديل بنص «على الموقع: <الصفحة>»، ومصدر واحد يربط الجدول بالصفحات، وجدول جديد ما يتسلّمش من غير سطره.)
- **How it maps to iCafe**
  - `Entity.publicUrl` موجود (pages فقط). عمّمه: كل entity بسجلات ليها صفحة عامة يحدد `publicUrl(row)` (أو `publicPage: string` لما الكارت جوه صفحة قايمة، مثل faq → `/pages/faq` أو الرئيسية `#faq`)، ويطلع نص الزر «على الموقع: <اسم الصفحة>». اللوحة تعرض `<EditPageLinks/>` تحت العنوان في `e/[entity]/[id]/page.tsx`.
  - التظليل/التمرير للمكان: `?locate=` أو text fragment (`#:~:text=` — حل HUGO بلا JS). iCafe: استخدم `#:~:text=` بكلمات السجل (يظهر في Chrome/Edge)، أو مرساة id على العنصر لو متاح.
  - الرابط مسار نسبي مش `SITE_URL` مطلق؛ جدول بلا صفحة (redirects، nav) لا زر + سبب موثّق (nav_links: لا صفحة).
  - اختبار (Vitest): كل `Entity` عنده `publicUrl` أو `noPublicPage: true` مع سبب.
- **Acceptance test**
  1. فتح تعديل pages/faq/services/tiles: يظهر «عرض هذا السجل» و«على الموقع: …» وفتحه في تبويب جديد يوصل للعنصر مظلل.
  2. سجل entity بلا صفحة (redirects) لا زر.
  3. صفحة الصف (list) وصفحة العرض فيهما نفس الزر.

---

### every-row-in-both-languages.md
- **Applies?** apply (README: apply). **تحذير:** `entities.ts` الحالي عربي فقط؛ تنفيذها مشروط بقرار «هل الموقع ثنائي اللغة؟» (انظر آخر الملف). لو الجواب نعم، القاعدة ملزمة كاملة.
- **Concrete requirements**
  1. أي كتابة تملأ حقل مترجم (JSON `{ar,en}`) — seeder، أمر استيراد، سكريبت، migration تملأ بيانات، خطوة AI — تكتب **اللغتين في نفس الخطوة**؛ مصدر بلغة واحدة يترجم قبل أن تُعلن الخطوة «تمت»، والترجمة تُراجع (أرقام، أسماء منتجات، لا حروف غريبة من كتابة تانية).
  2. إثبات قبل «تم»: أمر `translations:fill {table} --dry-run` يطبع «missing Arabic: 0, missing English: 0» لكل جدول اتكتب (وعدّادات الجدول «ناقص عربي/ناقص إنجليزي» في اللوحة تؤكد).
  3. المترجم الآلي (مفتاح AI) يعمل أول مسودة (لا يكتب فوق)؛ لو بطيء، تترجم النصوص مباشرة وتتطبق بسطور History — **ممنوع «لاحقاً» بلغة واحدة**.
  4. الأسماء المتماثلة (Python, Docker) تتكتب في اللغتين.
  5. الفورم يسمح بحفظ لغة واحدة أثناء الكتابة؛ القاعدة عن البيانات اللي «تتحط» مش عن منع الحفظ. (ADMIN-RULES §1 أشد: مسودة بلغة واحدة مسموحة، **النشر مرفوض** لو لغة ناقصة.)
- **How it maps to iCafe**
  - لو الموقع ثنائي: أعمدة `field_ar`/`field_en` (SQLite لا JSON-native مريح؛ الأفضل أزواج أعمدة بدل JSON، أو JSON مع دوال) في كل entity نصه عام، `Field.bilingual: true`؛ `crud.ts` يقرا/يكتب الزوج ويفرض النشر (published) فقط لو الاتنين مليانين؛ `scripts/translations-check.ts` يطبع missing لكل جدول (ويخلي seed يفشل لو ناقص). عدّادات «ناقص عربي/إنجليزي» في `/ibusinessc` الصفحة الأولى/بطاقة الانتباه.
  - أي seed في `content.ts` لازم يحمل ar+en معاً.
  - الترجمة بالـ AI: مفتاح في `.env` فقط، يملأ الفورم/الفراغات ولا يكتب فوق.
  - Laravel-only: `translations:fill` artisan → سكريبت node (`npm run translations:check`).
- **Acceptance test**
  1. `npm run translations:check` يطبع 0/0 لكل جدول بعد أي seed/import.
  2. حفظ مسودة بلغة واحدة يعدّي؛ نشرها يُرفض برسالة تحت الحقل الناقص.
  3. اسم تقني (Python) موجود في اللغتين.

---

### filters-must-work.md
- **Applies?** adapt (README: كل فلتر يتختبر).
- **Concrete requirements**
  1. **مكوّن واحد لكل نوع فلتر، مش لكل صفحة:** بحث الاسم + تواريخ الإنشاء + «إضافة فلتر» (FuzzySelect) + مدى min/max + date input = كلها في `filter-bar` فقط؛ الصفحة تحط `<FilterBar filters total/>` ولا تكتب `<select>`/`<input>`/chip خاص بها؛ نوع فلتر جديد = مكون مشترك جديد يستخدمه الكل.
  2. **كل خيار نص مقروء باللغتين** (الحالية كبيرة والتانية صغيرة): ممنوع `[object Object]` أو JSON خام (`{"ar":…}`) أو id أو `null` أو chip فاضي؛ القيمة المترجمة/اسم السجل المرتبط تجي `{ar,en}`؛ المتصفح (`text()`/`otherText()`) والسيرفر (`optionsFor`) الاتنين يحولوها عربي أساسي + إنجليزي بديل؛ ممنوع `String(value)` على خلية.
  3. فلتر علاقة: `column` يشاور على شيء الـ Resource بيرجعه نص فعلاً (`city_name_ar`، `user_name`) أو على قيمة `{ar,en}`؛ افحص ما يرسله الـ Resource قبل كتابة التعريف.
  4. **تحقق في كل مرة** يضاف/يتغير جدول أو فلتر: افتح القايمة بالمتصفح، افتح قايمة **كل** فلتر واقرأ الخيارات (والـ chip بعد الاختيار)، بالعربي والإنجليزي، في وضع السيرفر ووضع الجدول المحلي، واختر واحد وشوف الصفوف تضيق والعدد يطابق. اختبار آلي للسيرفر (`every_filter_option_of_every_list_is_readable_text`: يفشل على غير نص أو `[object` أو JSON خام)؛ المتصفح بالعين.
  5. إصلاح bug فلتر يتم في المكون/الـ helper المشترك مش في صفحة؛ ثم إعادة فحص كل الجداول.
- **How it maps to iCafe**
  - `components/admin/FilterBar.tsx` واحد + `optionsFor(entity, field)` في `crud.ts` (يجمّع distinct values مع العدد، من أعمدة `Field`)؛ الفلاتر تُشتق من `Entity.fields` (`select`/`text` قصير/`parent`) + `created_at` من/إلى + بحث الاسم؛ الـ SQL parameterized وأسماء الأعمدة من whitelist الـ entity.
  - اختبار Node يمر على كل `entities` ويطلب `optionsFor` لكل فلتر ويفشل لو الخيار ليس string مقروء (بدون `[object`/`{`).
  - فلاتر SEO ممنوعة (ADMIN-RULES §17: عمود `seo` بلا فلتر ولا عدّاد).
  - لو اتنفذ الكاش المحلي: فلتر محلي = فلتر سيرفر (اختبار تطابق).
- **Acceptance test**
  1. اختبار آلي يمر على كل فلتر لكل entity وكل الخيارات نصوص مقروءة (لا `[object`, لا JSON).
  2. فتح كل dropdown في كل جدول بالعربي (والإنجليزي إن اتقرر) واختيار قيمة يضيّق الصفوف والإجمالي يطابق.
  3. لا `<select>`/`<input>` فلتر مكتوبة في أي صفحة (grep).

---

### load-the-essentials-first.md
- **Applies?** adapt.
- **Concrete requirements**
  1. فتح الصفحة = الأساسيات فقط (أول صفحة من الجدول، الأرقام، الفورم)؛ كل ثانوي **مؤجَّل**: `defer` لباني يتبع الصفحة، أو endpoint JSON صغير يتنادى عند ضغط زر/فتح قسم (برومبت AI، قايمة أشخاص، شريط العدادات، نافذة معلومات الجدول)، أو شغل خلفية بعد أول رسم (تحميل الجدول الكامل بعد وقفة أو scroll). ممنوع بناء نص كبير أو قراءة ملفات أو استعلام لكل صف عند التحميل لشيء ما طلبه المستخدم.
  2. **الكود الثقيل عند الطلب:** مكتبة كبيرة (`exceljs`)، ملف بيانات كبير، popup نادر = `import()` عند الاستخدام، مش import ثابت في صفحة القايمة.
  3. **لا شغل لكل صف:** العلاقات/الأدوار eager مرة واحدة، ملف يتقرا مرة لكل process، الكتالوج يتبني مرة؛ ممنوع query/قراءة ملف/JSON decode جوه حلقة على صفوف أو جداول.
  4. الـ shared props closures كسولة (تكلّف صفر لو ما اتطلبت)؛ prop مشترك جديد رخيص أو deferred.
  5. الميزات الحية تكلّف صفر وهي idle: polling فقط حين الشاشة مستمعة والتبويب ظاهر والـ websocket واقع؛ صف حي يجيب سجل واحد مش الجدول؛ دفقة إشعارات = سطر واحد.
  6. قبل التسليم: افتح الصفحة واسأل «إيه اللي مش لازم للعرض الأول؟» وأجّله؛ حدود عدد الاستعلامات لصفحات القوايم (`ListQueryCountTest`)؛ تراجع الأداء bug حتى لو الاختبارات خضراء.
- **How it maps to iCafe**
  - App Router: أجّل بـ `<Suspense>` + streaming للأجزاء الثانوية (إحصاءات، عدّادات، «محتاج انتباهك»)، `next/dynamic`/`import()` لـ exceljs وأي محرر غني، Route Handlers صغيرة للـ popups (dependents/table-info). `listRows` فيه `SELECT *` بلا limit — يتحول لـ LIMIT (مع pagination) وSELECT أعمدة العرض فقط.
  - better-sqlite3 متزامن: ما تعملش N+1 في حلقات؛ استخدم JOIN أو `IN (...)` (مثلاً عدد أبناء لكل أب في استعلام واحد).
  - اختبار عدد استعلامات: wrapper حول `db().prepare` يعدّ لكل طلب، وحد أقصى لصفحة القايمة/الرئيسية.
  - الصفحة الأولى للوحة: الباحثان + QuickAccess فقط، ما فيهاش استعلامات ثقيلة.
- **Acceptance test**
  1. صفحة قايمة 1000 صف تقرا 10 صفوف فقط (فحص SQL LIMIT) وتحمّل بدون exceljs/محرر غني في حزمتها الأولية (تحليل bundle).
  2. عدّاد الاستعلامات لصفحة القايمة ≤ حد مكتوب (مثلاً 5) بغض النظر عن عدد الصفوف.
  3. زر تصدير/popup معلومات يحمّل كوده/بياناته عند الضغط فقط (تبويب Network).

---

### login-by-username.md
- **Applies?** apply.
- **Concrete requirements**
  1. كل صندوق دخول (اللوحة وأي «باب») يقبل **إيميل أو username**: صندوق واحد باسم `email` في الفورم والطلب، label «البريد أو اسم المستخدم»، `autoComplete="username"`، **بدون** `type="email"`.
  2. طلب Login واحد مشترك يقرر العمود: فيه `@` ← إيميل، غير كده ← username (يقارن lowercase). كل الفحوص التانية سارية (حساب محظور، صلاحية الباب، throttle، رسالة «بيانات غير مطابقة» نفسها). «نسيت كلمة المرور» تفضل بالإيميل.
  3. لكل شخص `username` (عمود unique nullable، نمط `[a-z0-9._-]{2,40}`)؛ مستخدم جديد يتولد من الإيميل (`mostafa@x.com` → `mostafa` ثم `mostafa-2`…)؛ أمر يملأ الموجودين (idempotent)؛ الأدمن يقدر يضبطه من فورم المستخدم (unique + نمط في الفرونت والباك).
  4. أي شاشة دخول جديدة تستخدم نفس الطلب ونفس صياغة الصندوق؛ قوايم الحسابات (demo/ملف الحسابات للمالك) تعرض الـ username جنب الإيميل.
  5. اختبار `LoginByUsernameTest`. (ADMIN-RULES §4: الإيميل مش إجباري.)
- **How it maps to iCafe**
  - `src/lib/auth.ts` + `(admin)/ibusinessc/login/page.tsx` + `actions.ts`. تحقق من نموذج المستخدم الحالي (ممكن مستخدم واحد/متغيرات env). أضف جدول/عمود `username` لمستخدمي اللوحة (migration إضافية)، دالة `findAdminByIdentifier(v)`. ملاحظة: دخول **العملاء** على الموقع (الهاتف + كلمة سر/OTP حسب commit 7b05682) سياسة تانية — القاعدة دي للوحة؛ العملاء يفضلوا بالهاتف.
  - Rate limit + قفل بعد محاولات فاشلة (ADMIN-RULES §4) في نفس الـ Action؛ الرسالة موحدة (لا تكشف أيهما غلط)؛ `username` lowercase مفهرس unique.
  - مقارنة كلمة السر بـ hash ثابت الزمن (`scrypt`/`bcrypt`)، ولا تسجيل أي قيمة سرية.
  - (قاعدة OTP العامة لا تنطبق على لوحة الأدمن إلا لو اتضاف OTP للأدمن.)
- **Acceptance test**
  1. الدخول بالإيميل وباسم المستخدم (حروف كبيرة/صغيرة) ينجح بنفس الكلمة؛ كلمة غلط تعطي نفس الرسالة للاتنين.
  2. username مكرر أو غير مطابق للنمط مرفوض (فرونت وباك).
  3. حساب محظور مرفوض؛ حد المحاولات يشتغل.
  4. مستخدم جديد بلا username يتولد له واحد فريد.

---

### no-demo-or-example-wording.md
- **Applies?** apply (README: adapt).
- **Concrete requirements**
  1. **ممنوع** كلمات «demo» و«example» و«illustrative» (وما يقابلها بالعربي «تجريبي/مثال/توضيحي») في أي مكان يقراه زائر/عميل/مستخدم لوحة: صفحات، عناوين، labels، أزرار، تنبيهات، إيميلات، PDFs، alt، titles، meta descriptions، JSON-LD، قيم `site_texts`، ملفات اللغة، النص المزروع.
  2. حالة/رقم/اقتباس/عينة تُقدَّم كما هي: حقيقية ومعتمدة، أو «غير مقاسة بعد» صراحةً.
  3. علم demo/sample في السجل = علم بيانات فقط؛ تسميته الظاهرة **فاضية** لكل سجل حقيقي معتمد.
  4. قبل إنهاء أي تغيير محتوى: `grep -rni -E '\b(demo|example|illustrative)\b'` على الصفحات المرندرة وملفات اللغة؛ أصلح كل ظاهر.
  5. المعرّفات الداخلية (`DemoSeeder`, `demo.sqlite`, `/demo/…`, `is_demo`) تفضل؛ placeholders إيميل `name@example.com` في الكود والاختبارات تفضل. القاعدة للنص اللي يقراه إنسان فقط.
  6. ADMIN-RULES §1: «مفيش كلمات demo/مثال في المنشور».
  7. تحذير: placeholders الفورم نفسها (مثل hint «مثال: /pages/about») نص يقراه مستخدم لوحة.
- **How it maps to iCafe**
  - حقول `hint` في `entities.ts` الحالية فيها «مثال: …» (nav href، redirects، pages slug) = **مخالفة صريحة** تحتاج تبديل بـ «بصيغة: /pages/about» أو «اكتب الرابط هكذا:». نفس الشيء `content-defaults.ts`/seed (`seed-pages.json`) وأي نص منتج/عرض.
  - أضف سكريبت `npm run check:wording` (grep بالإنجليزية والعربية: `demo|example|illustrative|تجريبي|مثال|عينة|توضيحي`) على `src/` + نصوص DB المزروعة (مع allow-list للمعرّفات الداخلية و`@example.com`) + مخرجات البناء؛ يفشل البناء/الـ CI عند الاكتشاف. وكمان بحث «الكلام ده فين؟» يقدر يستخدم نفس الكلمات لفحص DB.
  - تطبق قاعدة تعلّم: بيانات اختبار OTP/demo داخل `/ibusinessc/otp` تظهر لصاحب الشغل فقط ولا تتحول لنص عام.
- **Acceptance test**
  1. `check:wording` يرجع 0 على الكود والـ seed والصفحات المبنية.
  2. grep للصفحات المخدومة (كل المسارات العامة، AR/EN) لا يلاقي الكلمات.
  3. hints لوحة التحكم لا تحتوي «مثال».

---

### page-performance.md
- **Applies?** apply (README: «موجودة كـ skill» — الـ skill `page-performance` متاحة لهذا المشروع؛ اتبعه وقت أي صفحة عامة).
- **Concrete requirements**
  1. **أهداف:** Performance > **90** على الموبايل **والديسكتوب**؛ Accessibility / Best Practices / SEO = **100** لكل صفحة (SEO أقل فقط لصفحات `noindex` المقصودة: login/member/404 ≈ 69 متوقع).
  2. صفحات عامة = SSR HTML + قليل جداً JS؛ لا hydration ولا `useState/useEffect` على الصفحات العامة حيث ممكن؛ لو الهوست ما يشغّلش Node ⇒ prerender static.
  3. Critical CSS inline لكل صفحة (يتولد بعد أي تغيير CSS/markup) والباقي بعد أول رسم؛ خطوط self-hosted `font-display: optional`، preload لخطوط الشاشة الأولى فقط، CLS = 0.
  4. `content-visibility: auto` لكل قسم بعد الأول وللفوتر.
  5. **لا session/cookie/CSRF على المسارات العامة** (رد قابل للكاش ومتطابق للجميع)؛ لا `Set-Cookie` ولا `Vary: X-Inertia` على HTML قابل للمشاركة.
  6. كاش: HTML `public, max-age=60, stale-while-revalidate=86400` + ETag + كاش سيرفر يتبطل بتعديل المحتوى؛ أصول 24h؛ خطوط وحزم hashed `immutable` سنة؛ gzip/brotli؛ أصول غير مهشّرة `?v=<mtime>`.
  7. واجهة متأخرة (شريط كوكيز/popup/شات) تتأخر لبعد `load` (3.5 ثانية في المرجع) وما تبقاش LCP/CLS.
  8. صور: `alt` حقيقي + `title` + `width` + `height`؛ lazy تحت الطيّة؛ صورة LCP **مش lazy** ومعمول لها preload؛ مقاسات متعددة (`srcset`+`sizes`، webp/avif)؛ الرفع عبر helper التخزين.
  9. CSS: utility-first مُنقّى فقط؛ ممنوع ستايلشيت قديم كبير بجانب الـ utilities (أكبر وزن يتفادى).
  10. **A11y 100:** `aria-label` لأزرار/روابط الأيقونات والـ listboxes (والـ label يبدأ بالنص المرئي)؛ أيقونات زخرفية `aria-hidden="true"`؛ لا أبناء غير `dt/dd` في `<dl>`؛ `<li>` داخل `ul/ol` فقط؛ تباين ≥ 4.5:1 للنص الصغير (inputs/selects/أزرار النسخ/ذهبي-على-أبيض)؛ أهداف لمس مبطّنة (`py-[3px] -my-[3px]`)؛ `<h1>` واحد بلا قفز مستويات، `<html lang dir>`، landmarks، `<main id>`، skip link.
  11. **Best Practices/SEO 100:** لا mixed content، لا أخطاء console (سجّل أخطاء العميل لـ endpoint خاص)، نسب صور صحيحة؛ title فريد (25–65) وdescription (70–160)، canonical، hreflang، sitemap/robots، structured data مطابق للمرئي، نص روابط وصفي.
  12. **القياس بصدق:** قس نسخة **الإنتاج** مخدومة زي الإنتاج (build + SSR/prerender + gzip + ترويسات كاش)، **مش** dev server؛ شغّل صفحة واحدة في المرة؛ كرّر 3 مرات وخذ الوسيط (الموبايل ±8)؛ شغّل Lighthouse من مجلد scratch مش جذر المشروع؛ سجّل `benchmarkIndex` واستبعد < ~900؛ افحص `uptime`/`ps`؛ ما تنافسش اختبارات تانية؛ الاختبارات ما تمسحش artefacts البناء الحقيقية (temp dir)؛ ما تستخدمش `pkill -f` (اقتل بالـ PID).
  13. فرضيات لم تتحرك: تصغير HTML وتقسيم CSS لكل صفحة، إزالة animations `motion-safe`. اشتغل فقط على audit اللي بيسمي التكلفة.
  14. workflow صفحة جديدة: generator كامل SEO + بلا حالة + utility CSS؛ صور بأبعاد؛ نص فقط فوق الطيّة لو ممكن؛ `build` → prerender/SSR → serve gzip+cache → Lighthouse موبايل+ديسكتوب → أصلح الـ audit → كرر؛ أعد critical CSS؛ شغّل اختبارات SEO.
  15. **Prefetch/كاش تنقل (§7):** تنفيذ واحد فقط (ما تضيفش كاش تاني أو service worker مكرر)؛ HTTP headers تحدد الـ freshness (سيرفر)، الذاكرة تتبع الترويسات (حد 1 ساعة)؛ فئات كاش لكل صفحة (static: max-age 1h+SWR طويل؛ dynamic: ~60s+SWR ~1h؛ volatile: hybrid)؛ prefetch على hover/focus بعد 100–150ms (touchstart على اللمس) لصفحات عامة آمنة GET فقط (لا auth/member/admin/checkout/forms/downloads/external/_blank)؛ طابور أولويات (click > hovered > …)، حد أقصى 2 speculative، لا prefetch offline/Save-Data/2g؛ مفتاح الكاش = method+URL+locale+نسخ الاعتماديات؛ إبطال موجّه بالـ tokens؛ فشل = تنقل عادي؛ prefetch ما يعدّش زيارة ولا يغير حالة؛ HTML المخزن بلا بيانات خاصة؛ مفتاح تعطيل واحد.
  16. **بوابات التحقق (§9):** تأكد أن البناء «الناجح» فيه critical CSS (`grep -c 'id="…-critical"'` > 0)؛ لا `Set-Cookie` على HTML عام (`curl -D-`)؛ فحص hash كل inline script/style مقابل CSP الفعلي؛ ارندر الصفحات المعدلة؛ SVG للـ `<img>` مستقل بـ xmlns؛ بوابة CPU لـ Lighthouse.
  17. الصفحات الحية: الـ shell فقط يتخزن، والقيم الحية لا تُكتب في HTML المخزن أبداً (placeholder مترجم).
- **How it maps to iCafe**
  - Next 16 App Router: الصفحات العامة Server Components (الافتراضي)، ارفض `"use client"` في الصفحات العامة إلا للجزر الصغيرة (السلة، البحث)؛ `next/font` self-host مع `display: 'optional'`؛ `next/image` بـ width/height/sizes/priority للـ LCP؛ `generateMetadata` من DB. اقرأ `node_modules/next/dist/docs/` (تحذير AGENTS.md: Next 16 مختلف) قبل استخدام `cacheComponents`/`revalidate`/headers APIs.
  - الصفحات التي تقرا cookies/session (حساب العميل، السلة) لا تُمنع عن العامة: عزل المسارات العامة بلا `cookies()` ولا `headers()` (يفرض dynamic)، والجزر الشخصية (cart count) تتحمل client-side بعد أول رسم.
  - ترويسات `Cache-Control` في `next.config` `headers()` أو route handlers؛ `/media` (صور من `data/media`) تحتاج `immutable` لأن أسماءها hash المحتوى (sha1) = جاهزة.
  - `check:budgets` (Lighthouse CI محلي عبر `lhci`/سكريبت) من مجلد scratch، وflag `benchmarkIndex`.
  - الـ skill `page-performance` موجود في الجلسة: **استدعِه** قبل أي تعديل صفحة عامة.
  - Laravel/Inertia-only: Inertia SSR, `site:prerender`, Reverb/Pusher, `X-Inertia`. «CSP hash» ينطبق لو CSP مفعّل.
- **Acceptance test**
  1. Lighthouse (prod build, gzip, ترويسات كاش، صفحة واحدة، وسيط 3 تشغيلات): الرئيسية + صفحة منتج + صفحة محتوى: Perf ≥ 90 موبايل وديسكتوب، A11y/BP/SEO = 100.
  2. `curl -D-` لصفحة عامة: بلا `Set-Cookie`، فيه `ETag` و`Cache-Control: public, max-age=60, stale-while-revalidate=86400`.
  3. كل `<img>` له alt/width/height، صورة LCP غير lazy ومعمول لها preload.
  4. تقرير يعرض benchmarkIndex لكل تشغيل ويستبعد الأقل من ~900.
  5. صفحة جديدة تعدّي «workflow صفحة جديدة» (§6) قبل التسليم.

---

### popups-in-the-url.md
- **Applies?** adapt (تنطبق؛ Hash بدل `?popup=`).
- **Concrete requirements**
  1. فتح popup يكتب `#name` في العنوان، إغلاقه يشيله؛ فتح الرابط/reload/Back-Forward/تعديل الـ hash يفتح الـ popup (مشاركة/bookmark).
  2. **لوحة:** جذرا popup الوحيدان `Dialog` و`Sheet` — كلاهما يأخذ prop `hash` **إلزامي** (فشل TypeScript بدونه) ويستخدمان hook واحد (`use-hash-open`: `replaceState`، يحافظ على `history.state`، يعمل controlled وuncontrolled، popup controlled ما يفتحش من الـ URL ما يتركش hash قديم). **ممنوع** استيراد جذور Radix مباشرة أو كتابة `location.hash` يدوياً.
  3. أسماء ثابتة ووصفية (`table-info`, `changes`, `submit-errors`, `menu`, `sidebar`, `guide-dashboard`)؛ popup متكرر لكل صف يحتوي id (`quick-{table}-{id}`, `delete-{id}`)؛ popup صورة يحتوي اسم الملف.
  4. popup يحتاج بيانات أولاً يُفتح من الـ URL فقط لو الأب يدعم؛ وإلا يُسقَط الـ hash بعد لحظة — **ما يتركش hash قديم**.
  5. **الموقع العام:** popup = `#popup-name` أيضاً (الجديد من الآن)؛ `?popup=` القديم يتهاجر للـ hash عند أول لمس لـ `main.js`. تبويبات/خطوات/فلاتر تفضل `?query`.
  6. popup جديد = `<Dialog hash="…">`؛ يُفرض بالـ prop الإلزامي وباختبار `PopupHashTest` (لا popup root خارج الغلافين).
  7. (ADMIN-RULES §17: التبويبات `?tab=`).
- **How it maps to iCafe**
  - مكوّنات `src/components/ui/dialog.tsx`/`sheet.tsx` (غلاف حول `<dialog>` أو Radix لو موجود) بـ `hash` إلزامي + `useHashOpen` يستمع لـ `hashchange` و`popstate`؛ في Next لا تتعارض مع router: استخدم `window.history.replaceState` (يحافظ على state الخاص بـ Next).
  - اختبار lint/Vitest: لا استيراد `@radix-ui/react-dialog` ولا `location.hash =` خارج الغلاف.
  - الموقع العام (سلة المشتريات، popup اللغة/الدخول، صورة المنتج): `#popup-cart`، `#popup-login`، `#popup-image-<file>`.
  - SSR: الـ hash لا يصل للسيرفر؛ افتح popup بعد hydration من `useEffect` (لا hydration mismatch).
- **Acceptance test**
  1. فتح quick view/نافذة التغييرات/نافذة الحذف يكتب hash؛ reload بنفس الـ hash يفتحها؛ Back يغلقها؛ إغلاقها يشيل الـ hash.
  2. نافذة تحتاج بيانات ولم تُدعم تفتح من URL: الـ hash يتشال ولا يبقى.
  3. grep: لا popup خارج `Dialog`/`Sheet`، و`hash` إلزامي (tsc يفشل بدونه).

---

### public-pages-follow-the-dashboard.md
- **Applies?** adapt (README: «المحذوف من اللوحة يختفي من الموقع بعد النشر + بحث شامل»؛ في iCafe بدون «نشر» لأنه ديناميكي، فيختفي بعد revalidate). الجدول الكبير للـ rewriters (leadership/testimonials/clients/certificates/careers/metrics/case studies/pricing/…) خاص بمنصة المصدر، **المبادئ** هي المطلوبة.
- **Concrete requirements**
  1. **قول المالك:** «حذفتها من اللوحة ليه لسه بشوفها؟» / «مكان واحد أتحكم فيه» / «عايز أتأكد إنها اتحذفت لأن العنصر اتحذف في اللوحة» / «زرار لمسح الكاش» / «خانة بحث على كل مكان في قاعدة البيانات عربي وإنجليزي».
  2. جدول يعرضه الموقع هو **المكان الواحد**، يطبق وقت التقديم: كل rewriter من جدول واحد، مخزّن مؤقتاً، يُنسى عند `saved/deleted/restored/forceDeleted` للموديل. كل الـ rewriters في **سلسلة واحدة** (`ServedPage::rewrite()`) وبحث اللوحة يعدّ النص المخدوم عبر نفس السلسلة.
  3. أنماط السلوك المرجعية: كارت من سجل يعرض حقوله؛ سجل بلا كارت ياخد واحد؛ كل كارت آخر يروح؛ تصنيف فاضي يفقد عنوانه؛ لا سجل منشور = القسم يروح بما فيه FAQ/JSON-LD؛ تُعاد بناء صفوف جدول بنفس الماركاب؛ ملاحظات «عينة» تختفي لو مفيش عينة؛ صفحة تفصيل slug غير منشور تعطي **404** (يتفحص قبل حل الملف)؛ رقم/تاريخ في الصفحة يتبع جدوله؛ redirects جدول يُفحص قبل قواعد المولّد: مسار مطابق، تجاهل trailing slash، status 301/302/307/308 (غير ذلك 301).
  4. **قواعد أي rewriter جديد:** (1) يقرا عبر support class واحدة، يخزن الصفوف (`rememberForever`)، يُنسى عند أحداث الموديل؛ (2) صفحة تغير ماركابها تُرجع كما هي (لا مطابقة = لا تغيير)، فشل DB يخدم الصفحة كما بنيت (ويُسجَّل)؛ (3) escape لكل قيمة؛ (4) dry-run على **كل** صفحات `storage/site` (توازن الوسوم قبل = بعد، وضعا «لا صفوف» و«صفوف») قبل النشر؛ (5) `forget()` يضاف لـ `SiteCache::forgetAll()`؛ (6) صفحة تتبع جدول = مسار `dynamic` (المتصفح 60 ثانية) إلا لو على كل صفحة؛ (7) إثبات حي: أضف صف → ظهر → ارميه في السلة → اختفى.
  5. CDN قد يحتفظ بصفحة حتى ساعة: تحقق من الأصل بـ `?nocache=1` أو امسح CDN؛ «مسح الكاش» يفرّغ كاش التطبيق فقط.
  6. اختبارات تشغيلية: الاختبارات **ترفض** التشغيل إلا على sqlite في الذاكرة (حماية من لمس قاعدة حقيقية بسبب config مخزّن).
  7. **«Clear the site cache»** في أول صفحة (`POST site-cache/clear`، صلاحية `site_cache.clear` أدمن فقط): **يمسح كل شيء** (سيرفر: بيانات الصفحات العامة، كاش التطبيق كله، views مترجمة؛ وبراوزر: كل الكوكيز **ما عدا** تسجيل الدخول (session/remember/token)، IndexedDB (نسخ الجداول)، localStorage، sessionStorage، Cache Storage، service workers)؛ لا يخرج أحد؛ اختيارات عرض الجدول تتصفّر؛ ما يقدرش يفرّغ CDN المستضيف؛ أي كاش جديد يُضاف لهذا الزر مش لزر خاص.
  8. **«Search the whole database»** (`database-search.show`، throttled): كل جدول في السجل يقدر الشخص `list` له، كل عمود نصي/JSON (اللغتين)، **لا** أعمدة سرية (password, token, hash, IBAN…)؛ **سجل في السلة يتلاقى كمان** بعد الحيّ، معلّم «في السلة» مع يوم الحذف ورابط «افتح السلة» (لمن عنده `trash`)؛ كل نتيجة = جدول، سجل، حقل، لغة، الكلمات حول التطابق، رابط تعديل/عرض؛ «ابحث في صفحات الموقع كمان» تعرض الصفحات اللي HTML فيها الكلمات (نص موجود هناك فقط = مبني في التصميم)؛ جدول جديد يتبحث لوحده (في السجل).
  9. **حالة الحالات الخاصة:** إخفاء نتيجة (case study) ليس رقماً: نتيجة تُطبع «قيد القياس» بدل رقم، وما فيش تاريخ «تم التحقق في»، وحقل evidence داخلي لا يُنشر، وأي رجوع لإظهار أرقام قرار مالك جديد (مش مفتاح لوحة). سطر موافقة العميل يظهر فقط لو `publication_approved`.
  10. أي رسم (سيل/قمع) يعرض مقياساً يروح مع صفّه — «لا صف = لا ادعاء».
  11. **القوايم والأقسام من جداولها:** كروت offers/pricing/FAQ/highlights/availability/market lines/status indicators = صفوف منشورة بـ `sort_order`؛ لا صف منشور = القسم يروح؛ جدول **ما فيهش صف أبداً** (ما اتعمله seed) = لا يُدار والصفحة كما هي؛ صفحة ما اتغيرتش = byte-for-byte؛ حقل نصه = نص الكارت يحافظ على الماركاب inline، أي قيمة تانية نص escaped؛ صف جديد ياخد ماركاب/أيقونة أول عنصر؛ صفوف **seed idempotent لا تعيد ملء جدول فضّاه أحد**؛ `show_price` يخفي السعر (قيمة المقتبس) حتى يُفعَّل.
  12. **FAQ لكل صفحة** من جدول `faqs` (`page_slug` + `page_section`)؛ `is_published`, `is_open` («الإجابة تبدأ مفتوحة»)، `sort_order`؛ لغة تعرض الصفوف اللي فيها نص بها؛ مكان له صفوف لكن لا يعرض أي = القسم كله يروح؛ مكان ما حمل صف أبداً = كما هو؛ FAQPage schema يتبع. أول استيراد: الجدول يحمل **بالضبط** ما عرضته الصفحات (غير المعروض = unpublished، ما يُحذف)؛ بدون `--force` يستورد الأماكن غير المُدارة فقط ولا يلغي تغيير لوحة أبداً.
  13. **صفحة تُخدم والجداول غير مقروءة ما تتخزنش أبداً** (`no-store`، بلا ETag) — بسبب استنزاف اتصالات DB والـ CDN خزّن نسخة القيم القديمة ساعة.
  14. عنوان يخمّنه الناس (`/en/status/...`) = صف في جدول Redirects (301)، **لا نسخة ثانية من الصفحة**.
  15. جداول عرض للتسعير: **جدول لكل قسم** (`levels, practices, packs, discounts, lanes, inclusions, onsite_terms, tax_terms, calculator_figures`)؛ لا رقم من دفتر الأسعار علني إلا لو `show_price`؛ جدول عرض مستقل عن صفوف دفتر منشور غير قابلة للتعديل (immutable)؛ الحاسبة تستخدم **أرقام العرض العامة** مش الأسعار الحقيقية (قرار مالك)؛ جداول `TABLES` تنسى الكاش عند الكتابة.
- **How it maps to iCafe**
  - iCafe ديناميكي: كل جدول entity (nav, faq, tiles, services, pages, redirects + منتجات/عروض من ibusiness) بيتقرا وقت الطلب مباشرة، فحذف/إخفاء في اللوحة يظهر بعد `revalidateTag` — **لا حاجة لـ rewriters**. اللي بيتحول لقاعدة: (أ) كل write في `crud.ts` ينده `revalidateTag('site')` و`revalidatePath`؛ (ب) الصفحة العامة تقرا `WHERE deleted_at IS NULL AND (hidden=0)` دايماً؛ (ج) تفاصيل slug محذوف/مخفي → `notFound()` (404)؛ (د) `redirects` يُفحص في middleware/`proxy` قبل الباقي (مسار مطابق، 301/302/307/308)؛ (هـ) FAQ JSON-LD من `faq_items` المنشورة فقط؛ (و) قسم بلا صفوف منشورة = `null` (لا إطار فاضي) — **بشرط** إن الجدول اتملى أصلاً (وإلا الافتراضي).
  - زر «مسح الكاش والإعادة»: `ResetButton` (CLAUDE.md §19) + `revalidateTag` (+ `clear-browser.ts`: مسح IndexedDB/localStorage/sessionStorage/Cache Storage/service workers مع الإبقاء على كوكي الجلسة)؛ لا يخرج أحداً؛ للأدمن الأعلى؛ ما يحاولش يمسح CDN (وثّق).
  - بحث «الكلام ده فين؟»: `api/search/route.ts` الحالي يبحث `Entity.searchable`؛ وسّعه: قايمة الجداول من `entities` (وجداول المحتوى `groupsDef`/settings والنصوص `site_texts`)، **وسلة المحذوفات**، ونتيجة مرتبطة بـ `publicUrl`، واستبعاد أعمدة سرية (password/token/hash/otp/…) من whitelist `searchable` فقط (لا يتولد من الاسم)، و«ابحث في صفحات الموقع» = `fetch` لكل مسار عام داخلي وفك الـ HTML لنص مرئي (بلا script/style/hidden)؛ rate-limit؛ `no-store`.
  - قرارات ليست بالضرورة لـ iCafe (case-study metrics، pricing) — سجّلها ملاحظة: «لو iCafe فيه أرقام/أسعار عامة، `show_price`-like flag + لا أرقام غير مؤكدة».
  - Laravel/generator-only: `ServedPage`, rewriters، `storage/site`، Hostinger CDN، `.htaccess` للـ trust/status، ملفات `public/assets/site.*.js` المرقّعة يدوياً، `PricingPageSeeder` (تتحول لـ seeds في `content.ts`).
- **Acceptance test**
  1. حذف/إخفاء/سلة: منتج/خدمة/سؤال/تبويب/عنصر منيو من اللوحة يختفي من كل الصفحات العامة (ما فيش نسخة تانية) بعد revalidate، وslug المحذوف يعطي 404.
  2. استرجاع من السلة يرجعه؛ قسم يفضّى كامل يختفي بلا إطار فاضي (وJSON-LD يتبع).
  3. إثبات حي: أضف صف → يظهر → السلة → يختفي (لكل جدول جديد).
  4. بحث اللوحة يلاقي نص في سجل حي، وفي سلة (مع تمييز)، وفي صفحة فقط (مبني في التصميم)، ولا يعرض أعمدة سرية.
  5. صفحة تخدَم والـ DB واقعة تحمل `Cache-Control: no-store` ولا تُخزن.
  6. زر المسح لا يخرج المستخدم ويفرّغ IndexedDB/localStorage/Cache Storage.

---

### record-every-idea.md
- **Applies?** apply (README: adapt؛ هنا ما تحتاجش `portable-kit-build` لو مش موجود).
- **Concrete requirements**
  1. أي فكرة تصميم/تشغيل يقولها المالك («زر صغير جنب الفلتر»، «popups في الـ URL»، «عدّادات فوق الجدول»…) تتسجل كقاعدة **في نفس الجلسة**، في أربعة أماكن: (أ) كتلة `**IMPORTANT — …**` في `CLAUDE.md` بقرار المالك والسبب؛ (ب) النص الكامل في `docs/claude-rules/{name}.md` (نسخة محمولة)؛ (ج) سطر في `docs/portable-kit-templates/DESIGN-IDEAS.md` (صفحة كل أفكار التصميم والتشغيل) وفي شريحة الـ guides المناسبة لو غيّرت طريقة العمل؛ (د) إعادة تشغيل `scripts/portable-kit-build.sh` آخر الجلسة.
  2. فكرة موجودة في رسالة محادثة أو كود فقط = ضايعة للمشروع الجاي؛ لا تتخطى ولا تسأل هل تسجّل.
  3. (ADMIN-RULES §6: أي قاعدة جديدة تتكتب هنا **وفي مشروع Remote Pro** (`docs/claude-rules/` + `CLAUDE.md` + `DESIGN-IDEAS.md`).)
- **How it maps to iCafe**
  - iCafe فيه `docs/claude-rules-admin/` (نسخ) وCLAUDE.md؛ أنشئ `docs/DESIGN-IDEAS.md` للمشروع، وكلّ فكرة جديدة = كتلة IMPORTANT في `CLAUDE.md` + ملف قاعدة في `docs/claude-rules-admin/` + سطر في DESIGN-IDEAS + (لو تخص اللوحة) نسخة في Remote/Hugo حسب قرار §6. ملفات `.claude/tasks/` للمهام (قاعدة المالك العامة) تسجل ما اتعمل.
  - لا يوجد `portable-kit-build.sh`: سكريبت صغير يجمّع `docs/claude-rules-admin` + DESIGN-IDEAS في أرشيف، أو يتخطى (اسأل).
- **Acceptance test**
  1. بعد أي طلب تصميم من المالك: كتلة في CLAUDE.md + ملف قاعدة + سطر DESIGN-IDEAS كلها موجودة في نفس الـ PR/الجلسة.
  2. grep بعبارة الفكرة يلاقيها في الأماكن الثلاثة.

---

### row-see-on-site.md
- **Applies?** adapt (زر «على الموقع» لكل صف؛ قاعدة CLAUDE.md §20 العامة تؤكدها وتوسّعها لصفحتي العرض والتعديل).
- **Concrete requirements**
  1. `<SeeRowOnSite row/>` أول عنصر في `<RowActions>` لكل صف (فالـ quick view يكرره في رأسه وتذييله كزرار الصف)؛ يفتح الصفحة العامة في **تبويب جديد**، بلغة اللوحة، كـ `/{ar|en}{path}?locate={كلمات الصف}`؛ الموقع يلاقي أصغر عنصر يحمل الكلمات ويتمرر له ويحيط بإطار أحمر ويظهر مؤقتاً أي شيء مخفي (accordion/tab/popup) — نفس معالج `?locate=` العام لـ «See it on the page».
  2. **وجهته بيانات:** ملف إعداد `table-public-urls` → الجدول → `path` (`/hire/{slug}` أو صفحة قايمة `/offices`) + `locate` (`name`/`title`: يقرا `name_ar`/`name_en` من الصف)؛ يُشارك لكل الصفحات كـ prop؛ جدول بلا إدخال أو صف بلا slug (لو المسار يحتاجه) = **لا زر**. الروابط مسارات **لا** `SITE_URL` الكنسي.
  3. **جدول جديد يعرض الموقع سجلاته = إدخال واحد في الملف + الزر في صفحة قايمته** (الـ generator يضيف الاتنين)؛ جدول الموقع يوقف عرضه يفقد الاثنين. اختبار `RowSiteLinksTest`: الجدول حقيقي، المسار صالح، عمود slug لو `{slug}` مستخدم، صفحة القايمة فيها الزر.
  4. صفحتا العرض/التعديل لنفس السجل يحتفظان بأزرار «See it on the page».
  5. غير مُتحقَّق: أن `main.js` للموقع المُصدَّر يعالج `?locate=` فعلاً (يتولد خارج الريبو) — في iCafe لازم نتحقق.
  6. (CLAUDE.md §20) الزر «على الموقع: <الصفحة>» لكل سجل في الصف وصفحة العرض وصفحة التعديل؛ **جدول جديد ما يتسلّمش من غير سطره**.
  7. `'pencil' => false` لجدول يغذي **جزء** من صفحة (الزر شغال لكن أقلام الأقسام تفتح نصوص الصفحة نفسها) — لا ينطبق (القلم ملغي).
- **How it maps to iCafe**
  - مصدر واحد: `Entity.publicUrl` (موجود لـ pages فقط) يتحول لـ `siteLink: {path:(row)=>string|null; page:string; locate?: string}` في `entities.ts` لكل جدول؛ `SeeRowOnSite` عميل/خادم يقرا هذا. جدول entity بلا صفحة عامة يحمل `siteLink: null` صراحةً مع سبب (اختبار يفشل لو undefined).
  - تمرير للمكان: `#:~:text=` (Text Fragments، بلا JS) بكلمات الصف (قرار §11 الباحثين)، وإلا `?locate=` مع سكريبت صغير على الموقع (تكلفة JS — الأفضل Text Fragments)؛ العنصر المخفي (accordion) يحتاج `<details>` يفتح بالـ fragment (المتصفحات الحديثة تفتح `<details>` تلقائياً عند fragment).
  - لغة الموقع: لو ثنائي `/{lang}` وإلا مسار واحد.
  - اختبار: كل entity لديه `siteLink` أو `null` مبرّر؛ المسار صالح (route موجود)؛ لو فيه `{slug}` فالعمود موجود.
  - Laravel-only: Inertia prop `siteLinks`، `RowActions`.
- **Acceptance test**
  1. كل جدول فيه سجلات تظهر على الموقع: الزر في الصف والعرض والتعديل، يفتح تبويب جديد للصفحة الصحيحة ويمرّر/يظلل المكان.
  2. جدول بلا صفحة عامة لا زر.
  3. اختبار آلي: لا entity بلا `siteLink` معرَّف (قيمة أو null مبرّر).

---

### server-requirements-file.md
- **Applies?** adapt (README: adapt — Vercel/DB/Blob/env؛ في iCafe: Node + SQLite + ملف `data/icafe.db` + media).
- **Concrete requirements**
  1. **ملف واحد دائماً يقراه الـ AI على السيرفر** (`docs/SERVER-SETUP.md`): المتطلبات (runtime + extensions، قاعدة البيانات، web server، البناء، مجلدات قابلة للكتابة، العمليات، cron)، خطوات التثبيت/التحديث **بالترتيب**، **كل متغير بيئة** (الاسم، مطلوب/اختياري، المعنى)، جدول «لو X مش موجود على الهوست → اعمل Y»، ما يحتاجه كل ميزة وإلى ما تتدهور، وما يُبلَّغ به المالك. المالك يقول فقط «اقرأ docs/SERVER-SETUP.md وثبّت المشروع».
  2. **الميزة لا تنتهي إلا والملف يعرفها** في نفس الجلسة (env، process، cron، extension، مجلد، خطوة migration/seed، حساب طرف ثالث) **مع الـ fallback**؛ اختبار `ServerSetupDocTest` يفشل لو env أو أمر مجدول ما اتذكرش.
  3. لا شيء قد لا يتوفر على الهوست بلا fallback؛ كل تبعية اختيارية تُنزّل ميزة واحدة، لا المشروع (مثلاً: بلا queue worker → cron أو sync؛ بلا cron → من سطر الـ worker؛ **بلا websocket → polling تلقائي** (قيم، فترات)؛ بلا Node → ابنِ في مكان آخر وارفع الحزمة؛ بلا mail → log؛ بلا مفتاح طرف ثالث → الميزة off). الميزة الحية/الخلفية الجديدة تُشحن بـ fallback.
  4. `server:check` (قراءة فقط، `--json`): ✔ تمام / ⚠ شغال بـ fallback / ✘ مكسور (مطلوب) لكل بند مع «اعمل إيه»؛ متطلب جديد يمكن فحصه = سطر هناك وسطر في اختبار الملف.
  5. **الـ AI على السيرفر:** يتبع الملف بالترتيب؛ **لا أوامر مدمّرة أبداً** (`migrate:fresh`, `db:wipe`, `reset --hard`…)؛ لا يطبع أسراراً؛ لا يغيّر `APP_KEY`/مفتاح التكاملات في التحديث؛ يطبق fallback المكتوب بدل التوقف أو السؤال؛ يشغّل `server:check` بعد كل مجموعة خطوات؛ يبلّغ بكل ✔/⚠ وماذا فعل.
  6. `docs/RUNBOOK.md` = التشغيل اليومي؛ `docs/SERVER-SETUP.md` = التثبيت؛ يبقيان متسقين؛ `CLAUDE.md` يشير إليه.
  7. (ADMIN-RULES §7) HUGO: `admin/docs/SERVER-REQUIREMENTS.md` (Vercel, DB, Blob, env).
- **How it maps to iCafe**
  - أنشئ `docs/SERVER-SETUP.md`: Node ≥ (حسب `package.json`/Next 16)، `better-sqlite3` (native build: أدوات C++/prebuilt)، `ICAFE_DB_PATH` (افتراضي `./data/icafe.db`، يشير لمجلد بقرص دائم وقابل للكتابة)، مجلد `data/media` (قابل للكتابة ومشمول بالنسخ الاحتياطي)، ترتيب: backup DB → `npm ci` → `npm run build` → migrations (تلقائي عند أول طلب؟ حدد) → seed إضافي → `npm start` (أو process manager)؛ env: `ICAFE_DB_PATH`, `IBUSINESS_*` (مزامنة المنتجات/OTP)، `AI_API_KEY/AI_URL/AI_MODEL`، `FORM_API_URL`, `SITE_ORIGINS`، أسرار الجلسة (لا تتغير في التحديث)، مفاتيح SMS/OTP (قاعدة OTP العامة: مفتاح إيقاف الإرسال كـ queued…).
  - fallbacks مهمة: **بلا قرص دائم** (Vercel/serverless: SQLite لا يصلح — وثّق صراحة: يحتاج VPS/Node server بقرص أو Turso/LiteFS)، بلا cron → مزامنة ibusiness يدوية/عند زيارة اللوحة، بلا مفتاح AI → زر AI مخفي، بلا SMS → الإرسال queued مع تحذير (قاعدة OTP)، بلا إيميل → لا شيء (الإيميلات ملغاة).
  - `npm run server:check` سكريبت node يقرا الـ env والمجلدات والـ DB (`PRAGMA integrity_check`، آخر migration) ويطبع ✔/⚠/✘ و`--json`؛ اختبار آلي يفشل لو `process.env.X` مستخدم في `src/` ولم يُذكر في الملف.
  - قاعدة عدم الحذف: لا `rm data/icafe.db`، لا reset.
- **Acceptance test**
  1. اختبار يستخرج كل `process.env.*` من `src/` ويتأكد إنه مذكور في `docs/SERVER-SETUP.md`.
  2. `npm run server:check` يطبع ✔/⚠/✘ ويرجع كود خروج غير صفر عند ✘.
  3. تشغيل التثبيت على VM نظيفة بالتعليمات حرفياً يعمل (أو fallbacks موثقة).
  4. الملف فيه جدول «لو X مش موجود».

---

### sidebar-groups.md
- **Applies?** apply.
- **Concrete requirements**
  1. القايمة طويلة لتبقى مسطحة (~97 صفحة): كل عنصر ما عدا `Dashboard` فيه `group: '<id>'` ويعيش تحت قسم قابل للطي مُعرَّف في `navGroups` (reference data, job roles, offers & catalog, pricing, site content, people & HR, sales & CRM, delivery, finance, trust & legal, users & access, system — أمثلة المصدر).
  2. القسم **مقفول افتراضياً**، يفتح بضغطة، **الحالة تُحفظ لكل مجموعة** (`usePersistentState` / `localStorage` بمفتاح `sidebar-group:{id}`)، **مفتوح دائماً** لو فيه الصفحة الحالية (العنصر النشط يحتفظ بالتعبئة/الشريط/الوهج + `aria-current`، و`activeNavUrl()` يطابق بأطول بادئة مسار على كل العناصر)، يعرض **عدد عناصره**، ويفضل مفتوحاً بالكامل في وضع السايدبار بأيقونات فقط.
  3. قسم لا يقدر المستخدم يفتح أي عنصر فيه (`permission`) **يختفي**.
  4. الأشياء المترابطة معاً: جدول ابن (`quote_lines`…) في **نفس مجموعة أبيه** بجانبه؛ **لا مجموعة لأقل من 3 عناصر**؛ تُقسَّم المجموعة لو تعدت ~12.
  5. عنصر جديد = `url` + **أيقونة ولون فريدين** + `group`؛ مجموعة جديدة = إدخال واحد في `navGroups` (أيقونة ولون خاصين) + عنوانها في `lang/en.json` و`lang/ar.json`؛ **ممنوع عنصر مسطح بلا مجموعة**.
  6. عناوين المجموعات عبر `t()`.
  7. (ADMIN-RULES §6) السايدبار شمال، والعنصر الحالي واضح؛ (CLAUDE.md §18) **سلة واحدة** فقط في السايدبار (لا زر سلة لكل جدول).
  8. (ADMIN-RULES §6) عرض السايدبار 16rem/18rem موبايل/3rem أيقونات.
- **How it maps to iCafe**
  - `admin-nav.ts` `places()` فيه `group` نصّي حر ("محتوى الموقع"، "المتجر"، "النظام"). حوّله إلى `NAV_GROUPS: {id,title,icon,color}[]` + `Place.group: id`، واحسب العدد؛ مجموعات مقترحة: «محتوى الموقع» (nav, faq, tiles, services, pages, redirects), «نصوص وصور الصفحة الرئيسية» (groupsDef), «المتجر» (products/offers/orders/customers/OTP/sync), «النظام» (users/roles, audit, trash, settings). الحذف: **«سلة المحذوفات» عنصر واحد** و«add» لا تظهر في السايدبار (تظهر في البحث فقط، kind: "add").
  - Entities الجديدة (مثل entity جدول/فروع/عملاء) تضاف إلى مجموعة موجودة تلقائياً من `Entity.group` — حالياً `group: "محتوى الموقع"` literal type؛ وسّعه لـ `NavGroupId`.
  - أيقونة ولون لكل عنصر ومجموعة (فريدة)؛ اختبار فحص تفرّد.
  - الحفظ: `usePersistentState` على `localStorage` (try/catch)، يُمسح بزر Reset.
  - `aria-current="page"` للنشط؛ عناوين عبر قاموس لو اتقررت لغتين.
- **Acceptance test**
  1. اختبار آلي: كل عنصر سايدبار (غير Dashboard) له group موجود في `NAV_GROUPS`، لا مجموعة < 3 عناصر ولا > ~12، الأيقونة/اللون فريدان.
  2. فتح صفحة داخل مجموعة مقفولة: المجموعة تفتح تلقائياً والعنصر النشط ممَيَّز بـ `aria-current`؛ قفل/فتح مجموعة يفضل بعد reload.
  3. مستخدم بلا صلاحية لعناصر مجموعة لا يراها.
  4. عدّاد لكل مجموعة؛ سايدبار الأيقونات يفتح كل شيء.
  5. سلة واحدة فقط في السايدبار.

---

## Cross-cutting items spotted

1. **قرار اللغة (blocker):** `entities.ts`/اللوحة عربية فقط الآن. قواعد `every-row-in-both-languages`, `UI-RULES 5b`, `CRUD §1`, `all-page-text`, `public-pages` كلها تفترض `{ar,en}`. لازم قرار المالك: هل موقع iCafe ثنائي اللغة (ويتغير `Field.bilingual`, الأعمدة، `check:translations`، مبدّل لغة، `hreflang`)؟ كل عدد من القواعد فوق مشروط به.
2. **مصدر واحد يربط أكتر من قاعدة:** `Entity` (`entities.ts`) لازم يحمل: `group` (من `NAV_GROUPS`)، `siteLink`/`publicUrl` (على الموقع)، `children[]` (الحذف الذكي)، `searchable` (الباحث)، `seo?` (تبويب SEO)، `hidden` flag (إخفاء من غير حذف)، `trash` و`sort`؛ واختبار آلي واحد يفشل لو ناقص — يحل `sidebar-groups` و`row-see-on-site` و`delete-shows` و`filters` و`CRUD` معاً.
3. **قاعدة «ممنوع كلمة مثال/demo»** تضرب `hint` الحالية في `entities.ts` («مثال: …») — تعديل فوري.
4. **`listRows` بلا pagination ولا فرز آمن ولا فلاتر:** كل قواعد القوايم (CRUD §2.8، UI، load-essentials، table-cache) تتوقف على بناء `listRows({page,perPage,sort,filters})` أولاً (whitelist أعمدة، parameterized).
5. **نص الصفحات العامة في الكود:** أول خطوة لـ `all-page-text` جرد grep شامل؛ ما يتبقى في `content-defaults.ts` فقط (seed) مش في JSX.
6. **كاش/revalidate:** مصطلح «كاش» ثلاث طبقات (HTTP للعامة، Next `revalidateTag` للسيرفر، IndexedDB للوحة). قاعدة المالك للكاش: «كاش المتصفح فقط» لنسخ الجداول؛ أما الصفحات العامة فتحتاج revalidate بعد كل write — وضّح الفرق في CLAUDE.md حتى ما يتعارضوا. وصفحة تُخدم من fallback لا تُخزَّن (`no-store`).
7. **Next 16 مختلف:** AGENTS.md يطلب قراءة `node_modules/next/dist/docs/` قبل أي كود (caching APIs، `cookies()/headers()` بتجعل المسار dynamic، `middleware` → `proxy`؟) — خصوصاً لـ page-performance وredirects وpopups-in-URL.
8. **قاعدتا المالك العامتان تتقاطعان:** «عدم الحذف/الاستبدال» (نسخة احتياطية متحقق منها من `data/icafe.db` قبل أي migration، لا حذف ملفات `data/media` إلا بالحذف النهائي) و«ملف المهام» (سجل خطوات data-before-code في `.claude/tasks/`).
9. **اللغة والـ A11y في اللوحة:** تباين 4.5:1 في الثيمين، `prefers-reduced-motion`، وmin-w-0 على كل flex/grid — فحصها يتكرر في كل مكوّن جديد؛ اقترح lint واحد (`check:rules`) يجمع: لا `ml-/mr-`، لا `<img>` خام في admin، لا `location.hash =`، لا `setData({`, كل `truncate` معه `min-w-0`، لا `[object`.
10. **OTP/SMS (قاعدة المالك العامة):** أي دخول عميل بالهاتف/OTP (موجود في commit 7b05682) يلزمه لوحة (مفتاح الإرسال، وضع التحقق، تأكيد يدوي، سجل مراجعة) — صفحة `/ibusinessc/otp` الحالية «نسخة قراءة فقط» من ibusiness؛ تحقق إنها تغطي البنود قبل اعتبار `login-by-username` منتهياً (تخص دخول العملاء لا الأدمن).
11. **الباحثان وزر Reset وسلة واحدة وSEO tab** قواعد عامة مستقلة (خارج المجموعة 3) لكنها تتقاطع مع: `dashboard-first-page` (الترتيب)، `public-pages-follow-the-dashboard` (بحث المحتوى/مسح الكاش)، `row-see-on-site` (الزر)، `sidebar-groups` (سلة واحدة) — نفّذها كتفاصيل مجموعتها لا هنا.
12. **SQLite على الاستضافة:** `server-requirements-file` + `page-performance` يتطلبان اختيار هوست بقرص دائم (لا serverless بدون حل)؛ قرار بنية يؤثر على كل شيء (sync كاش، revalidate، النسخ الاحتياطي).
