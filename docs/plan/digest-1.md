# Digest 1 — قواعد لوحة التحكم (المجموعة الأولى: 21 ملف) مترجمة لـ iCafe (Next 16 + SQLite + `src/lib/entities.ts` / `crud.ts`)

مصدر القواعد: `docs/claude-rules-admin/source/`. الملزم: `ADMIN-RULES.md`. تصنيف README مذكور لكل ملف.
افتراضات المعمارية في iCafe: لوحة مخصصة تحت `src/app/(admin)/ibusinessc/(panel)`، كيانات في `src/lib/entities.ts`، CRUD في `src/lib/crud.ts`، قاعدة `data/icafe.db` عبر `better-sqlite3`، migrations في `src/lib/migrations.ts`. مفيش Inertia/Spatie/Action classes/Form Requests: كل ده يتترجم لـ Server Actions + دوال في `src/lib/`.

---

### 01-progress-is-saved-sessions-are-resumable-user.md
- **Applies?** adapt (README: adapt؛ موافق). المصدر: `docs/PROGRESS.md`؛ عندنا القاعدة العامة `.claude/tasks/YYYY-MM-DD-<اسم>.md` (GLOBAL-CLAUDE) وهي تسبق.
- **Concrete requirements**
  1. ملف استئناف يتقرا في **أول** كل جلسة قبل أي حاجة.
  2. تشغيل «Safety checks» وأولها `git stash list` لازم يكون فاضي (stash متبقي = مقارنة ماتت في النص: `git stash pop`).
  3. الاستمرار من أول «Next step» غير معلّم.
  4. التحديث بعد كل خطوة منتهية **وقبل** كل عملية طويلة أو خطرة (build، لقطات شاشة، `git stash`، migrations، generators).
  5. مهمة جديدة من المستخدم تتضاف للجدول فوراً؛ لما تخلص تتعلّم ويتقال إيه اللي اتحقق.
  6. ما تنتهيش جلسة والملف قديم.
- **How it maps to iCafe**: استخدم `.claude/tasks/2026-12-02-admin-rules.md` (واحد لكل مهمة) بدل `docs/PROGRESS.md`؛ أضف فيه قسم «Safety checks» (`git stash list` فاضي + `git status`). مفيش كود. قبل كل migration على `data/icafe.db` تحديث الملف + نسخة احتياطية متحقق منها (قاعدة عدم الحذف).
- **Acceptance test**: (1) بعد أي خطوة ملف المهمة فيه `[x]` جديدة. (2) `git stash list` فاضي في نهاية الجلسة. (3) جلسة جديدة تبدأ بقراءة الملفات وتقول الناقص.

### 02-every-rule-is-portable-user-rule-2026.md
- **Applies?** adapt (README: adapt). المصدر يشغّل سكريبت `scripts/claude-rules-split.py|php` يولد ملف لكل قاعدة.
- **Concrete requirements**
  1. كل قاعدة في `CLAUDE.md` لها **ملف واحد** مستقل في `docs/claude-rules/` + `README.md` فهرس.
  2. عند إضافة/تعديل قاعدة يتشغّل سكريبت التقسيم (`python3 scripts/claude-rules-split.py`، بديل `php scripts/claude-rules-split.php` لو مفيش python3) ويتعمل ذكر في ملف التقدم.
  3. `emails.md` و`notifications.md` حزم تتعدل يدوياً.
- **How it maps to iCafe**: عندنا فعلاً `docs/claude-rules-admin/` (نسخ جاهزة، مفيش سكريبت). مطلوب: أي قاعدة جديدة للمالك تتكتب في ملف مستقل هنا + سطر في `ADMIN-RULES.md`. سكريبت التقسيم اختياري (ممكن `scripts/rules-split.mjs`)؛ مش لازم لو القواعد بتتكتب كملفات من الأول.
- **Acceptance test**: (1) كل قاعدة في `ADMIN-RULES.md` ليها ملف في `docs/claude-rules-admin/`. (2) README الفهرس بيذكر القاعدة الجديدة. (3) سطر في ملف المهمة بيقول إن القاعدة اتضافت.

### 03-report-progress-every-3-minutes-and-say.md
- **Applies?** adapt (README: adapt؛ قاعدة سلوك للوكيل مش ميزة).
- **Concrete requirements**
  1. أي شغل أطول من «كام دقيقة»: سطر حالة قصير (اتعمل إيه / شغال إيه / الجاي إيه) **كل 3 دقايق على الأقل**، بين استدعاءات الأدوات وأثناء انتظار build/test طويل.
  2. دايماً قول بوضوح لما المهمة كلها تخلص: إيه اللي اتحقق وإيه اللي ماتحققش.
  3. ممنوع الصمت على مهمة طويلة.
- **How it maps to iCafe**: سلوك للمنفّذين (agents/جلسات) مش كود. يتحط في تعليمات المنفّذين وملف المهمة؛ التحديث بعد كل خطوة (قاعدة 01) يخدم نفس الغرض.
- **Acceptance test**: (1) كل فترة >3 دقايق فيها رسالة حالة. (2) رسالة النهاية فيها «اتحقق / ماتحققش».

### 05-every-public-form-user-rules-red-star.md
- **Applies?** apply للّوحة (نجمة حمرا وأخطاء)؛ الجزء الخاص بنماذج الزوار العامة (disabled-until-ready + تأثير ذهبي + `data-singlestep` + `contact-float`) يخص الموقع العام: **adapt** (نفس المنطق على نماذج الموقع: التسجيل بالتليفون/checkout في iCafe).
- **Concrete requirements**
  1. كل حقل إجباري في فورم عام له `*` أحمر في الـ label بعد النص (`aria-hidden="true"`, لون `var(--danger)`، `ms-1`).
  2. زوج «إيميل أو تليفون» (`data-either="group"`) من غير نجمة على أي منهما ومعاه hint.
  3. زر الإرسال/التالي يبدأ **disabled** ويتفعّل لما كل الإجباري مملي وصالح (لكل خطوة في النماذج متعددة الخطوات).
  4. لحظة التفعيل: تأثير «ready» = pulse + shake + gradient ذهبي متحرك + حلقة متوهجة، من class واحد (`animate-ready`) — ممنوع تأثير بديل مكتوب بالإيد.
  5. فورم بيحفظ بيانات = POST JSON على endpoint عام محدود المعدل (throttle) خاص بيه، ومعاه `data-notify` يظهر popup «رسالتك وصلت».
  6. تابات ثابتة (واتساب/اتصال/تواصل): عربي شمال، إنجليزي يمين، الأرقام من إعدادات الموقع.
  7. بعد تعديل ملف JS العام: minify.
  8. (من ADMIN-RULES §5) نجمة حمرا + خطأ تحت الحقل مترجم ar/en + تحقق نفس القواعد في الفرونت والسيرفر.
- **How it maps to iCafe**: مكوّن `FormField` مشترك (انظر 33) يرسم النجمة من `required`. للموقع العام: hook `useFormReady(requiredRefs)` + class `animate-ready` في CSS العام (keyframes واحد). ربط `required` من تعريف الحقول في `entities.ts` (مصدر واحد لنجمة + تحقق السيرفر). Server Action لكل فورم مع rate-limit (جدول/ذاكرة بحسب IP) بدل throttle Laravel. أرقام التابات تيجي من إعدادات الموقع (انظر 39).
- **Acceptance test**: (1) فورم فاضي: الزر disabled والنجوم ظاهرة على كل الإجباري فقط. (2) املأ الإجباري: الزر يتفعّل بتأثير ready مرة. (3) إرسال بقيم غلط من السيرفر: الأخطاء تحت الحقول بلغة الواجهة. (4) 11 طلب سريع: رفض بـ 429.

### 07-admin-edit-pencils-on-the-public-site.md
- **Applies?** **not-applicable** (README: «ملغي بقرار المالك 2026-12-01»). أوافق: كاش/static يمنع عمل الجلسة على الموقع.
- **Concrete requirements** (للتوثيق فقط، مش هتتنفذ): قلم ذهبي على كل جزء من الموقع لو الكوكي `…_staff` موجود؛ `GET /edit-links?slug=` هو المكان الوحيد اللي يربط أجزاء الموقع بروابط اللوحة (`header/footer → site-settings`, `main > section → نص الصفحة`, كارت → سجله, فورم → قايمته)؛ يرجع `{}` لغير الموظفين ويستبعد اللي المستخدم ماعندوش صلاحيته؛ fallback من غير markers عبر `config/table-public-urls`؛ الموظف ما بيشوفش popup الترحيب.
- **How it maps to iCafe**: لا شيء. **بديل مقبول** (من قاعدة «على الموقع» العامة): زر «على الموقع» في اللوحة بدل قلم داخل الموقع، + جدول واحد يربط كل entity بصفحاته (`entities.ts`: حقل `publicUrl`). لو المالك غيّر القرار لاحقاً: كوكي موظف على نفس الـ host + endpoint `/api/edit-links` يجيب الروابط من نفس الجدول.
- **Acceptance test**: (1) الموقع العام لا يطلب أي endpoint للّوحة ولا يحمّل سكريبت موظفين. (2) كل كيان له رابط «على الموقع» من اللوحة (يخدم نفس الغرض).

### 12-every-popup-dialog-in-the-project-guest.md
- **Applies?** adapt (README: adapt «من غير الإطار الذهبي المتحرك»). موافق: الإطار الذهبي مرفوض لأنه ضد ألوان iCafe/Remote والأداء.
- **Concrete requirements**
  1. كل popup/dialog (موقع + لوحة) نفس الشكل، **خلفية مرتبطة بمكانه** مش صندوق أبيض/أسود عادي.
  2. الموقع العام: خلفية navy gradient + توهج ذهبي + نص أبيض؛ **ممنوع خلفية بيضاء/فاتحة على popup الموقع بلا استثناء**. اللوحة: توكنز كارت/خلفية اللوحة + توهج primary.
  3. (المصدر) إطار ذهبي 2px بتدرج `110deg` يتحرك للأبد (`animate-fx-shine`, `bg-size 300% 100%`, `motion-safe:`) — **ملغي عندنا** حسب README؛ لو اتحتاج حدود: إطار ثابت.
  4. wrapper واحد مشترك للـ dialog في اللوحة، مش لكل صفحة.
  5. أي `<select>` فيه **أقل من 4 خيارات** = صف أزرار (radio `sr-only peer` + label pill)، **الأول مختار افتراضياً**. 4 أو أكتر = `<select>`. (select الدول للتليفون دايماً searchable select.)
  6. القيمة تترسل كحقل عادي؛ كيبورد وقارئ شاشة شغالين (radio group + `aria-label`، focus ring ظاهر).
  7. `ChoiceField`/`SelectField` مشترك يبدّل حسب عدد الخيارات — يتبني مرة.
  8. (ADMIN-RULES §6) حالة popups/التبويبات في الـ URL.
- **How it maps to iCafe**: `src/components/admin/ui/dialog.tsx` (ملف واحد) + `fields/select-field.tsx` (يعتمد على `options.length < 4`). popups الموقع تاخد class واحد. الحالة في URL عبر `searchParams` (`?dialog=...`). تدقيق: grep لأي `<dialog>/<select>` خام.
- **Acceptance test**: (1) افتح 3 popups مختلفة في اللوحة: نفس الإطار/الخلفية. (2) فورم فيه خيارين: يظهروا أزرار والأول مختار؛ 4 خيارات: select. (3) Tab/أسهم تتحرك بين الأزرار وfocus ring ظاهر. (4) popup الموقع ما فيهوش أي خلفية فاتحة.

### 17-a-relation-is-editable-from-both-forms.md
- **Applies?** apply.
- **Concrete requirements**
  1. أي علاقتين (many-to-many عبر pivot، أو one-to-many يتعاد تعيينه) فورمي الإنشاء **والتعديل** للطرفين فيهم التحكم: الأب يختار أبناءه والابن يختار آباءه.
  2. الوصفة: (أ) خيارات (id + عنوان) على الطرفين؛ (ب) تحقق: مصفوفة `{singular}_ids`، كل عنصر integer وموجود وغير محذوف (`deleted_at is null`)؛ (ج) الحفظ `sync` داخل transaction واحد؛ (د) تحديث أي كتالوج عام لو العلاقة تغذيه؛ (هـ) Edit يحمّل العلاقة والمخرجات تعيد `{singular}_ids`؛ (و) `CheckboxGroupField` في كارت خاص، قيمة أولية `[]` أو الـ ids مرتبة؛ (ز) النصوص الجديدة للغتين وأسماء الحقول في attributes.
  3. id غير معروف → مرفوض.
  4. علاقة جديدة = لا تكتمل إلا لما فورم الطرف الآخر فيه التحكم (اختبار بنية يفرضها).
- **How it maps to iCafe**: جدول pivot (`product_tags`, ... إلخ) + في `entities.ts` حقل `type: 'relation'` بخصائص `target`, `pivot`, `inverse`. `crud.ts` يعمل delete+insert داخل `db.transaction`. اختبار بنية (vitest/script) يمر على كل entity فيه relation ويتأكد إن الطرف التاني معرّف relation مقابل. ينطبق خصوصاً على المنتجات↔التصنيفات/الوسوم لو موجودة.
- **Acceptance test**: (1) من فورم المنتج حدد تصنيفين؛ افتح فورم التصنيف: المنتج مظلل. (2) من فورم التصنيف أزل المنتج؛ فورم المنتج يعكس. (3) POST بـ id غير موجود/محذوف: خطأ تحقق. (4) اختبار البنية يفشل لو entity علاقته من طرف واحد.

### 18-every-crud-keeps-its-history-and-shows.md
- **Applies?** apply (+ ADMIN-RULES §10: السجل مهم جداً، مكان واحد، لا يتعدل ولا يتمسح).
- **Concrete requirements**
  1. كل كتابة ناجحة تسجل حدث: `created`, `updated` (مع التغييرات), `trashed`, `restored`, `force_deleted`؛ جدول `audit_logs` فيه `user_id` و`request_id`؛ أي فعل مجال (إغلاق/اعتماد/تأكيد) يسجّل حدثه بنفس الطريقة بالحقول المتغيرة.
  2. ممنوع تخطي التسجيل وممنوع كتابة `audit_logs` يدوياً (دالة واحدة).
  3. القراءة من دالة واحدة `AuditHistory.for(record)`: الأحدث أولاً، آخر **100**؛ القيم القديمة تُعاد من الصفوف السابقة (الصفوف بتخزن القيم الجديدة بس)؛ الأعمدة المترجمة تظهر «ar: … · en: …».
  4. تخفى: `id`, الطوابع الزمنية, `password`, `*_hash`. أسماء الحقول من ملف attributes.
  5. تاب «History» = **آخر** تاب في صفحة العرض، مكوّن واحد، والتاب في الـ URL. المكوّن يتحمل غياب prop أثناء فتح صفحة مخزنة.
  6. موديل جديد يطلع بها كلها من الـ generator؛ موديل بفعل مجال لازم يسجّل فعله.
  7. كلمات سر/أسرار ما تدخلش السجل.
- **How it maps to iCafe**: جدول `audit_logs(id, entity, record_id, action, user_id, request_id, changes JSON, created_at)` + migration إضافي في `migrations.ts`؛ الاستدعاء من داخل `crud.ts` (نقطة واحدة تغلّف create/update/trash/restore/forceDelete) بدل hooks. `src/lib/audit.ts` فيه `record()` و`historyFor(entity,id)`. مكوّن `HistoryTab` في صفحة show. لو أي صلاحية تعدل/تمسح `audit_logs`: ممنوع (لا route ولا entity edit).
- **Acceptance test**: (1) عدّل حقلين: History يعرض «من → إلى» لكل حقل مع المستخدم والوقت. (2) احذف/استرجع/احذف نهائي: ثلاثة أحداث. (3) حقل password لا يظهر. (4) 101 تعديل: يظهر 100 فقط. (5) لا يوجد endpoint يعدل `audit_logs`.

### 19-every-show-edit-page-of-content-has.md
- **Applies?** adapt (README: «زر شاهده في الصفحة بعد النشر أو معاينة»). الجزء «القلم داخل الموقع» ملغي (07). بدل نشر: عندنا Next dynamic/SQLite فالتعديل يظهر فوراً أو بعد revalidate.
- **Concrete requirements**
  1. كل صفحة show/edit لمحتوى ظاهر على الموقع (نص صفحة، عنصر قايمة، إعداد زي الفوتر/اللوجو، موديل له صفحة عامة) فيها أزرار تفتح الصفحة العامة في **تاب جديد** — زر **لكل لغة** (`SeeOnPage page ar en`).
  2. الرابط = `{public-url}?locate={أول كلمات النص}`، **مسار نسبي** (`/en/...?locate=`) مش `SITE_URL` المطلق، عشان يفتح على نفس الـ host.
  3. معالج JS عام على الموقع: يلاقي أصغر عنصر فيه النص، يعمل scroll، يظلله بحد **أحمر 4px** (`var(--danger)`) + تلوين أحمر خفيف.
  4. لو المحتوى مخفي (accordion/FAQ مقفول، `<details>`، تاب غير نشط، dropdown، popup، `hidden`, `display:none`, ارتفاع/opacity صفر, `visibility:hidden`) يُظهره **مؤقتاً**: شريط يقول كده + «إغلاق وإخفاء» (أو reload) يرجّع الوضع؛ **لا يُحفظ شيء**.
  5. اختياري: «الكلام ده فين؟» (شرح المكان).
  6. محتوى جديد = صفحة show فيها الأزرار، ولا شيء على الموقع (المعالج عام).
  7. اختبار بنية: صفحات المحتوى فيها الأزرار.
  8. (قلم النصوص عند تسجيل الدخول: ملغي.)
- **How it maps to iCafe**: مكوّن `SeeOnPage` + `lib/locate.ts`، وحقل `publicUrl(record, locale)` في `entities.ts` (مصدر الربط الوحيد؛ يخدم أيضاً قاعدة «على الموقع»). سكريبت `locate` صغير (client component يشتغل فقط لو `?locate=` موجود) في layout الموقع العام. عنوان اللغتين: `/ar/...` و`/en/...` حسب routing الموقع.
- **Acceptance test**: (1) صفحة تعديل خدمة: زرّان (ع/En) يفتحوا تاب جديد على الصفحة بنفس host اللوحة. (2) النص ظاهر بإطار أحمر 4px ومتمرّر له. (3) نص جوه FAQ مقفول: يتفتح مؤقتاً + الشريط؛ reload يرجّعه مقفول. (4) أي entity جديد من غير publicUrl يفشل اختبار البنية.

### 20-every-file-upload-shows-what-was-chosen.md
- **Applies?** apply (+ ADMIN-RULES §5/§10: الأنواع والحجم محددة، `alt` إجباري عربي+إنجليزي، تحويل WebP أقصى 1920px و3 مقاسات، SVG مرفوض).
- **Concrete requirements**
  1. رفع صورة: **thumbnail قبل الإرسال** (ضغطة = تكبير) + طريقة إزالة الاختيار؛ في التعديل تظهر الصورة المخزنة حالياً.
  2. رفع PDF: رابط «افتح في تاب جديد» (`target="_blank" rel="noopener"`) لـ `blob:` URL محلي يتلغى (`revokeObjectURL`) عند اختيار ملف آخر؛ وفي التعديل رابط للملف المخزن. أي مستند آخر على الأقل يعرض اسمه.
  3. في اللوحة `<ImageField>` / `<FileField>` فقط، ممنوع `<input type="file">` خام. في الموقع معالج واحد لكل `input[type=file]` للفورمات (نصوص عربي/إنجليزي).
  4. المستندات الخاصة: المعاينة نسخة الزائر المحلية فقط؛ المخزن يُفتح عبر route مُمرَّر (stream) مش URL عام.
- **How it maps to iCafe**: `fields/image-field.tsx` / `file-field.tsx` (client) مع `URL.createObjectURL`. تخزين في `public/uploads` أو مجلد خاص + route handler للخاص. معالجة الصور على السيرفر بـ `sharp` (لو موجودة) لتحويل WebP/1920px/3 مقاسات؛ رفض SVG والـ MIME غير المسموح والحجم الزائد في `crud.ts`/route الرفع. alt ar/en كعمودين.
- **Acceptance test**: (1) اختر صورة: thumbnail قبل الحفظ + تكبير + إزالة. (2) في التعديل تظهر الحالية. (3) اختر PDF ثم آخر: الرابط يفتح الأخير (blob القديم اتلغى). (4) ارفع SVG أو ملف كبير: رفض برسالة. (5) grep: لا `<input type="file"` خارج `fields/`.

### 21-every-repeated-block-of-the-public-site.md
- **Applies?** apply (+ قاعدة «كل حاجة قابلة للإضافة والحذف» GLOBAL: الأفضل **جدول collection** جديد مش JSON).
- **Concrete requirements**
  1. أي شيء معروض كعناصر (أسئلة شائعة، خطوات، بطاقات يوم بيوم، صفوف جدول، أزواج تعريف، شبكة كروت) قابل **للإضافة والحذف وإعادة الترتيب** من اللوحة.
  2. ممنوع N بلوك منسوخ يدوياً في JSX؛ الصفحة تعمل `list('l1').map(...)`.
  3. الصفحة الجديدة تكتب كل تكراراتها قوائم من البداية؛ الصفحة القديمة تتحوّل بسكريبت.
  4. FAQPage schema يتبع عناصر الـ FAQ نفسها.
  5. الاستثناءات اللي تفضل في الكود موثقة.
  6. (GLOBAL/ADMIN) ترتيب بالسحب، إخفاء بمفتاح «مخفي» من غير حذف، slug فريد، سلة، حذف آمن بتنبيه الاستخدامات؛ والمنيو بنفس القدرة.
- **How it maps to iCafe**: جرد أولاً: كل تكرار في `src/app/(site)` و`content-defaults.ts` → جدول SQLite (`faqs`, `steps`, `team`, `clients`, `features`…) مسجّل في `entities.ts` بـ `sort`, `hidden`, `deleted_at`. أعمدة ثنائية اللغة. الصفحة تقرأ من `catalog.ts`/`content.ts`. JSON-list داخل «نصوص الموقع» فقط للقوائم الصغيرة جداً غير المستقلة. FAQ JSON-LD يتولد من نفس الصفوف.
- **Acceptance test**: (1) أضف سؤالاً/خطوة من اللوحة: يظهر في الموقع وفي JSON-LD. (2) رتّب بالسحب: الترتيب ينعكس. (3) أخفِ عنصراً بدون حذف: يختفي ويرجع بالإظهار. (4) grep: لا بلوكات مكررة JSX لعناصر ثابتة العدد.

### 22-the-dashboard-sidebar-always-shows-which-button.md
- **Applies?** apply.
- **Concrete requirements**
  1. في **كل** صفحة أدمن (list/show/create/edit/trash، مع أو من غير `?tab=`) العنصر المطابق في السايدبار ACTIVE بوضوح: تعبئة بلون البراند + شريط على الحافة البادئة + توهج يتنفس (`motion-safe`) + `aria-current="page"`.
  2. المطابقة بـ**بادئة المسار**، الأطول يكسب، الـ query تتجاهل، بدالة واحدة `activeNavUrl()`؛ ممنوع `item.url === page.url`. (`/admin/site-page-contents/3564/edit?tab=seo` → «Site Page Contents»).
  3. كل عنصر سايدبار له **أيقونته الخاصة ولونه الخاص** (أيقونة lucide ما حدش تاني بيستخدمها + `text-{hue}-300/400` مقروء على الكحلي)؛ ع الـ active الأيقونة تغمق مع النص؛ ممنوع نفس `Folder` لعنصرين.
  4. عنصر جديد: `url` (`/admin/{kebab}`) + أيقونة فريدة + لون؛ صفحة تابعة لعنصر تعيش تحت رابطه.
  5. نفس القاعدة لأي تنقل آخر (قايمة الهيدر، تابات القسم، هيدر الموقع العام: رابط الصفحة الحالية مميز).
- **How it maps to iCafe**: `src/lib/admin-nav.ts` يعرّف العناصر (`url`, `icon`, `color`, `group`) + `activeNavUrl(pathname, items)` في نفس الملف؛ المسار الحالي `/ibusinessc/...` بدل `/admin`. اختبار بنية: كل أيقونة/لون فريد. هيدر الموقع: `aria-current` على الرابط الحالي.
- **Acceptance test**: (1) افتح `/ibusinessc/<entity>/12/edit?tab=seo`: عنصر الكيان active بشريط وتوهج و`aria-current`. (2) سكريبت: لا أيقونتين متطابقتين. (3) مع `prefers-reduced-motion` التوهج ثابت. (4) هيدر الموقع يميز الصفحة الحالية.

### 23-switching-the-dashboard-language-never-empties-a.md
- **Applies?** apply للجزء «كاش الجداول بلغة» (ADMIN-RULES §15: اتنفذ في HUGO)؛ جزء «كاش صفحات Inertia بهيدر `X-Admin-Locale`» **adapt/not-applicable** (Next عنده Router Cache مختلف).
- **Concrete requirements**
  1. تبديل ar↔en **لا** يمسح أي كاش ولا يظهر «تم حذف N صفحة مخزنة» ولا يعيد تحميل الصفحات التالية.
  2. كاش الصفحات واعي باللغة: نسختا ar وen جنب بعض (مفتاحها URL + هيدر لغة)؛ الرجوع فوري.
  3. نسخة الجدول في IndexedDB **لكل لغة**: `scopeOf(userId, model, locale)`؛ تواريخها مكتوبة بلغتها؛ الحذف/الاسترجاع يوصل نسخ كل اللغات (`scopesOf`)؛ حفظ سجل يحدّث نسخة اللغة الحالية ويمسح الباقي.
  4. اللغة المعتمدة من `lib/locale.ts` (`getLocale()`) محدثة مع كل تنقل؛ ما تقراش من الـ DOM في مكان تاني.
  5. `LocaleSwitcher` لا يستدعي `flushPages()`؛ المسح فقط عند كتابة (بالـ tag) أو خروج أو تغيير auth/settings.
  6. أي كاش جديد يعتمد على اللغة يضم `getLocale()` في مفتاحه.
  7. اختبار بنية: تبديل اللغة ما يمسحش كاش.
- **How it maps to iCafe**: `src/lib/table-store.ts` (IndexedDB) مفتاحه `${userId}:${entity}:${locale}`؛ اللغة من cookie/segment + `getLocale()` client. مفيش Inertia: لغة الصفحة بالـ cookie/المسار، وبما أن RSC بتتعاد على السيرفر لا تعتمد على كاش الصفحات. ملاحظة: ADMIN-RULES §15 بيقول «كاش الصفحات بيتفرغ مع تغيير اللغة (طريقة Payload) — فرق عن المصدر»: **تعارض** — لـ iCafe نفضّل منع المسح (نسخة بلغة) لو أمكن، وإلا نسجّل الاستثناء.
- **Acceptance test**: (1) حمّل جدولاً بالعربي، بدّل لـ En: لا إشعار حذف كاش ولا طلب شبكة كامل. (2) ارجع لـ Ar: فوري من نسخة ar. (3) احذف سجل: النسختان تتحدثان. (4) فحص IndexedDB: مفتاحان للغتين.

### 24-a-date-or-a-time-is-never.md
- **Applies?** adapt (README: adapt). المبدأ مطلوب كامل؛ الدوال (`datetime_fields()` PHP) تتحول لـ TS.
- **Concrete requirements**
  1. كل تاريخ ووقت (لوحة + موقع) قطعة واحدة غير قابلة للكسر (`whitespace-nowrap`): «10 Oct 2026» و«05:30 PM» ما يتكسروش من جوه؛ لو المساحة ضيقة الوقت ينزل **تحت** التاريخ وإلا **بجانبه**.
  2. في اللوحة فقط عبر `<DateTime value only="date|human" />` في الخلايا والعرض السريع وصفحات الshow والكروت؛ ممنوع طباعة `created_at` خام (اختبار بنية).
  3. الموقع العام: لفّ التاريخ/الوقت بعنصر `whitespace-nowrap`.
  4. القيمة المعروضة دائماً من الدالة المساعدة: timestamp → `{iso,date,time,datetime,human}`؛ عمود **تاريخ فقط** → نفس الشكل من غير إزاحة منطقة زمنية، ويُرسل بجانبه `Y-m-d` الخام (`{column}_date`) للفورم/الترتيب.
  5. `2026-11-01` خام في الواجهة = bug؛ كل عمود `date` جديد له `{column}_date` و`<DateTime>` (ADMIN-RULES: وقت 12 ساعة).
- **How it maps to iCafe**: `src/lib/dates.ts` (`dateFields(ts)`, `dateOnlyFields(str)`) + `components/admin/date-time.tsx`. SQLite يخزن ISO نص/epoch؛ الدالة في `crud.ts` تضيف الحقول المحسوبة لكل صف. اختبار بنية: grep لـ `.created_at` في JSX.
- **Acceptance test**: (1) ضيّق الشاشة على 320px: التاريخ والوقت ما بيتقطعوش. (2) عمود تاريخ فقط ما ينزاحش يوم بتغيير timezone. (3) grep: لا `row.created_at` خام. (4) الوقت 12 ساعة AM/PM.

### 26-every-phone-number-in-every-project-and.md
- **Applies?** apply (README: apply). iCafe عنده تسجيل بالتليفون (+ OTP) فالقاعدة أساسية.
- **Concrete requirements**
  1. التخزين دائماً **E.164** (`+9665XXXXXXXX`) — لا رقم محلي ولا نص حر.
  2. بيانات الدول = ملف **ثابت** واحد `phone-codes.json` فيه **245** دولة/إقليم: dial code، علم، اسم ar+en، أطوال مسموحة، regex الرقم الوطني، صيغ العرض (مبنية من libphonenumber عبر `scripts/phone-codes-build.mjs`). **مش جدول/موديل/seeder**.
  3. السيرفر يقراه عبر `PhoneCodes` مرة لكل process؛ المتصفح يجيبه مرة من `/phone-codes.json` بـ `Cache-Control: immutable` سنة؛ ممنوع نسخ القائمة في صفحة/مكوّن.
  4. كل input تليفون = `<select>` دولة (علم + اسم + dial code، **قابل للبحث**، اللغة الحالية أولاً) + input الرقم الوطني → يرسلا قيمة E.164 واحدة.
  5. افتراضي الدولة من IP الزائر: `GET /phone-country` (هيدر CDN `CF-IPCountry` → lookup واحد مخزن لكل IP لأسبوع → `SA` لـ IP خاص أو فشل)؛ اختيار الزائر يكسب دائماً؛ الصفر البادئ (trunk) يُحذف.
  6. التحقق **أمام وخلف بنفس البيانات**: السيرفر قاعدة `ValidPhone` على **كل** حقل تليفون (`nullable`, رسالة ar+en)؛ الأمام من نفس الـ JSON (طول+regex الدولة)؛ اللوحة عبر `PhoneField` مشترك (ممنوع `<Input>` خام للتليفون).
  7. العرض منسق حسب الدولة مع علمها في الجداول وصفحات الshow والعرض السريع.
  8. عمود التليفون `string(20)` nullable.
  9. الأرقام الموجودة تتهاجر لـ E.164.
- **How it maps to iCafe**: `src/data/phone-codes.json` + `scripts/phone-codes-build.mjs` (ممكن بـ `libphonenumber-js` metadata) + `src/lib/phone.ts` (`toE164`, `isValid`, `format`, `isoFor`). route `src/app/api/phone-country`. `fields/phone-field.tsx`. تحقق في `crud.ts` لأي field `type:'phone'` في `entities.ts`. عمود TEXT. migration إضافي لتحويل الأرقام الحالية (مع نسخة احتياطية وبدون كتابة فوق أرقام غير قابلة للتحويل: تُترك وتُسجَّل). **تحقق من تعارض**: دخول العميل بالتليفون الحالي (commit 7b05682) لازم يستخدم نفس الـ E.164.
- **Acceptance test**: (1) اكتب `0551234567` مع السعودية: يُحفظ `+966551234567`. (2) رقم قصير/غلط: رفض أمام وخلف. (3) IP خاص: الافتراضي SA؛ تغيير الزائر يثبت. (4) ملف الأكواد يُطلب مرة واحدة (immutable). (5) كل صفحة تعرض الرقم بصيغة الدولة وعلمها.

### 32-guest-page-text-is-edited-in-the.md
- **Applies?** adapt (README: «محتوى الصفحات من اللوحة؛ عندنا وقت البناء مش وقت الزيارة»). في iCafe الموقع Next عنده SQLite فالتحرير يظهر عبر قراءة DB/ISR، ومش compiled files.
- **Concrete requirements**
  1. جداول `site_pages` / `site_page_contents` (قيم JSON `{ar,en}`) هي **مصدر الحقيقة**؛ الحفظ ينشر ملفاً مجمّعاً ويفرغ كاش HTML للصفحة؛ زيارة الصفحة لا تستعلم القاعدة.
  2. JSX للصفحة المحوّلة **من غير نص** (`{t('h1-1')}`): الكلمات تتغير من اللوحة مش من JSX.
  3. تحويل صفحة جديدة: سكريبت extract مرة واحدة على صفحة أصلية، import بـ seeder، ثم build.
  4. عند النشر: أمر `site:publish-content`.
  5. (ADMIN-RULES §1/§2/§12) ولا نص ظاهر ثابت (النصوص/alt/title/المنيو/الفوتر)، migration idempotent لا يكتب فوق تعديل، **البناء يفشل** لو المحتوى ناقص (ممنوع صفحة فاضية)، لا كلمات demo/مثال.
- **How it maps to iCafe**: `src/lib/content.ts` + `content-defaults.ts` موجودين: النصوص الافتراضية في defaults والتعديلات في جدول (مثلاً `site_texts(key, ar, en)`) مع `getText(key, locale)` وrevalidateTag عند الحفظ. seed إضافي `INSERT OR IGNORE`. مكوّنات الموقع تستدعي `t(key)` ولا نصوص ثابتة. اختبار: grep نصوص عربي/إنجليزي حرفية في `src/app/(site)` و`components`.
- **Acceptance test**: (1) عدّل عنواناً في اللوحة: يظهر في الموقع (بعد revalidate) بلا تغيير كود. (2) grep: لا نص عربي حرفي في JSX. (3) صف محتوى ناقص: build/تحقق يفشل بدل صفحة فاضية. (4) إعادة تشغيل seed لا تمسح تعديل.

### 33-every-dashboard-input-is-a-shared-component.md
- **Applies?** adapt (README: مكون واحد لكل نوع حقل). مكوّنات React بدل Inertia/`useField`.
- **Concrete requirements**
  1. ملف واحد لكل نوع: `text-field`, `textarea-field`, `number-field`, `date-field`, `checkbox-field`, `select-field`, `password-field`, `file-field`, `image-field`, `rich-text-field` (+ `search-box` لفلاتر خارج الفورم).
  2. كلها على نفس اللبنات: wiring (`use-field`) + `FormField` (label بنجمة حمرا + خطأ مترجم + سطر القيمة القديمة/Reset).
  3. الخصائص: `form`, `name`, `label`, `required`, `lang` (`ar` = RTL), `labelAside`, children (hint/عداد تحت الحقل) + خصائص input الأصلية (`placeholder`, `autoComplete`, `tabIndex`…).
  4. الصفحات والفورمات **تضع الحقول فقط**: `<TextField form name label required lang="ar" />`؛ ممنوع `<Input>/<textarea>/<Checkbox>/<select>/<input>/<FormField>` خام (حتى login/settings/المولّد).
  5. ميزة تضاف لحقل (عداد، زر مسح، accessibility) تتعمل في ملفه فتعم كل الفورمات.
  6. نوع جديد = ملف جديد في `fields/` مبني على `useField`+`FormField`.
  7. ملفات/صور/روابط متعددة على سجل: `MultiImageField` (معرض)، `MultiFileField` (تنزيلات)، `LinksField` (عنوان+كلمات باللغتين): ملفات جديدة في `{name}[]`، ids للحذف `remove_{name}_ids[]`، تخزين كصفوف جدول ابن (`kind`, `path`, `sort`)، تُحفظ بـ Sync action داخل transaction، وتُنشر للكتالوج؛ الملفات تُحذف عند الحذف النهائي للأب.
  8. فقط عناصر غير الفورم (فلاتر الجدول، fuzzy select، toolbar المحرر، `PasswordInput` primitive) تستخدم عناصر خام (allow-list في اختبار بنية).
  9. الـ generator يولد الفورمات من هذه المكوّنات.
  10. (ADMIN-RULES §6) الحقول القصيرة جنب بعض (شبكة min 280px)، العريضة فقط (ar/en، قوايم، كود، رفع، تبويبات) تاخد سطر، موبايل عمود واحد.
- **How it maps to iCafe**: `src/components/admin/fields/*.tsx` + `FormField` + `use-field.ts`؛ فورم عام يُولَّد من وصف الحقول في `entities.ts` (`type`, `required`, `lang`, `i18n`). الأخطاء تيجي من Server Action (`useActionState`). جداول أبناء للـ multi (`entity_media`, `entity_links`). اختبار بنية: grep لـ `<input|<textarea|<select` خارج `fields/` + allow-list.
- **Acceptance test**: (1) grep يمر على كل `(panel)` بلا عناصر خام. (2) أضف عدّاداً لـ `TextField`: يظهر في كل فورم. (3) فورم يعرض Ar/En بعرض كامل وحقلين قصيرين جنب بعض على 1280px وعمود واحد على 375px. (4) معرض صور: إضافة وحذف وترتيب يتحفظوا داخل transaction.

### 37-any-field-that-holds-html-is-a.md
- **Applies?** adapt (README: «لو احتجنا؛ المحتوى الحالي نص منظم»). ADMIN-RULES §1: **مفيش حقول HTML حر في المحتوى**؛ لو اتطلب نص غني فمحرر مع تنضيف سيرفر. iCafe عنده `markdown.ts` ووصف المنتج markdown (commit bbf43d1).
- **Concrete requirements**
  1. أي حقل HTML = `<RichTextField form name label lang mode="rich|inline" />` (Tiptap): bold/italic/underline/strike/link، و`rich` فقط: عناوين، قوايم، اقتباسات؛ `inline` = كلمات داخل عنوان/زر/فقرة (من غير فقرات).
  2. الصور **تترفع للتخزين ويدخل رابطها فقط** في HTML (ممنوع base64): زر الـ toolbar متعدد الملفات + drag-drop + paste، كل رفع `POST /admin/editor-images` بصلاحية `editor_images.store`، raster فقط (`FileRules::image()`).
  3. الصور **inline** (عدة صور في سطر)؛ اختيار صورة يعرض شريط الصورة: عرض بدقة (px أو %)، ارتفاع، حفظ النسب، presets 25/50/75/100%، مقبض سحب، alt، محاذاة (في السطر/float بداية/وسط/float نهاية)، حذف.
  4. المحرر يتحمّل lazily (معاينة خفيفة حتى الضغط).
  5. **السيرفر لا يثق**: `SafeHtml.inline()/rich()` عند الحفظ **وقبل** الوصول لصفحة عامة: وسوم inline/rich فقط، روابط آمنة، `<img>` بـ `src` من `/storage/…` بتاعنا فقط، الحجم والمحاذاة تُعاد كتابتها بـ style مضبوط.
  6. الخلايا والعرض السريع تعرض `htmlToText()`؛ الshow يعرض بـ `HtmlContent`؛ ممنوع `dangerouslySetInnerHTML` إلا عبرهم.
- **How it maps to iCafe**: القرار المبدئي: **لا حقول HTML الآن**؛ الوصف markdown في `markdown.ts` (يبقى). لو اتطلب نص غني: `fields/rich-text-field.tsx` (Tiptap lazy via `next/dynamic`) + `src/lib/safe-html.ts` (sanitize-html/DOMPurify على السيرفر) + route `/api/editor-images` (permission). `htmlToText` للجداول. لازم قرار المالك: markdown يكفي أم Tiptap؟ (سؤال مفتوح).
- **Acceptance test**: (1) لو متنفّذ: ارفع 3 صور بالسحب؛ HTML المحفوظ فيه روابط فقط لا base64. (2) أدخل `<script>` و`<img src="http://x">`: يُشال. (3) grep: لا `dangerouslySetInnerHTML` خارج المكوّنات المعتمدة. (4) الحقل لا يحمّل Tiptap قبل الضغط.

### 38-every-admin-page-is-its-own-folder.md
- **Applies?** adapt (README: «مجلد لكل صفحة/collection»). في Next App Router: مجلد route لكل صفحة طبيعي.
- **Concrete requirements**
  1. لكل model مجلد، كل صفحة مجلد: `index/`, `show/`, `trash/` (`index` + `actions` لأزرار الصف)، `create/` و`edit/` (`index` = الصفحة بحالتها وsubmit، `form` = **فورمها هي**، `rules` = تحققها الأمامي **هي**) و`types/{model}.ts`.
  2. **Create وedit لا يشاركان فورماً ولا قواعد** — كل مجلد له، وممنوع import من الآخر.
  3. اسم الصفحة `{models}/{page}`؛ صفحات الدخول/الإعدادات/الداشبورد ملف واحد.
  4. مساعدات الصفحة (hint، type محلي) داخل مجلدها، ممنوع مكان مشترك.
  5. اختبار: كل `render()` له ملفه.
  6. الـ generator يولد هذا التخطيط.
- **How it maps to iCafe**: `src/app/(admin)/ibusinessc/(panel)/[entity]/...` الحالي على الأرجح route ديناميكي واحد مشترك لكل الكيانات: **تعارض/توتر** مع القاعدة (الفورم المشترك الذي يولّده `entities.ts`). التوصية: الإبقاء على ديناميكي موحّد للكيانات البسيطة، مع مجلد مخصص (`[entity]` override) لأي كيان له منطق خاص؛ وفصل `create-form`/`edit-form`+`create-rules`/`edit-rules` ولو مولّدين من نفس التعريف. يحتاج قرار المالك (انظر Cross-cutting).
- **Acceptance test**: (1) لكل كيان خاص مجلدات `create/` و`edit/` بملفات مستقلة. (2) grep: لا import بين create وedit. (3) أي page.tsx جديد في مجلد لا ملف مفرد.

### 39-site-wide-data-logo-favicon-footer-text.md
- **Applies?** apply (README: apply، «صف/Global ثابت»).
- **Concrete requirements**
  1. جدول `site_settings`: **صف لكل إعداد**، يتعدل من اللوحة، **ما بيتضافش ولا بيتحذف** من هناك.
  2. الصف: `group` (general/footer/contact/social)، `key` (`site_name`, `email_general`, `logo_en`, `favicon`, `address`…)، `type` (`text`, `textarea`, `html`, `email`, `phone`, `url`, `image` — يحدد الـ input والتحقق)، `is_required`، `label {ar,en}`، `value {ar,en}` أو `image` (مسار).
  3. **كل إعداد قابل للترجمة** (ar وen بنفس التحقق حتى email/phone/link).
  4. اللوحة: list/show/edit/update **فقط**، وتعدّل **القيمة فقط** (group/key/type/label ثابتين).
  5. إضافة بيانات = صف في seeder idempotent (`firstOrCreate`، لا يكتب فوق تعديل) + قراءة الـ key؛ ممنوع عمود جديد أو فورم إنشاء.
  6. الجدول "ثابت" (`--fixed`): بلا create/store/delete/trash/restore/force-delete، بلا soft delete، بلا SEO؛ يسجل في `fixed` في config الصلاحيات (اختبارات المعمارية تتخطى قواعد السلة/الحذف).
  7. الموقع لا يستعلمه: الحفظ ينشر ملفاً ويفرغ الصفحات المخزنة؛ كل صفحة تأخذ `site` (key → نص لغتها)، الهيدر/الفوتر/favicon يقرأوه، وكل مكان له fallback مضمّن لو القيمة فارغة.
  8. اختبارات: `UpdateSiteSettingTest` + قراءة الموقع.
  9. (ADMIN-RULES) قنوات التواصل (تليفونات/إيميلات/واتساب/سوشيال/مواقع) جدول بأي عدد، وكل موقع بإحداثيات GPS يظهر له خريطة؛ كل صف يتخفى بمفتاح «مخفي».
- **How it maps to iCafe**: جدول `site_settings` + entity بنوع `fixed: true` في `entities.ts` (يعطّل create/delete/trash في `crud.ts`)؛ seed `INSERT OR IGNORE`؛ `getSiteSettings(locale)` في `content.ts` مع `unstable_cache`/tag يتفرغ عند الحفظ؛ الـ layout يمرّر `site`. قنوات التواصل = entity منفصل (`contact_channels`: type, value ar/en, lat, lng, hidden, sort) مش `site_settings`. تحقق: التليفون يستخدم قاعدة 26.
- **Acceptance test**: (1) اللوحة ما فيهاش زر إضافة/حذف للإعدادات. (2) عدّل `site_name` ar/en: الفوتر والعنوان يتغيروا. (3) فضّي قيمة: يظهر الـ fallback المضمّن. (4) إعادة seed ما تمسح تعديلات. (5) setting نوع email بقيمة غلط: رفض لكل لغة.

### 40-users-roles-permissions-are-managed-in-the.md
- **Applies?** adapt (README: adapt؛ ADMIN-RULES §4 يعتبرها IMPORTANT: لازم موجودة). Spatie → جداول `roles`/`role_permissions`/`user_roles` + `src/lib/permissions.ts`.
- **Concrete requirements**
  1. صفحات `/users` و`/roles` و`/permissions` **للأدمن فقط**، ولا أحد يمنح أكتر مما يملك.
  2. **Users** (مع سلة): اسم، إيميل، كلمة سر (إجبارية عند الإنشاء، اختيارية عند التعديل)، **roles** (checkbox list؛ bidder = عضو عام بلا `admin.access`)، **صلاحيات إضافية** (matrix فوق الأدوار؛ ما تمنحه الأدوار يظهر معلّماً ومقفولاً)، email verified، **blocked** (`users.blocked_at`: لا يسجل دخول — `LoginRequest` يرفض — ويخرج من الطلب التالي عبر middleware؛ تدوير `remember_token` وحذف جلسات DB).
  3. `UserGuard`: **super-admin لا يُلمس** من اللوحة (edit/update/block/trash/delete → 403، يتفحص **قبل** التحقق)، ولا أحد يحذف/يوقف/يعمل trash لحسابه. صفوف السجل ما فيهاش hash كلمة السر.
  4. **Roles** (بلا سلة): list/show/create/edit/update/delete؛ الاسم `^[a-z0-9_\- ]+$` فريد، لا `super-admin`/`admin` (**محميان**: لا تعديل ولا حذف)؛ دور ما زال عند مستخدمين لا يُحذف؛ الحفظ يمسح كاش الصلاحيات.
  5. **Permissions**: قراءة فقط (list+show: أي أدوار تحملها)، تأتي من config واحد + seeder يخلق الأفعال الموجودة فعلاً للموديل (`only`)؛ `admin_only` (users, roles, permissions) **لا يُعطى** لـ editor/viewer/bidder.
  6. **منع تصعيد الصلاحيات** (`RoleGrants`): super-admin غير قابل للإسناد من الواجهة؛ دور يُعطى فقط لو الفاعل يملك **كل** صلاحياته؛ صلاحية تُعطى فقط لو الفاعل يملكها؛ تعديل دور لا يُسقط صامتاً صلاحيات الفاعل غير مخوّل بمنحها (`keep`)؛ Form Requests تتحقق من القوائم والفورمات تعرضها فقط.
  7. UI: `CheckboxGroupField` (الأدوار) و`PermissionField` (matrix: صف لكل model × عمود لكل verb + «الكل» لكل صف/عمود).
  8. config keys: `fixed`, `no_trash`, `admin_only`, `only` تقول للـ generator والاختبارات.
  9. اختبارات المسموح والممنوع (ADMIN-RULES §4/§7).
  10. (ADMIN-RULES §4) أدوار ابتدائية: `super-admin` فوق الكل، `admin`، `editor` (تعديل وإظهار/إخفاء بدون نشر/حذف نهائي/مستخدمين)؛ تعريف الصلاحيات في ملف واحد (`permissions.ts`)، قسم جديد = سطر؛ كل عملية لها فحص على السيرفر (إخفاء الواجهة ليس حماية)؛ قفل بعد محاولات فاشلة + rate limit؛ دخول باسم مستخدم.
- **How it maps to iCafe**: `src/lib/auth.ts` حالي؛ نضيف جداول `roles`, `role_permissions`, `user_roles`, `user_permissions`, عمود `users.blocked_at`, `permissions.ts` (مصدر واحد: entity × verbs من `entities.ts`) + `can(user, 'entity.verb')` يُستدعى في **كل** Server Action/route داخل `crud.ts` (لا يعتمد على إخفاء الأزرار). `RoleGrants` في `src/lib/role-grants.ts`. فصل مستخدمي اللوحة (`users`) عن عملاء الموقع (customers) — الأخيرون لا يملكون `admin.access`. ملاحظة: أدمن واحد حالياً غالباً؛ نحتاج migration لإنشاء `super-admin` للحساب الموجود.
- **Acceptance test**: (1) editor يدخل `/ibusinessc/users`: 403 (سيرفر) والعنصر مخفي. (2) editor يحاول إعطاء دور فيه صلاحية لا يملكها: رفض. (3) حاول تحجب/تحذف نفسك أو super-admin: 403 قبل التحقق. (4) مستخدم blocked: دخول مرفوض وجلسته الحالية تنتهي بالطلب التالي. (5) حذف دور ما زال مستخدم: رفض؛ إنشاء دور اسمه `admin`: رفض.

---

## Cross-cutting items spotted

1. **مصدر واحد لتعريف الكيان (`entities.ts`)** هو أصل: 05 (نجمة/تحقق)، 17 (علاقات)، 18 (audit)، 19 (publicUrl)، 21 (قوائم)، 22 (nav icon/color)، 26 (type phone)، 33 (الحقول)، 39 (`fixed`)، 40 (verbs/صلاحيات). أي قاعدة جديدة = خاصية هناك، واختبار بنية واحد يمر على كل الكيانات (ممنوع كيان جديد من غيرها).
2. **تعارض 23 مقابل ADMIN-RULES §15**: المصدر يمنع مسح الكاش عند تبديل اللغة، بينما §15 لـ HUGO يقول كاش الصفحات يتفرغ مع التغيير (فرق Payload). في iCafe نتبع المصدر (نسخة لكل لغة) أو نوثّق الاستثناء.
3. **تعارض 38 (مجلد لكل صفحة + create/edit منفصلين) مقابل 33/entities.ts (فورم مولّد مشترك)**: لازم قرار: فورمين مولّدين (create/edit) من نفس التعريف مع ملفات منفصلة، أو استثناء موثّق لو route ديناميكي واحد.
4. **تعارض 12 (إطار ذهبي متحرك) مقابل README/الأداء**: الإطار ملغي؛ باقي القاعدة (خلفية مرتبطة بمكانها، أقل من 4 = أزرار) سارية. وتعارض ثاني: «موقع popup دائماً navy» مقابل ألوان iCafe الحقيقية (يحتاج تأكيد لوحة ألوان الموقع).
5. **07 + 19 + «على الموقع»**: القلم ملغي لكن 19 (`?locate=`) و«على الموقع» (§20 GLOBAL) يخدموا نفس الاحتياج؛ يتبنوا على `publicUrl` واحد في `entities.ts` وسكريبت locate واحد.
6. **سجل (18) + حذف/سلة + مستخدمين (40)**: كل أمر يمر على نقطة `crud.ts` واحدة تعمل: فحص الصلاحية (40) ثم التسجيل (18) ثم التخزين؛ كلمات السر/`*_hash` خارج السجل (18 و40). الحماية الحقيقية على السيرفر.
7. **التواريخ (24) والتليفون (26) والعرض**: نفس نمط «دالة/ملف واحد + مكوّن عرض واحد + اختبار grep» — تتبنى مع 33 (حقول مشتركة) لنفس سبب «ميزة تضاف في مكان واحد».
8. **ثنائية اللغة**: 39 (كل إعداد ar+en)، 23 (كاش بلغة)، 20 (alt ar+en)، 18 (ar: … · en: … في السجل)، 19 (زر لكل لغة)، 05 (أخطاء مترجمة) — أعمدة `_ar/_en` أو JSON موحّد؛ اختر شكل تخزين واحد (يفضل JSON `{ar,en}` للمصدر أو أعمدة منفصلة مطابقة لما في `entities.ts` الحالي).
9. **37 (HTML) مقابل ADMIN-RULES §1 (لا HTML حر) ومقابل markdown الحالي**: سؤال مفتوح للمالك قبل بناء Tiptap.
10. **قيود المصدر Laravel/Payload غير القابلة للنقل**: Inertia props/`X-Admin-Locale`, Form Requests, Spatie, Actions/queues (`RecordAuditAction` low queue → في SQLite نكتب متزامن داخل نفس transaction), `make:feature` generator (نبني سكريبت/مولّد من `entities.ts` بدلاً منه)، `php artisan site:publish-content` (→ revalidateTag/seed script).
11. **نسخة احتياطية + إضافي فقط**: كل migration لهذه القواعد (audit_logs، roles، site_settings، phone migration، جداول القوائم) إضافي بـ `INSERT OR IGNORE`/`CREATE TABLE IF NOT EXISTS` وبنسخة احتياطية متحققة من `data/icafe.db` قبلها (قاعدة عدم الحذف).
