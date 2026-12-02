# Digest 2 — قواعد لوحة التحكم (source 41–67) مترجمة لـ iCafe (Next 16 + better-sqlite3)

المصدر: `docs/claude-rules-admin/source/`. الملزم: `ADMIN-RULES.md`. حالة iCafe الحالية (من الكود): `src/lib/entities.ts` (تعريف الجداول)، `src/lib/crud.ts` (listRows / getRow / saveUpload بـ sha1 وlimit 10MB)، `src/lib/db.ts` (`audit()`, settings)، `src/lib/migrations.ts` (additive فقط)، `src/lib/auth.ts` (role = `super` | `editor` فقط)، صفحات اللوحة تحت `src/app/(admin)/ibusinessc/(panel)/{audit,e,otp,settings,store,trash}`. كل الجداول فيها `deleted_at` بالفعل.

اختصارات: SA = Server Action، RH = Route Handler.

---

### 41-1-backend-structure-one-folder-per-model.md
- **Applies?** adapt (README: adapt). المبدأ ينطبق (ملف/مجلد لكل جدول، ملفات صغيرة، controllers رفيعة)؛ التركيب Laravel/Modules لا ينطبق.
- **Concrete requirements**
  1. كل طلب HTTP/أكشن = controller واحد invokable (`__invoke` فقط)، مجمّعين في مجلد لكل model.
  2. نفس تخطيط المجلد لكل من: Controllers, Requests, Data (DTO), Actions, Resources. ملف route واحد لكل model (`routes/admin/lots.php`)، يتحمّل تلقائياً. Validation API لها routes/controllers/requests منفصلة (`Validation/Lot/Check{Model}{Field}Controller`, `routes/validation/lots.php`).
  3. الأسماء بنمط واحد بلا استثناء: Controller `{Verb}{Model}Controller` (القائمة `List{Models}Controller`)؛ الأفعال القياسية `List Create Store Show Edit Update Delete` + أفعال نطاق (`Close`, `Approve`, `PlaceBid`)؛ ممنوع `Handle/Manage/Process/Do`. Request `{Verb}{Model}Request`، DTO `{Verb}{Model}Data` (`final`)، Action `{Verb}{Model}Action` بدالة `handle()` واحدة، Resource `{Model}Resource`.
  4. الصلاحية `{models_snake}.{verb}` واحدة لكل request (مثل `lot_items.store`). Policy فقط لقواعد على مستوى الصف (owner/status) فوق الصلاحية.
  5. اسم الـ route `admin.{models_snake}.{verb}`، الـ URI `/admin/{models-kebab}`، صفحة Inertia `{models-kebab}/{index|create|show|edit}`، الاختبار `{Verb}{Model}Test`.
  6. صفحات الواجهة: مجلد لكل صفحة `lots/{index,show,trash,create,edit}/index.tsx`؛ `create/` و`edit/` فيهم `form.tsx` و`rules.ts` خاصين؛ `trash/actions.tsx`؛ نوع الصف في `lots/types/lot.ts`.
  7. Controllers رفيعة: validate (Request→`toData()`) → authorize (`can:` على الـ route) → Actions → `Inertia::render()`/redirect بـ `->with('success')`. لا منطق أعمال ولا try/catch. الصفحات تاخد Resource مش model خام.
  8. مجموعة الـ routes تطبّق `auth` و`admin` و`idempotent` وبادئة الاسم `admin.`.
- **How it maps to iCafe**
  - Next: `src/app/(admin)/ibusinessc/(panel)/e/[entity]/{page,new/page,[id]/page,[id]/edit}` + SAs في ملفات `actions.ts` صغيرة لكل entity أو لكل فعل (`src/lib/actions/{entity}/{store,update,delete,restore,forceDelete}.ts`). الـ "Controller" = Server Action أو RH بملف واحد وفعل واحد، بأسماء `storeProduct`, `updateProduct`, `trashProduct`…
  - الصلاحية `{entity}.{verb}` تتسجل في ملف واحد `src/lib/permissions.ts` (بديل `config/permissions.php`) وكل SA تتحقق منها أول سطر. الـ "Resource" = دالة `toRow(entity,row)` تُرجع الشكل المسموح فقط (مثلاً تشيل أسرار).
  - Laravel-specific: Modules/Admin, Form Request, DTO extends Data, Inertia, `make:feature`، StructureTest. بدائلها: TS types + zod/rules في `src/lib/forms/rules.ts`، وسكريبت `npm run check:rules` يفشل لو خالفنا التسمية.
  - لأن entities.ts معرّف بالبيانات (generic CRUD في `crud.ts`) — الـ "ملف لكل model" يتحقق بأن entity جديد = سطر تعريف + (اختياري) hook/validator خاص في `src/lib/entities/{key}.ts`، مش نسخ كود.
- **Acceptance test**
  1. سكريبت فحص يفشل لو SA/RH عندها أكتر من فعل أو اسم خارج النمط `{verb}{Model}`.
  2. كل SA تستدعي `requirePermission('{entity}.{verb}')` (grep).
  3. صفحات create وedit ما بتستوردش من بعض (فحص imports).
  4. entity جديد يتضاف بسطر واحد من غير لمس ملفات تانية غير الـ registry.

### 42-2-action-pattern-split-every-controller-into.md
- **Applies?** adapt (README: adapt).
- **Concrete requirements**
  1. كلاس/ملف = شغلة = `handle()` واحدة. منطق الأعمال في `Actions/{Model}/` فقط؛ الأكشن ما يلمسش HTTP (لا Request ولا Inertia) ويستقبل Data typed.
  2. **High priority** (الرد يعتمد عليها: validate، كتابة DB، دفع، مزايدة): sync، بـ `TransactionalAction` لو بتكتب (`DB::transaction` داخل `attempt`)، عند الفشل: log `critical` + يرمي `ActionFailedException` للمعالج المركزي.
  3. **Low priority** (إيميل، إشعار، audit، export، تسخين كاش، search index): في طابور `low`؛ فشلها log `warning` + rethrow، 3 محاولات بـ backoff 10s/60s/5m، `failed()` يسجل `critical`، listener يبعت تنبيه `ALERT_EMAIL`. ما تكسرش الطلب أبداً. `UniqueQueuedAction` + `uniqueId()` لو ما ينفعش يشتغل مرتين.
  4. قاعدة الاختيار: لو المستخدم هيلاحظ غيابها من الرد = High، غير كده Low.
  5. كل أكشن تملك try/catch بـ `$this->attempt(fn, ['context'=>…])`.
  6. Vertical chain (B يعتمد على A، لو فشل A ما يكمّلش) وHorizontal batch (مستقلين، فشل واحد ما يوقف الباقي)، الاتنين على `low`. العامل: `queue:work --queue=default,low`.
  7. Audit: بعد كل كتابة ناجحة `RecordAuditAction::dispatch($model,'created|updated|deleted',$userId,$changes)` (low)، يخزن type+key مش الـ model، جدول `audit_logs`.
  8. المدخلات typed (`Data::from($request->validated())`) والمخرجات typed.
- **How it maps to iCafe**
  - لا Laravel queues. better-sqlite3 متزامن: "High" = دالة عادية داخل `db().transaction(() => …)()`. "Low" = شغل بعد الرد: `after()` من `next/server` (أو `setImmediate`) أو جدول `jobs` في SQLite + worker صغير (instrumentation.ts موجود) مع retries 3 وbackoff 10s/60s/5m. القرار: ابدأ بـ `after()` للـ audit/كاش، وجدول `jobs` لو احتجنا إعادة محاولة (إشعار/تصدير).
  - `audit()` موجودة في `db.ts` وجدول `audit_log` موجود — تأكد إنها تسجل type+id (مش النسخة) وتتنادى من مكان واحد (`src/lib/actions/base.ts` → `withAudit`) بعد كل كتابة، من داخل نفس الـ transaction أو بعدها بـ `after()` (قرار ADMIN-RULES §10: audit مهم جداً، ومحدش يعدّله/يمسحه — لا UPDATE/DELETE عليه).
  - `ActionFailedException` = class `ActionFailedError` + معالج مركزي يحوّل الخطأ لرد `{error, requestId}` في SAs.
  - Laravel-specific: `DB::transaction`, `ShouldQueue`, batches/chains، `AlertOnFailedJob`. لا إيميلات في المشروع (قرار المالك) → التنبيه = سطر في سجل الأخطاء/"محتاج انتباهك".
- **Acceptance test**
  1. فيه `withAction()` helper واحد: كل SA كتابة بتستخدمه (transaction + audit + log).
  2. كتابة تفشل في منتصفها = rollback كامل (اختبار بإدخال خطأ في ثاني insert) ولا سطر ناقص.
  3. فشل شغل Low (audit مثلاً) ما يكسرش الرد ويتسجل warning.
  4. لا ملف أكشن بيستورد `next/headers` أو `NextRequest`.

### 43-3-errors-logging-nothing-fails-silently.md
- **Applies?** adapt (README: adapt؛ يوافق ADMIN-RULES §16).
- **Concrete requirements**
  1. كل `catch` يكتب log بمستوى: `critical` (فشل المستخدم حسّ بيه أو job خلصت محاولاتها)، `warning` (محاولة هتتعاد)، `error` (استثناء معالج آخر). ممنوع `catch {}` فاضي أو return null بصمت؛ rethrow لو المنادي لازم يتفاعل. أسرار (password/token/card) ما تتسجلش أبداً.
  2. الـ controllers ما تمسكش `ActionFailedException`؛ معالج مركزي لكل فورمات اللوحة: يرجّع المستخدم `back()` برسالة flash `error` + `error_report` (request id، exception، السبب الجذري، المكان، 12 frame من الـ trace — التفاصيل التقنية للأدمن/debug فقط). الاستثناءات غير المتوقعة في non-GET نفس المعاملة.
  3. سجل طلبات دائم في الإنتاج: سطر لكل request (method, path, status, ms, ip, ua, referer, origin, request_id)؛ 5xx = error، 4xx/بطيء = warning؛ احتفاظ 14 يوم.
  4. سجل المتصفح: كل مشكلة في الموقع العام واللوحة (JS errors, promise rejections, scripts/fonts فاشلة, CORS, console.error/warn, CSP, الصفحة داخل iframe ومين بيدمجها, فشل طلبات اللوحة) سطر في client log؛ logger inline أول سكربت في الـ layout؛ `window.<app>Log(level,type,message,extra)`؛ `POST /client-logs` بـ beacon، throttled، من غير جلسة؛ احتفاظ 30 يوم.
  5. الأسرار ما توصلش اللوجات: قيم query اسمها token/password/email/phone/key… = `[redacted]`، ولا bodies ولا cookies (`LogRedactor`). الاختبارات تبدّل القنوات بـ NullHandler.
  6. **Request id**: middleware يختم كل سطر log (والـ jobs اللي بيطلقها) بـ request_id, user_id, method, url، ويرجّع `X-Request-Id`، وID طلب الكتابة يظهر في الصفحة اللي بعده.
  7. (ADMIN-RULES §16 تفصيل التنفيذ) التخزين في DB مش ملفات؛ سطر لكل مشكلة مختلفة بعدد تكرارها؛ 401 و404 ما بيتسجلوش؛ سطر ما اتكررش 14 يوم يتمسح لوحده؛ صفحة «سجل الأخطاء» بصلاحية `error-logs.view` وزر «انسخ للمطور».
- **How it maps to iCafe**
  - جدول جديد `error_log (id, fingerprint UNIQUE, level, source[server|client], message, root_cause, location, trace, request_id, user_id, path, count, first_at, last_at)` بـ migration إضافي. `logCatch(e, ctx)` في `src/lib/log.ts` + `redact()`. استبدل كل `catch` فاضي (grep).
  - `middleware.ts`/`proxy` يولّد `x-request-id` (crypto.randomUUID) ويعدّيه للـ SA عبر headers؛ يرجع في الرد؛ `instrumentation.ts` فيها `onRequestError` (Next 16) تسجل أخطاء السيرفر. سجل الطلبات: سطر في جدول `request_log` بسقف أو ملف دوار على القرص (SQLite محلي = ينفع ملفات `data/logs/requests-YYYY-MM-DD.log`).
  - `POST /api/client-logs` (RH، بلا جلسة، rate limit، حجم صغير، نفس الـ origin) + سكربت inline صغير في root layout للوحة والموقع العام (انتبه لقاعدة الأداء/CSP على الموقع العام: لازم nonce أو سكربت خارجي صغير).
  - Laravel-specific: `Log::`, `bootstrap/app.php`, `AddLogContext`, `LogRequest`, `StructureTest`.
- **Acceptance test**
  1. `grep -nE "catch\s*(\([^)]*\))?\s*\{\s*\}"` يطلع صفر؛ كل catch فيه `logCatch`.
  2. إجبار خطأ في SA: الفورم يعرض رسالة + request id، والسطر موجود في `error_log` بنفس الـ id.
  3. `console.error` وscript 404 في المتصفح يوصلوا `error_log` (source=client)؛ `?token=abc` يظهر `[redacted]`.
  4. خطأ مكرر 5 مرات = سطر واحد count=5؛ 404 ما يتسجلش؛ غير مسجّل ما يقدرش يفتح صفحة السجل (403).

### 44-4-admin-front-end-rules-modules-admin.md
- **Applies?** adapt (README: adapt؛ ADMIN-RULES §15 و§17).
- **Concrete requirements**
  1. تخطيط الواجهة: صفحات في مجلد لكل model بـ `index/ show/ trash/ create/ edit/` (+ form.tsx وrules.ts لكل من create/edit) و`types/`؛ مكونات مشتركة `components/admin/` وحقول `components/admin/fields/{text,textarea,number,date,checkbox,select,password,file,image,rich-text}-field.tsx` + `use-field` + `search-box`؛ hooks (`use-admin-form`, `use-local-table`, `use-t`, `use-can`, `use-dates`, `use-persistent-state`, `use-sync-record`)؛ `lib/` بلا JSX (`validate, datetime, table-store/query/images, fuzzy, html-text, editor-upload, activity-trail, cache-log`)؛ الموقع العام منفصل ولا يستورد من اللوحة والعكس. ممنوع ملفات `.tsx` سائبة جنب مجلدات الصفحات.
  2. أين يروح الملف الجديد: helper/type/component خاص بصفحة → مجلد الصفحة؛ مشترك بين صفحات model واحد → `types/` فقط؛ مشترك بين models → `components/admin/` أو `fields/`؛ منطق بلا JSX → `lib/` أو `hooks/`. ممنوع حط ميزة في `components/ui/` أو نسخ حقل لصفحة أو مشاركة form/rules بين create وedit.
  3. **الفورمات**: دايماً `useAdminForm` (مش `useForm` الخام) و`<SubmitButton form>` (مش `<Button type="submit">`). `useAdminForm` يضيف `_idempotency_key` لكل فورم (منع double-submit)، ويمسح كاش الصفحات المرتبطة بس عند النجاح، ويسجل الفشل.
  4. **أيقونة ⓘ** تظهر لما submit يفشل: ضغطة = popup بتبويبين: «الأخطاء» (كل خطأ؛ ضغطة تقفل الـ popup وتعمل scroll/focus/highlight على الحقل — لازم الـ input `id` أو `name` = مفتاح الخطأ) و«متقدم» (سجل قابل للنسخ: الصفحة، user agent، method/url/duration، payload بدون password/token، أخطاء التحقق، رسالة السيرفر + error report + `request_id`، `formState.missingFields`، و`trail` لآخر الأحداث) + زر **Copy full log**. `trail('area:event',{…})` لكل أكشن جديد يغيّر بيانات فورم أو يبعت طلب، بلا أسرار.
  5. **كل لينك في اللوحة = `<AdminLink>`** (ممنوع `<Link>` الخام)، وبيبدأ تحميل هدفه لحظة hover/touch/focus/press؛ ممنوع لينك بلا prefetch. الصفحات المزارة تتخزن في المتصفح **ساعة** (بلا طلب سيرفر عند إعادة الفتح)، موسومة بالـ model (`/admin/lots/5` → tag `lots`).
  6. **الإبطال بالـ tag**: الكتابة الناجحة تمسح tags الـ model في الـ URL + `dashboard` (+ `invalidates:['bids']`)؛ صفحة تعرض بيانات model آخر تعلن `tags={['bids']}`؛ كتابات auth/settings وlogout تمسح كل شيء. الـ tag = model بالجمع kebab.
  7. رسائل `success`/`error` عبر `FlashMessages` (في الـ layout). الصفحات: `AppLayout` + breadcrumbs + `<Head>`. مكونات `components/ui/*` لا تعدّل يدوياً.
  8. روابط اللوحة تبدأ بـ `/admin/…` (هنا `/ibusinessc/…`)؛ فضّل helper route() على النصوص الحرفية. الموقع العام ما يستوردش من اللوحة. tsc وESLint وPrettier وpre-commit تغطي مجلد اللوحة؛ تخطيط المجلدات والمدخلات المشتركة وخلايا ثنائية اللغة تفرضها اختبارات بنية.
  9. تعديلات ADMIN-RULES §15: صفحات التعديل وحسابي **ما بتتخزنش** في الكاش (اختلاف مقصود)، الكاش يتفرغ بأي كتابة، التحميل المسبق في نسخة production فقط.
- **How it maps to iCafe**
  - `src/components/admin/` موجود: افحصه أولاً وأضف `fields/` (TextField, TextareaField, NumberField, DateField, CheckboxField, SelectField, PasswordField, FileField, ImageField, RichTextField) — مدخل واحد لكل نوع؛ ويتحول `Field.type` في `entities.ts` إلى هذه المكونات (generic form renderer).
  - Inertia غير موجود: `useAdminForm` = hook فوق Server Actions (`useActionState`/`useTransition`) يوفّر: idempotency key (مخزّن في جدول `idempotency(key, created_at)` أو cookie قصير)، `track` للقيم القديمة، `rules`، `validateField`، سجل الفشل، ⓘ popup.
  - `<AdminLink>` = غلاف `next/link` بـ `prefetch` على hover/focus/touchstart (Next 16 App Router: `router.prefetch(href)`). كاش ساعة: Next 16 `staleTimes` (dynamic: 3600) في `next.config` أو كاش router الافتراضي؛ **تحقق من docs في `node_modules/next/dist/docs/`** لأن الـ API اتغير (AGENTS.md). الإبطال بالـ tag: `revalidateTag`/`router.refresh()` بعد الكتابة (ADMIN-RULES §15: Next بيمسح الكاش كله مش بالقسم → اقبل ده).
  - Laravel-specific: Inertia (`useForm`, shared props, `router.flushAll`)، Ziggy `route()`، Modules/Guest. الترجمة: `useT()` يقرأ قاموس `ar/en`.
- **Acceptance test**
  1. grep: لا `from 'next/link'` في صفحات اللوحة غير `AdminLink`؛ لا `<button type="submit">` خارج `SubmitButton`.
  2. hover على لينك → طلب prefetch في Network قبل الضغط؛ فتح نفس الصفحة خلال ساعة بلا طلب (يظهر الإشعار «من الكاش»).
  3. حفظ فاشل → ⓘ يظهر؛ ضغطة على خطأ تقفل الـ popup وتركّز الحقل (id=name)؛ «Copy full log» ما فيه password.
  4. ضغط حفظ مرتين بسرعة = كتابة واحدة (idempotency).
  5. ملف جديد في `components/ui/` أو create/form مستورد من edit = يفشل `check:rules`.

### 45-5-roles-permissions-spatie-laravel-permission-every.md
- **Applies?** adapt (README: access functions بدل spatie). ADMIN-RULES §4 يجعلها إلزامية (شاشة أدوار/صلاحيات).
- **Concrete requirements**
  1. صلاحية واحدة لكل request باسم `{models_snake}.{verb}`: `list, show, create, store, edit, update, delete` + أفعال نطاق (`close`) + (من 64) `trash, restore, force_delete` + (من 63) `sync`. ممنوع تشارك صلاحية بين controllerين (فورم `create` و`store` = صلاحيتان).
  2. كل route تحمل `can:{permission}` وكذلك `authorize()` في الـ Form Request. السيرفر هو البوابة الحقيقية.
  3. Registry واحد (`config/permissions.php`): `models` (+ أفعال النطاق)، `verbs` الثمانية القياسية، `system` (مثل `admin.access`)، `matrix` (أي أفعال لكل دور). إضافة model = سطر + re-seed idempotent (يشتغل عند كل deploy). إضافة فعل نطاق = يضاف لقائمة الـ model + controller + route + re-seed.
  4. الأدوار المزروعة: `super-admin` (كل شيء عبر `Gate::before`، بلا صلاحيات صريحة)، `admin` (كل شيء بما فيه أفعال النطاق)، `editor` (list, show, create, store, edit, update)، `viewer` (list, show). أدوار الستاف تاخد `admin.access`، وmiddleware `admin` يطلبها. المستخدم ياخد أدوار (`assignRole`). مفيش عمود `is_admin`.
  5. (ADMIN-RULES §4) الأدوار الابتدائية في HUGO/iCafe: `super-admin`، `admin`، `editor` (تعديل وإخفاء بلا نشر ولا حذف نهائي ولا مستخدمين). شاشة «الأدوار والصلاحيات» (جدول قسم × عملية) والمستخدم دور أو أكتر. محدش يمنح أكتر من اللي عنده، ولا يحذف/يوقف نفسه، والـ super-admin ما يتلمسش من غيره.
  6. الواجهة تتبع الصلاحيات: تشارك `auth.permissions` (`['*']` للسوبر) و`auth.roles`؛ `<Can permission>` و`useCan()`؛ عناصر السايدبار بـ `permission: '{models}.list'`. الإخفاء تجميلي فقط.
  7. الاختبارات: factories (`admin()`, `withRole()`, `withPermissions()`)؛ كل ملف اختبار يفحص المسموح والممنوع. سلوك CRUD المشترك يتختبر **مرة واحدة لكل الجداول** (`AdminCrudContractTest`: الضيوف/بلا صلاحية ممنوعين من كل route؛ list, forms, show, sync, trash؛ delete→trash، restore، force-delete؛ مدخلات سيئة؛ save-and-stay) — ممنوع تكرار الاختبارات؛ الميزة تختبر ما يخصها فقط. `PermissionCoverageTest` يفشل لو route `admin.*` ناقصها `can:` أو صلاحيتها غير مسجلة.
  8. كاش الصفحات per-browser: logout وتغيير دور/صلاحيات المستخدم الحالي يمسحان كاش الصفحات كله.
- **How it maps to iCafe**
  - الحالي: `role: "super"|"editor"` عمود نصي فقط. خطة: migrations إضافية `roles(id, key UNIQUE, name_ar, name_en, system)` و`role_permissions(role_id, permission)` و`user_roles(user_id, role_id)`؛ الأدمن الحالي = super. `src/lib/permissions.ts` registry يُولَّد من `entities` (لكل entity: القياسية + `trash/restore/force_delete/sync`) + system (`admin.access`, `audit-logs.view`, `error-logs.view`, `impersonation.start`, `users.*`, `roles.*`, `settings.*`).
  - `can(user, perm)` في `src/lib/auth.ts` (super = true)، `requirePermission(perm)` تستخدمه كل SA/RH/صفحة (الصفحات: `notFound()`/redirect). `getAdmin()` يحمّل permissions (cache per request). الواجهة: `<Can>` + `useCan()` من context من الـ layout. السايدبار `admin-nav.ts` فيه `permission` لكل عنصر.
  - seeding: دالة `seedRolesAndPermissions()` idempotent في `migrations.ts`/boot: تضيف الناقص فقط (ما تشيلش ولا تكتب فوق تعديل المالك).
  - `PermissionCoverageTest` → سكريبت `check:rules` يمسح الـ RH/SA ويتأكد إن كل مصدر مكتوب له `requirePermission` بصلاحية مسجلة. اختبارات contract مرة واحدة تدور على كل entities (vitest/node:test + DB مؤقتة).
  - Laravel-specific: spatie، `Gate::before`، middleware `can:`، Inertia shared props، factories.
- **Acceptance test**
  1. مستخدم editor: يفتح list/edit، وPOST مباشر لـ force-delete = 403 (مش بس زر مخفي).
  2. مستخدم بصلاحية `products.list` فقط يشوف عنصر المنتجات في السايدبار فقط ولا يقدر يفتح `/new`.
  3. super-admin يعدّل دور بدون ما يقدر يمنح أكتر من اللي معاه لدور أدنى؛ لا يقدر يحذف نفسه.
  4. entity جديد في `entities.ts` يظهر تلقائياً في شاشة الصلاحيات ويفشل `check:rules` لو ناقصه.
  5. تغيير دور المستخدم يمسح كاش الصفحات عنده.

### 46-6-forms-validation-red-star-translated-errors.md
- **Applies?** adapt (README: adapt؛ ADMIN-RULES §5 و§16).
- **Concrete requirements**
  1. كل حقل إجباري: نجمة حمرا في الـ label (`<FormField name label required error>`: label + نجمة + slot + خطأ مترجم تحته). Required = نص القاعدة فيه `required` (ما نعتمدش على `required` الأصلي). كل `<form>` فيه `noValidate`.
  2. الخطأ تحت الحقل **بنصه الكامل مترجم** للغة المستخدم، ممنوع نص خطأ ثابت؛ الرسائل من ملفات `validation` لكل لغة (+ `attributes` = أسماء الحقول). اللغات `admin_locales` (en, ar→RTL)، `LocaleSwitcher` (جلسة)، `<html lang dir>` متزامنة. نصوص الواجهة `lang/{locale}.json` + `useT()`؛ إضافة حقل = إضافة اسمه في `attributes` لكل لغة؛ لغة جديدة = ملفات + تسجيل.
  3. **(2b) التعديل يعرض القيمة القديمة**: أول ما حقل يختلف عن المحفوظ يظهر سطر «القيمة القديمة: …» + زر Reset تحته مباشرة (`track:true` + `<FormScope>`؛ الصور/الملفات تعرض «الملف المحفوظ حالياً»). Reset يرجع القيمة ويمسح خطأ الحقل؛ بعد حفظ ناجح القيم المحفوظة تبقى هي «القديمة».
  4. **تحقق في الفرونت والباك بنفس القواعد**. الباك = السلطة. الفرونت: قواعد بنفس صيغة السلاسل (`'required|string|max:255'`)، المدعوم: `required nullable string numeric integer boolean email url date image file min max same confirmed in`؛ يتشيك عند submit (لو فشل **ما يتبعتش شيء** وⓘ يعرض `stoppedInBrowser`) وعند blur لكل حقل (`form.validateField('email')`). قواعد الفرونت في مجلد كل صفحة (`create/rules.ts` و`edit/rules.ts`)، مش مشتركة (قد تختلف: unique بتتجاهل السجل في update بس). نفس قوالب الرسائل = نفس النص. الفرونت للسرعة لا للثقة.
  5. **Validation API** لأي فحص يحتاج الباك (unique/exists/availability): ليست مخلوطة بـ CRUD route؛ URL `POST /validate/{models}/{field}` (kebab)، اسم `validate.{models}.{field}`؛ controller واحد لكل فحص؛ body `{value, ignore_id?}` → `{valid:bool, message:string|null}` (مترجمة). **بلا صلاحية وبلا auth** بالتصميم لكن دايماً `throttle` و POST فقط؛ ما نضعش فيها أسرار أو حقائق ما يجوز غيرهم يعرفوها. القاعدة تضاف للفرونت `|remote:validate.lots.title` (وفي edit `remoteParams:{title:{ignore_id}}`)، والـ Request الحقيقي يتحقق من نفس الشيء.
  6. فشل الـ submit (فرونت/سيرفر/خطأ سيرفر) كله يغذي ⓘ. رسائل flash مترجمة.
  7. (ADMIN-RULES §16) الخطأ تحت الحقل مش فقاعة؛ رسالة قديمة تتشال أول ما تحفظ تاني؛ فحص مباشر للتكرار بعد **نص ثانية** من الكتابة `POST /api/validate/:collection/:field` (للمسجلين فقط، محدود — اختلاف مقصود عن "بلا auth" في المصدر؛ اتبع ADMIN-RULES).
- **How it maps to iCafe**
  - ملف واحد `src/lib/forms/rules.ts` (isomorphic: يشتغل في المتصفح والسيرفر) يطبّق نفس القواعد على نفس سلاسل القواعد، ويولَّد من `Field` في `entities.ts` (required, type, max…) — بس create وedit ممكن يضيفوا overrides في مجلدهم (`create/rules.ts`, `edit/rules.ts`) لو ظهر اختلاف حقيقي (unique). الرسائل: `src/lib/i18n/{ar,en}/validation.ts` بقوالب مشتركة بين الفرونت والسيرفر + `attributes` لكل حقل (يتولد من `Field.label` مع فرع ar/en لكل حقل).
  - RH `POST /ibusinessc/api/validate/[entity]/[field]` (جلسة مطلوبة، rate limit، يتحقق slug/اسم مستخدم/… ويدعم `ignore_id`)، debounce 500ms في الفرونت.
  - السيرفر يعيد التحقق دايماً داخل SA قبل الكتابة (لا تثق بالفرونت).
  - Laravel-specific: Form Request, `Rule::unique`, lang files PHP, `ValidationResult`, `make:validation`, Inertia shared translations.
- **Acceptance test**
  1. فورم بحقل إجباري فاضي: لا طلب شبكة، نجمة حمرا، خطأ مترجم تحت الحقل بالعربي ثم الإنجليزي بعد تبديل اللغة.
  2. نفس الحقل بتجاوز الفرونت (POST مباشر) → السيرفر يرفض بنفس نص الرسالة.
  3. تعديل حقل يظهر «القيمة القديمة» + Reset يرجّعها؛ بعد الحفظ تتحدث.
  4. slug مكرر يظهر خطأ حي خلال ~0.5 ثانية؛ وفي edit لنفس السجل ما يعتبرش تكرار.
  5. endpoint التحقق يرد 429 بعد الحد ويرفض غير المسجّلين.

### 47-7-files-images-one-trait-writes-one.md
- **Applies?** adapt (README: مسار نسبي/Blob؛ ADMIN-RULES §5 و§10 للصور).
- **Concrete requirements**
  1. الكتابة/الاستبدال/الحذف من مكان واحد فقط (`ManagesFiles` trait داخل Actions): `storeImage`, `storeFile`, `replaceImage/replaceFile` (يخزن الجديد ويضع القديم في طابور حذف)، `deleteFile` (يحذف في `low`، لا شيء لمسار فاضي/URL خارجي). الأسماء `{directory}/{uuid}.{ext}` (ليس اسم المستخدم)، المجلد `{models}/{field}`، رفض traversal (`..`)، الفشل log `critical` + exception. القرص/الحدود/الأنواع في config واحد. العمود يخزن المسار فقط.
  2. التحقق من الرفع في الـ Request بـ `FileRules::image()/file()`؛ قاعدة الفرونت `nullable|image|max:5120` (KB).
  3. الإرجاع فقط عبر `image_url($path)` / `file_url($path)`: `image_url` دايماً URL صالح (placeholder `images/placeholder.svg` لو ناقص؛ URL مطلق يعدي)، `file_url` يرجع null لو لا ملف. ممنوع `Storage::url()` أو سلاسل `/storage/…` يدوية.
  4. في React: `<StoredImage src>` (fallback للـ placeholder). **كل صورة في اللوحة قابلة للضغط** تفتح popup كبير مع zoom (pinch، أزرار + / − / reset، double tap/click، Ctrl+wheel، scroll داخل الـ popup)؛ ممنوع `<img>` خام في TSX اللوحة؛ `zoom={false}` فقط لصورة داخل link/button. معاينة `<ImageField>` وصور list/show/quick-view تستخدمه.
  5. حقول رفع الصور دايماً `<ImageField>`: معاينة الملف المختار قبل الرفع + الصورة المخزنة الحالية ظاهرة في edit.
  6. لا شيء غيرهم يلمس storage (`Storage::`, `->store()`, `->move()` ممنوعة خارج الـ trait والـ helper وأكشن الحذف) — مفروض باختبار.
  7. الفورم تتحول تلقائياً لـ multipart (وPUT/PATCH/DELETE → POST + `_method`) لو فيه `File`؛ في edit حقول الملف تبدأ `null` (= احتفظ بالحالي).
  8. `make:feature` يدعم image/file.
  9. من 63: روابط الملفات المخزنة **root-relative** (`/storage/…`) بحيث تعمل على أي host:port؛ ممنوع بناءها من APP_URL.
  10. (ADMIN-RULES §5/§10) `alt` إجباري بالعربي والإنجليزي؛ أي صيغة/حجم يترفع يتحول WebP بأقصى 1920px و3 مقاسات؛ SVG مرفوض؛ الأنواع والحجم محددين؛ أسماء مولدة؛ ملفات العنصر ما تتمسحش إلا مع الحذف النهائي؛ لا ننسخ ملف SEO image مشترك (نسخة منفصلة).
- **How it maps to iCafe**
  - الحالي `saveUpload()` في `crud.ts`: يقبل png/jpg/webp/avif/gif و≤10MB، اسم = sha1 (محتوى) في `media/up/`، لا يكتب فوق ملف موجود (مناسب لقاعدة عدم الحذف). لازم: نقل لـ `src/lib/files.ts` (المكان الوحيد)، رفض SVG (مطابق حالياً)، تحويل لـ WebP بـ `sharp` (3 مقاسات + 1920 max)، و`alt_ar/alt_en` إجباريان في الجداول اللي فيها صور (حقل `type:"image"` يولّد زوجين alt)، `deleteFile` فقط من force-delete (لا عند التبديل: ملف قديم قد يشير له سجل في السلة → قرر: الاستبدال لا يحذف القديم لو sha1 مشترك؛ جدولة تنظيف لملفات بلا مرجع بعد موافقة المالك — قاعدة عدم الحذف).
  - `mediaUrl(path)` helper واحد + `<StoredImage>` + `<ZoomableImage>`؛ مسارات `/media/up/…` نسبية أصلاً (مطابق).
  - Laravel-specific: trait/Storage/`storage:link`/Form Request FileRules/`_method` spoofing → FormData عادي مع SA.
- **Acceptance test**
  1. `grep` لـ `fs.writeFileSync|fs.unlink|rename` خارج `src/lib/files.ts` = صفر.
  2. رفع PNG 4000px ينتج WebP ≤1920 + 3 مقاسات؛ رفع SVG مرفوض برسالة مترجمة؛ ملف >حد مرفوض في الفرونت والسيرفر.
  3. edit: الصورة الحالية تظهر، اختيار جديدة يظهر معاينتها قبل الحفظ، ترك الحقل = تبقى الحالية.
  4. ضغطة على أي صورة تفتح popup بـ zoom (+/−/reset)؛ مفيش `<img` خام في `components/admin`.
  5. صورة محذوفة من القرص تعرض placeholder مش أيقونة مكسورة؛ الحفظ بلا alt عربي/إنجليزي يفشل.

### 48-8-dates-times-one-helper-one-shape.md
- **Applies?** adapt (README: دالة واحدة + 12 ساعة؛ مصدر 24 كمان).
- **Concrete requirements**
  1. كل الأوقات المعروضة **12 ساعة AM/PM أبداً 24**: `h:i A`؛ datetime `d M Y, h:i A`؛ AM/PM = ص / م بالعربي؛ في المتصفح `hour12:true`. أي وقت يُكتب يدوياً (نص واجهة، إيميل، اختبار، نسخة الموقع، time picker، label في chart) = `5:30 PM` مش `17:30`. ممنوع `H` و`G` و`hour12:false` و`hourCycle:'h23'`.
  2. القيم الآلية (ISO-8601 في DB وJSON-LD و`<time dateTime>`) تبقى ISO؛ بس ما يقرأه الإنسان AM/PM.
  3. التخزين والإرسال UTC ISO-8601؛ العرض في timezone الإعدادات (افتراضي `Asia/Riyadh` في المصدر — **iCafe: حدد المنطقة من الإعدادات؛ افتراضي مصر `Africa/Cairo` لو مالك مصري، يأكد المالك**) وأسماء الشهور/الأيام حسب اللغة (ar/en).
  4. الباك: helper واحد (`format_date/time/datetime/relative`, `to_carbon`, `datetime_fields($v)`) والشكل الواحد `{iso, date, time, datetime, human}`؛ كل تاريخ في Resource = `datetime_fields()`؛ ممنوع `->format()`/`date()`/`diffForHumans()` وغيرها في أي مكان آخر.
  5. الفرونت: ملف واحد `lib/datetime.ts` (`formatDate/Time/DateTime`, `nowIso`, hook `useDates()` بيربط locale+timezone)؛ التواريخ من السيرفر تتعرض جاهزة (`x.created_at?.datetime/.date/.time/.human`) بلا إعادة تنسيق؛ ممنوع `toLocaleDateString()`, `toISOString()`, `Intl.DateTimeFormat` في غيره. كله مفروض باختبار.
  6. (ADMIN-RULES §5 و24) التاريخ ما يتكسرش (مش يلف في سطرين) ويتكتب بصيغة مقروءة.
- **How it maps to iCafe**
  - `src/lib/datetime.ts` واحد isomorphic (يبني فوق `Intl` داخله فقط). `now()` الحالية في `db.ts` تخزن ISO UTC (تأكد). `toDateFields(iso)` يرجع الشكل الخماسي ويُستدعى في `toRow()` لكل عمود `*_at`. اللغة من cookie اللغة. إعداد `timezone` في جدول settings (قابل للتعديل من اللوحة).
  - Laravel-specific: Carbon, config('remote_pro_ai.formats').
- **Acceptance test**
  1. `grep` لـ `hour12: false|hourCycle|toLocale(Date|Time)String|toISOString|new Intl.DateTimeFormat` خارج `datetime.ts` = صفر؛ لا نمط `\b([01]?\d|2[0-3]):[0-5]\d\b` بدون AM/PM في نصوص الواجهة.
  2. صف أنشئ 17:30 UTC يظهر بالتوقيت المحلي «5:30 م»/«5:30 PM» حسب اللغة.
  3. خلية التاريخ لا تنكسر على موبايل.

### 51-10-process-rules.md
- **Applies?** adapt (README: ميزة = كود + صلاحيات + اختبارات).
- **Concrete requirements**
  1. ميزة جديدة = كل شيء معاً: migration, model, factory, seeder, صلاحيات (مسجلة + seeded), DTOs, Requests, Actions, controllers, Resource, route file, pages + form, اختبار لكل controller (يولّدها `make:feature`).
  2. الاختبارات مفروضة (~90 مع ميزة مولدة): StructureTest (مجلد لكل model، controllers invokable، تسمية، actions تمتد من base بلا HTTP، كل `catch` يسجل، صفحات اللوحة تستخدم AdminLink، فورمات `useAdminForm`+`noValidate`+`rules`+النجمة، ملفات عبر trait/helper فقط، تواريخ عبر helper فقط، validation-API، GuestSeoTest للموقع العام كله) + PermissionCoverageTest (كل route لها `can:` مسجلة + `auth` + `admin`، والكتابات `idempotent`). **سجّل الصلاحية قبل إضافة الـ route.**
  3. بوابة الجودة قبل الإنهاء: `composer check` = Pint (يكتب إصلاحات → راجع الـ diff) + Larastan level 6 + tests + `tsc` + ESLint. اختبارات على SQLite in-memory (مش الـ dev DB). git pre-commit hook يشغّل format + architecture tests + ESLint (0 warnings) + `tsc` (يتفعّل مرة لكل clone).
  4. Vite يبني في `public/bundle` (لا `build`)؛ بعد تغيير الفرونت `npm run build`.
  5. استثناءات قديمة (Auth/Settings من starter kit) لا تنطبق على الكود الجديد.
  6. الموقع العام: تعديل مصدره + إعادة بناء SSR؛ selectors للـ inline style بالصيغتين (`display:flex` و`display: flex`).
  7. الردود للمستخدم قصيرة وتقارير النتائج صادقة (اختبار فاشل/خطوة متخطاة).
- **How it maps to iCafe**
  - "ميزة كاملة" = (entity row + migration additive + seed إضافي + permissions + form + list + trash + audit + SEO tab إن لزم + اختبار contract). مفيش generator: ابنِ `scripts/make-entity` اختياري أو اكتفِ بتعريف entity يغذي كل شيء (الأفضل: كل شيء يتولد من `entities.ts`).
  - بوابة الجودة iCafe: `npm run check` = `tsc --noEmit` + `eslint --max-warnings 0` + `npm test` (node:test/vitest على DB مؤقتة في `os.tmpdir()`، **ما تلمسش `data/icafe.db`**) + `next build` عند التغييرات الكبيرة + `check:rules` (بنية). pre-commit عبر `.githooks` أو husky.
  - `git status` الحالي فيه ملفات staged؛ لا تعمل commit/push إلا بطلب (CLAUDE.md العام).
  - Laravel-specific: Pint, Larastan, composer, Vite bundle path, Blade, SSR.
- **Acceptance test**
  1. `npm run check` موجود ويشمل tsc+eslint+tests+check:rules ويفشل لو أي واحد فشل.
  2. entity تجريبي بلا صلاحية/trash/audit يفشل `check:rules`.
  3. الاختبارات تستخدم DB مؤقتة (تأكيد: `ICAFE_DB_PATH` يشير لـ tmp وقت الاختبار).
  4. تقرير التسليم يذكر ما نُفّذ وما لم يُنفّذ.

### 52-11-claude-engineering-rules-think-before-coding.md
- **Applies?** apply (README: adapt – عملياً قواعد سلوك Claude تنطبق بالكامل؛ الأوامر Laravel فقط تتبدل).
- **Concrete requirements**
  1. **افحص قبل التغيير**: اقرأ الملفات/routes/models/migrations/Actions/tests/المكونات ذات الصلة؛ لا تفترض سلوك أمر/helper/trait مخصص — اقرأ تنفيذه؛ اتبع أعراف المشروع؛ لا تخترع متطلبات؛ اسأل سؤالاً موجزاً لو القرار مؤثر.
  2. **خطّط وقلّل**: لمهمة غير تافهة حدد السبب الجذري، الملفات، الخطة، المخاطر قبل الكتابة؛ أصلح الجذر لا العَرَض؛ أصغر تغيير كامل؛ لا refactor غير مرتبط ولا تجريد غير لازم ولا ميزات تخمينية؛ لا تعيد كتابة شغال لمجرد التفضيل؛ حافظ على الوظائف الموجودة.
  3. **أعد الاستخدام قبل الإنشاء**: ابحث عن actions/helpers/traits/components/hooks/validation/utilities؛ استخدم المولدات وأكمل مخرجاتها؛ المنطق في Actions، UI مشترك في مكونات مشتركة، التحقق في طبقاته؛ لا تكرر المنطق.
  4. **الأمان أولاً**: لا تثق بتحقق الفرونت ولا UI مخفي ولا IDs مُرسلة ولا مسارات ملفات من المستخدم؛ تفويض على السيرفر لكل عملية؛ امنع mass-assignment وIDOR وSQLi وXSS ورفع ملفات غير آمن؛ لا تكشف أسراراً/tokens/بيانات شخصية/تفاصيل exception لغير المصرّح؛ transactions للكتابات المتعددة؛ حافظ على idempotency ومنع المعالجة المكررة للدفع/المزايدات.
  5. **الأداء**: افحص N+1 والاستدعاءات الزائدة وeager loading الزائد والـ collections الكبيرة بلا pagination والحلقات المكلفة؛ pagination + أعمدة لازمة فقط؛ queues للأمور غير الحرجة (حسب §2)؛ لا تحسين مبكر ولا كاش بلا استراتيجية إبطال ولا dependencies غير لازمة؛ فكّر في أحجام وتزامن وفشل واقعي.
  6. **الاختبار**: اختبر كل تغيير سلوك (نجاح، فشل تحقق، فشل تفويض، حالات حدّية)؛ لا تعدّل/تضعف اختباراً ليمر؛ ابدأ بأضيق اختبار ثم بوابات الجودة؛ شغّل بوابة الجودة قبل إنهاء تغيير كبير أو اشرح لماذا لا؛ للفرونت: TypeScript وESLint وbuild؛ لا تدّعِ نجاح شيء لم يكتمل فعلاً؛ فشل اختبار = حقق هل بسبب التغيير أم قديم وأبلغ بصدق.
  7. **تعريف الإنجاز**: السلوك مُنفَّذ من الطرف للطرف؛ البنية والتسمية محفوظة؛ التحقق والتفويض والأخطاء واللوجات والـ audit مستوفاة؛ الاختبارات وفحوص الجودة شُغّلت؛ لا ملفات/إعدادات/dependencies أو بنى موقع عام غير مرتبطة تغيّرت؛ الرد النهائي يسرد التغييرات والملفات المهمة والفحوص والقيود المتبقية.
  8. قاعدة عامة: الصحة والأمان وقابلية الصيانة واتساق المعمارية قبل السرعة وتوليد الكود الزائد؛ دقيق، محافظ، صادق في نتائج التحقق.
- **How it maps to iCafe**
  - تنطبق على سلوك Claude/أي مطور في المشروع كما هي. IDOR في iCafe: كل SA تتحقق إن `id` ينتمي للـ entity والمستخدم مسموح له (لا `getRow(e,id)` بلا تحقق صلاحية). SQLi: `col()` في `crud.ts` يفلتر أسماء الأعمدة (regex) والقيم prepared — حافظ على ده. XSS: markdown في `src/lib/markdown.ts` لازم يعقّم HTML. mass-assignment: اكتب فقط الحقول المعرّفة في `entity.fields`. Idempotency: طلبات الطلبات/checkout (`cart`, orders) تحتاج `_idempotency_key`. AGENTS.md: اقرأ `node_modules/next/dist/docs/` قبل أي كود Next. قاعدة عدم الحذف (CLAUDE.md العام) تعلو.
  - Laravel-specific: `composer check`, Actions كإشارة مرجعية، N+1 (Eloquent) → في iCafe = استعلامات better-sqlite3 داخل حلقات.
- **Acceptance test**
  1. كل PR/تسليم فيه قسم "ما تغيّر / الفحوص / القيود".
  2. اختبار IDOR: editor يجرب `/e/products/<id>/edit` لسجل في entity ما له صلاحيته = 403/404.
  3. grep: لا SQL بدمج نصوص من الطلب خارج `col()` المفلتر.
  4. `npm run check` شُغّل وسجّلت نتيجته الحقيقية.

### 53-12-safety-rails-project-specific-complements-11.md
- **Applies?** adapt (README: لا أوامر مدمرة على البيانات).
- **Concrete requirements**
  1. **تحليل الأثر**: قبل تغيير قطعة مشتركة (Action base, `ManagesFiles`, helpers, `useAdminForm`/`AdminLink`, registry الصلاحيات, middleware, Resources, `pages.json`, `chrome.jsx`) — grep كل المستخدمين وسمِّ الطبقات المتأثرة (routes, صلاحيات+seeder, ملفات اللغة, اختبارات, الواجهتين).
  2. **قاعدة البيانات**: dev DB بيانات حقيقية. ممنوع `migrate:fresh|refresh|reset`, `db:wipe`, seeders غير idempotent, `TRUNCATE/DROP/DELETE` جماعي بلا موافقة صريحة. Migrations إضافية وآمنة للإنتاج: أعمدة جديدة nullable/لها default؛ حذف/إعادة تسمية عمود/جدول = خطوة منفصلة موافق عليها بعد توقف الكود عن استخدامه؛ لا تغيير بيانات داخل schema migrations إلا بطلب؛ `down()` حقيقي.
  3. **Git**: شجرة العمل قد تحمل شغل المستخدم — لا `reset --hard`, `checkout --`, `clean`, `stash drop`, force-push, rebase/amend لـ commits منشورة، ولا commit/push إلا بطلب. ملفات runtime (logs/cache/sessions) لا تُضاف.
  4. **المولدات مصدر الحقيقة**: لو مخرجات `make:*` تخالف قاعدة، أصلح المولّد **و**اختباره ثم أعد التوليد؛ لا ترقيع نفس العيب في كل شريحة. بعد تغيير مولّد شغّل `check:generator` (ينشئ نموذجاً بكل أنواع الحقول في نسخة مؤقتة ويشغّل كل الفحوص، لا يلمس الشجرة ولا الـ DB).
  5. **إصلاح bug** = اختبار انحدار يفشل قبل الإصلاح؛ تغيير صلاحية/قاعدة تحقق/مسار ملف/مال/مزايدة يضيف حالة الممنوع/غير الصالح.
  6. **كتابات الإنتاج** (دفع/مزايدة/تسوية): `TransactionalAction`، قفل الصف (`lockForUpdate`) عند سباق، idempotent (`_idempotency_key`/`UniqueQueuedAction`)، ونداءات API خارجية في طابور بـ timeout وretry وليس داخل transaction.
  7. **الواجهة**: لا تغيّر الـ UI إلا بطلب؛ كل نص جديد عبر `t()` في `lang/en.json` **و**`lang/ar.json`؛ CSS منطقي (`ms-/me-/ps-/pe-`, `text-start`) لـ RTL؛ أيقونات تفاعلية بـ `aria-label`؛ أي تغيير في الصفحة العامة يُعاد فحصه بالبناء + GuestSeoTest.
  8. **قبل الإنهاء**: اقرأ كل `git diff` — لا debug (`dd`, `dump`, `console.log`, `ray`)، لا كود معلّق، لا ملفات غير مرتبطة (formatters/lockfiles/runtime logs)، لا منطق مكرر، كل سلوك جديد له اختبار؛ اذكر بالضبط أي فحوص شُغّلت وأيها لا.
  9. **مفروض آلياً**: اختبار بنية يفشل لو migration يعمل drop/rename/تغيير أعمدة أو جداول أو truncate/delete بيانات إلا لو الملف يحمل `@destructive-approved: <reason>` (يُضاف فقط بعد موافقة المستخدم). ملفات runtime في gitignore.
- **How it maps to iCafe**
  - هذا يتطابق مع قاعدة المالك (CLAUDE.md العام: عدم الحذف/الاستبدال، نسخة احتياطية متحققة قبل تغيير بيانات) — `migrations.ts` فيه تعليق "Additive only" بالفعل: أضف فحصاً آلياً في `check:rules` (regex على `DROP|RENAME|DELETE FROM|TRUNCATE|ALTER TABLE .* (DROP|RENAME)` إلا مع `@destructive-approved:`). **قبل أي migration**: انسخ `data/icafe.db` لنسخة مؤرخة وتحقق منها (`PRAGMA integrity_check` + عدّ الصفوف) — نسخة بـ `better-sqlite3 .backup()`.
  - `better-sqlite3`: transactions متزامنة وWAL؛ "lockForUpdate" لا لزوم له داخل transaction واحد لعملية Node واحدة، لكن لو أكتر من instance استخدم `BEGIN IMMEDIATE`.
  - UI تحتاج `t()`: قاموس واحد `src/lib/i18n/{ar,en}.json` + فحص `check:rules` على نصوص JSX العربية/الإنجليزية الحرفية (iCafe الآن يكتب عربي حرفي في `entities.ts` — يحتاج قرار: اعتبار `entities.ts` labels هي المصدر وإضافة `label_en`).
  - Laravel-specific: artisan commands, `down()`, Pint, `composer check:generator`.
- **Acceptance test**
  1. migration تجريبي فيه `DROP COLUMN` بدون وسم → `check:rules` يفشل.
  2. قبل أول migration جديد: ملف `data/backups/icafe-YYYYMMDD-HHMM.db` موجود وتحقق صفوفه.
  3. `git diff` النهائي بلا `console.log`/كود معلّق/ملفات data/media.
  4. أي نص جديد في اللوحة له مفتاحان ar/en؛ والـ CSS يستخدم خصائص logical (`ms-`/`me-`).

### 54-13-admin-language-layout-ar-en.md
- **Applies?** adapt (README: القرار الأخير: الإطار لا يتقلب — ADMIN-RULES §6 يقرر "السايدبار شمال دايماً").
- **Concrete requirements**
  1. **إطار اللوحة لا يتقلب**: حتى بالعربي السايدبار على اليسار والصفحة على اليمين. wrapper حول الإطار `dir="ltr"` وبس محتوى السايدبار والصفحة (`AppContent`) ياخدوا `dir={dir}` (من `useLocale()`) → النص RTL والتخطيط ثابت. ممنوع إزالة الـ wrapper أو عكس التخطيط أو نقل السايدبار `side="right"`؛ استخدم CSS منطقي (`ms-/me-/text-start`) داخل الصفحات فقط. اختبار بنية يفحص الـ wrapper.
  2. **كل ما تعرضه اللوحة مترجم للعربي**: كل نص ظاهر عبر `t('English text')`: نص JSX و`label/title/placeholder/aria-label/alt/description` و`window.confirm` وعناوين breadcrumb والسايدبار (تُترجم وقت العرض فتبقى literal إنجليزي) وtoasts. رسائل السيرفر `__('English text')`. كل مفتاح موجود في `lang/en.json` **و**`lang/ar.json`، والقيمة العربية عربية فعلاً. أسماء الحقول/نصوص التحقق في `lang/{en,ar}/validation.php`. لا إنجليزي في ملف العربي إلا أسماء العلامات والقيم المثال (allow-list في الاختبار).
  3. المولّد يغلّف مخرجاته بـ `t()` ويضيف المفاتيح للملفين (العربي = placeholder إنجليزي) وتترجمها يدوياً بعدها. الاختبار يفشل على: literal غير مترجم، مفتاح ناقص، قيمة إنجليزية في ar، أو `__('…')` بلا مدخل عربي.
  4. (ADMIN-RULES §6) عربي وإنجليزي كاملين؛ المبدّل AR/EN في الشريط العلوي (المختار مملي كحلي)؛ (§15) تغيير اللغة ما يمسح نسخ الجداول (نسخة لكل لغة).
- **How it maps to iCafe**
  - الحالي: نصوص عربية حرفية في الكود (`label: "صفحة"`) → الدارج في iCafe عربي أولاً. المطلوب: لوحة ثنائية اللغة: قاموس `src/lib/i18n/` + `useT()` للـ client و`t()` للـ server components؛ cookie لغة اللوحة؛ `<html lang dir>` للمحتوى؛ الـ layout: `<div dir="ltr" class="flex">` + sidebar + `<main dir={dir}>`. افحص `(panel)/layout.tsx` الحالي (آخر commit: "Dashboard: Hugo/Remote-style frame") للتأكد إنه ما بيعكسش.
  - الـ labels في `entities.ts` (`label`, `plural`, `group`, `hint`) تحتاج `label_en` أو مفاتيح قاموس، وكذلك `admin-nav.ts`.
  - Laravel-specific: `lang/*.json` + `__()`، Inertia shared translations، SetAdminLocale middleware.
- **Acceptance test**
  1. بالعربي: السايدبار يظل على اليسار؛ النصوص RTL؛ لا scroll أفقي.
  2. تبديل اللغة: كل نص ظاهر (breadcrumb، sidebar، placeholder، confirm، toast، أخطاء) يتغير؛ لا إنجليزي متبقي في ar (سكريبت يقارن مفاتيح الملفين وقيم ar بلا أحرف لاتينية إلا allow-list).
  3. grep لـ `side="right"` = صفر.
  4. تبديل اللغة لا يفرّغ نسخة الجدول المحلية.

### 55-14-dashboard-look-colours-and-tables-same.md
- **Applies?** adapt (README: ألوان وجداول موحدة بألوان HUGO؛ ADMIN-RULES §6 و§8 تفاصيل الأبعاد؛ آخر commit في iCafe طبّق الإطار).
- **Concrete requirements**
  1. **الألوان** معرّفة مرة واحدة في ملف CSS الأدمن: primary كحلي (`--primary`، السايدبار)، secondary سماوي، accent كهرماني (`brand-primary|secondary|accent` + `-dark/-light`) + tokens shadcn. ممنوع hex/rgb/hsl في TSX الأدمن؛ لإعادة التلوين غيّر ملف CSS فقط. (ADMIN-RULES §6: ألوان المصدر `#0f2b5b` `#0ea5e9` `#f59e0b` ليست ألوان الموقع المستهدف؛ اللوجو لوجو المشروع.)
  2. **الثيم الافتراضي فاتح** (`DEFAULT_APPEARANCE`) حتى لو المتصفح/OS غامق؛ غامق/system بعد اختيار المستخدم فقط (localStorage). ممنوع الافتراضي `system`. (§19: `theme:'all'` والزر في الهيدر يثبّت الاختيار في كوكي؛ نص جديد يتجرب في الغامق.)
  3. **أزرار/شارات**: `btn-view` سماوي، `btn-edit` كهرماني، `btn-delete` أحمر على `<Button>` outline؛ `badge-active|published|confirmed|completed` سماوي، `badge-draft|pending` كهرماني، `badge-inactive`، `badge-cancelled` أحمر.
  4. **لا روابط starter-kit في التنقل أبداً** (Repository/Documentation) ولا روابط خارجية/demo؛ footer السايدبار = قائمة المستخدم فقط.
  5. **القيمة المترجمة = عمود واحد** (عربي + إنجليزي في نفس الخلية): `<BilingualCell ar en>` تحت `<Th sort={col('x_ar','x_en')}>`؛ لغة اللوحة الحالية = السطر الكبير الغامق والأخرى صغيرة خافتة تحته. كل لغة **حتى 3 أسطر**؛ لو أطول يظهر «عرض المزيد» وكل ضغطة تكشف 3 أسطر إضافية (6, 9…)؛ لما يظهر كله يصير «عرض أقل» (يرجع 3). الخلية `max-w-md` وتلتف (`break-words`) وتحتفظ بـ `lang/dir` لكل سطر. ممنوع عمودين `Title (Arabic)/(English)`.
  6. **الجداول**: كل list بمكونات `data-table` (`TableCard` rounded-3xl › `DataTable` › `Tr head/Th/Tr/Td`, `RowActions`+`ActionButton kind=view|edit`, `EmptyRow`, `Pagination`)؛ ممنوع `<table>` يدوي؛ `end` على الخلية لمحاذاة النهاية حسب اتجاه اللغة.
  7. **كل عمود يرتّب + كل جدول يعرض `Updated`**: كل رأس عمود بيانات `<Th sort="col">` (ضغطة 1 تصاعدي، 2 تنازلي، 3 رجوع للأحدث أولاً، سهم + `aria-sort`؛ رأس الأزرار الفاضي فقط غير قابل)؛ عمود **Updated** (`updated_at`، وفي quick view) جنب Created. الترتيب: في المتصفح بعد جاهزية النسخة المحلية (أرقام رقمياً، نص بـ collation اللغة، الفارغ أخيراً، التعادل الأحدث أولاً) وعلى السيرفر قبلها (`?sort=&dir=` يقبل أعمدة حقيقية فقط).
  8. **Quick view — أول خلية في كل صف** (`#`/id) تفتح popup بالبيانات: مبدّل لغة (أيقونة Languages: عربي / إنجليزي / الاتنين) للحقول `{label, ar, en}` وتظهر أيقونة اللغات جنب label أي قيمة قابلة للترجمة، حقول عادية `{label, value}`، أول صورة في `image`، وكل عمود يحتاجه المستخدم في `fields`. (ADMIN-RULES §8: رقم السجل في زر سماوي مع أيقونة عين.)
  9. **مبدّل Rows | Items ظاهر على كل أحجام الشاشة** (ممنوع إخفاؤه بـ breakpoint)، وكل ما تحت الجدول **سطر واحد**: rows per page + الإجمالي + روابط الصفحات + شريط الأدوات (Rows|Items، عدد الكروت في السطر، Columns) من `<DataTable meta>` (يلتف فقط على الموبايل الضيق)؛ ليس فوق الجدول ولا `<Pagination>` منفصل. *Rows* = جدول، *Items* = كل صف كارت (`label: value` والأزرار تحت)؛ في Items يختار **1/2/3/4 كروت في السطر** (الموبايل حد أقصى 2). الافتراضي: rows + 3 للديسكتوب، cards + 1 للموبايل. **كل اختيار (rows/items، per line، الأعمدة المرئية، الفلاتر ظاهرة/مخفية) يُحفظ في `localStorage` لكل صفحة ولا ينتهي** — ليس جزءاً من كاش الصفحات. كل عمود بيانات له `<Th>` label (يصير label الكارت).
  10. **الموبايل**: زر السايدبار كبير بحدّ قوس قزح متحرك ونبض (`sidebar-trigger-attention` على `<SidebarTrigger>` في الهيدر) — ممنوع إزالته أو تصغيره؛ اختبار يفرضه.
  11. **النص لا يخرج من صندوقه أبداً**: أي نص طوله مجهول (عناوين، URLs، أسماء، عربي+إنجليزي) داخل حاوية أجدادها flex/grid فيهم `min-w-0` ويلتف (`break-words`) أو يُقص `truncate` + `min-w-0` + `title`؛ اختبر بقيمة 120 حرفاً على عرض موبايل باللغتين.
  12. مشاكل التخطيط وحلولها في `docs/UI-RULES.md` (مثلاً حاوية صفحة flex تحتاج `min-w-0` ليتمرر الجدول داخل wrapper بدل الخروج في العربي)؛ يُضاف سطر عند كل إصلاح UI.
  13. (ADMIN-RULES §8 قيم الإطار) خلفية كحلية كاملة + المحتوى كارت أبيض: هامش `.5rem` (لا هامش ناحية السايدبار)، زوايا `.75rem`، ظل خفيف؛ السايدبار `16rem` ديسكتوب / `18rem` موبايل / `3rem` أيقونات؛ رأس السايدبار لوجو أبيض ارتفاع `2.5rem` (أيقونة `1.5rem` مطوي) وتحته عنوان صغير؛ الشريط العلوي `4rem` بحد سفلي (بداية: زر السايدبار + breadcrumb؛ نهاية: إشعارات + ثيم + مبدل AR/EN)؛ الخط `Instrument Sans` self-hosted ثم خط النظام؛ `--radius:.625rem`، أزرار `rounded-md` بارتفاع `2.5rem` (الصغير `2.25rem`)، كروت `rounded-3xl`؛ كارت الأقسام حشو `1.25rem` وأيقونة في مربع `2.25rem` رمادي زواياه `.75rem`؛ رأس القائمة: العنوان بداية، «جديد» كحلي + «سلة المحذوفات» بإطار نهاية؛ كارت الفلاتر «التصفية» + عدد السجلات + زر إخفاء، 4 حقول في الصف؛ scrollbar رفيع `6px`؛ كارت الدخول عرض أقصى `28rem` وخط علوي كهرماني `4px`. (§6 مساحة: حقول قصيرة جنب بعض شبكة بعرض أدنى `280px`، والعريضة فقط تاخد السطر، موبايل عمود واحد.)
- **How it maps to iCafe**
  - `src/styles/` موجود: ضع tokens اللوحة في ملف CSS واحد لنطاق `(admin)`. `src/components/admin/`: `DataTable`, `TableCard`, `BilingualCell`, `QuickView`, `ColumnsMenu`, `ViewSwitch` (Rows|Items)، و`usePersistentState('admin.table.view:{path}')`.
  - جداول iCafe ثنائية اللغة؟ حالياً الحقول عربية غالباً؛ طبّق BilingualCell على أي زوج `x_ar/x_en` (اعتمد تسمية الأعمدة عند إضافة الإنجليزي).
  - Laravel/Inertia-specific: `route()`, `meta` Inertia pagination، starter-kit footer links (لا ينطبق إلا كحظر روابط خارجية في `admin-nav.ts`).
  - ملحوظة تعارض: المصدر يقول الثيم الافتراضي فاتح، وiCafe آخر commit: "light/dark theme" — تأكد إن الافتراضي فاتح.
- **Acceptance test**
  1. لقطات 412px و1350px بالعربي والإنجليزي لكل list: لا overflow أفقي، المبدّل Rows|Items ظاهر، شريط واحد تحت الجدول، زر السايدبار متحرك على الموبايل.
  2. نص 120 حرف في خلية لا يخرج؛ BilingualCell يقص عند 3 أسطر و«عرض المزيد» يكشف +3.
  3. كل `<Th>` له `aria-sort` ويرتّب 3 حالات؛ عمود Updated موجود في list وquick view.
  4. تغيير rows/items وعدد الكروت والأعمدة يبقى بعد إعادة التحميل.
  5. grep: لا hex في `components/admin`؛ لا `<table` خارج data-table؛ الثيم الافتراضي فاتح بمتصفح غامق.

### 57-16-create-edit-forms-and-the-delete.md
- **Applies?** adapt (README: فورم الإنشاء/التعديل وزر الحذف).
- **Concrete requirements**
  1. الفورمات page-width (لا `max-w-*` ضيق): `<Heading title description>` في الصفحة (`w-full space-y-6 p-6`)، ثم `<FormGrid>` من `<FormCard title>` (rounded-3xl؛ كارت عربي + كارت إنجليزي جنب بعض، كارت Details، كارت Media/الصفحة العامة؛ `<FieldRow>` لحقلين قصيرين)، ثم `<StickyFormBar>` تحت فيه `<SubmitButton>` + **Save and stay** (outline، `type="button"`) + Cancel (`AdminLink` outline). مدخلات العربي `dir="rtl"` والإنجليزي `dir="ltr"`. كل صفحة فورمها وقواعدها (create/edit لا يتشاركان ولا يستوردان من بعض).
  2. **التعديل يؤكد التغييرات قبل الحفظ**: كل حقل متغير يعرض قيمته القديمة + Reset، والحفظ (Save changes وSave and stay) **لا يرسل شيئاً لو فيه تغيير**: popup (`changes-dialog`) يسرد **كل** تغيير قديم → جديد ولكل واحد **Reset** (يختفي من القائمة)، وبس **Confirm and save** يرسل؛ Cancel يترك الفورم كما كُتب. تحقق الفرونت أولاً (لا popup على بيانات غير صالحة)؛ لا تغيير = لا popup. يتم مرة واحدة في `useAdminForm` (`pendingChanges/confirmChanges/cancelChanges`).
  3. **ممنوع تفريغ الفورم بـ `setData({…})`** (الصيغة الكائنية تستبدل كل البيانات): استخدم `setData(d=>({...d,…}))` أو `setData('field',v)`؛ `useAdminForm.setData` يدمج الكائنات.
  4. **كل صف جدول فيه زر Delete، وضغطه يفتح اختياراً لا حذفاً فورياً** (بجانب View/Edit داخل `<Can permission="{models}.delete">`): `DeleteRowButton` بـ `url`, `forceUrl`, `forcePermission="{models}.force_delete"`, `name`. الحوار: **Move to trash** (soft delete، يقول إنه قابل للاسترجاع من صفحة السلة) أو **Delete permanently** (يظهر فقط لمن لديه `{models}.force_delete`): خطوة ثانية بتحذير أحمر («يحذف السجل والسجلات التابعة له وملفاته نهائياً»)، خانة **I understand this cannot be undone**، ثم **Yes, delete permanently**. Cancel يقفل. `stay=1` يرجع لنفس القائمة (الفلاتر/الترتيب/الصفحة محفوظة) والنسخة المحلية تُسقط الصف فوراً. صفحة show لها نفس زر الحذف.
  5. Delete = زر outline بأيقونة سلة `btn-delete gap-1.5` (`Trash2 h-3.5 w-3.5`) — ليس `variant="destructive"` صلباً.
  6. (ADMIN-RULES §5 و§14) «حفظ والبقاء» ولا يفضّي الفورم؛ العمود الجانبي في صفحة التعديل (آخر تعديل بواسطة، الحالة…) يتقفل ويتفتح بزرار ويتذكر لكل جدول؛ لو قفل الفورم ياخد العرض كله؛ حقل فيه خطأ يظل ظاهراً. (من 63: Save and stay = `?stay=1`: update يرجع لنفس edit، create يفتح edit للسجل الجديد؛ بعد stay-save يُنسى الملف المختار.)
- **How it maps to iCafe**
  - Generic form renderer في `src/components/admin/form/` يقرأ `entity.fields` (بدل صفحات form لكل entity): بطاقات ثنائية اللغة، تبويبات (§17 `?tab=`)، StickyFormBar، ChangesDialog في `useAdminForm`. SA للحفظ تأخذ `intent=save|stay`.
  - SA `trashRow` (soft) و`forceDeleteRow` (صلاحية منفصلة، يتحقق من تأكيد في الـ payload، يحذف التابعين والملفات في transaction). **قاعدة المالك: ما تحذفش من غير إذن** → الحذف النهائي دائماً خلف تأكيد صريح + صلاحية؛ لا حذف نهائي تلقائي أبداً. موجود `(panel)/trash`.
  - Laravel/Inertia-specific: `route('admin.{models}.delete')`, `back()`, Inertia `setData`.
- **Acceptance test**
  1. عدّل حقلين واضغط حفظ: يظهر popup بالتغييرين قديم→جديد، Reset لأحدهما يخرجه، «تأكيد وحفظ» يرسل الباقي فقط؛ بلا تغيير = إرسال مباشر/لا popup.
  2. زر Delete في صف يفتح اختياراً (سلة/نهائي)، النهائي غير ظاهر لـ editor وتحتاج خانة «فاهم» قبل الزر.
  3. «Save and stay» في create يفتح edit للجديد؛ في edit يبقى مع بيانات محفوظة.
  4. الفورم لا يفضى بعد حفظ ولا بعد خطأ.
  5. العمود الجانبي يقفل ويتذكر حالته.

### 58-18-search-part-of-every-table-s.md
- **Applies?** adapt (README: بحث بالاسم وتاريخ الإضافة).
- **Concrete requirements**
  1. البحث **جزء من شريط الفلاتر** (مكوّن واحد وكارت واحد): `<FilterBar filters total/>` يعرض دايماً في الأعلى (حتى على الموبايل وحين الفلاتر مخفية) صندوق **اسم** + نطاق تاريخ **created from / to**.
  2. صندوق الاسم = نفس مربع الاقتراح الفازي (`FuzzySelect`): يعرض الأسماء الموجودة بلغتين (تسامح مع الأخطاء)؛ **أول اقتراح «Search for “ما كتبت”»** (كل سجل يحتوي النص)، الباقي أسماء مطابقة. التواريخ تُطبق عند الاختيار؛ × يمسح حقلاً؛ **Clear all** يمسح البحث والفلاتر؛ **لا زر Search/Reset** — لا شيء يُطبق بإيماءة غير إيماءة الفلاتر.
  3. على السيرفر: `?search=&created_from=&created_to=`، حجم الصفحة محفوظ.
  4. الباك: الـ List controller يمرّر أعمدة الاسم لنفس الكائن (`ListFilters::for(Model, [...], searchColumns:['title','title_en'])`)؛ المحرك `ListSearch`. أعمدة الاسم = حقول title/name للـ model، **اللغتين** للزوج ثنائي اللغة؛ أسماء الأعمدة من الـ controller لا من الطلب؛ `%` و`_` حرفية؛ التواريخ/المصفوفات غير الصالحة تُتجاهل. تواريخ الإنشاء = **أيام المنطقة الزمنية المعروضة** محوّلة لنطاق UTC الذي تغطيه.
  5. اختبار بنية يفرض بحثاً لكل list؛ اختبار list يفحص بحث الاسم (أي لغة) ونطاق التاريخ والمدخلات السيئة.
- **How it maps to iCafe**
  - `entities.ts` فيه `searchable: [...]` بالفعل (title, slug, body…) و`src/lib/search.ts` + `src/app/(admin)/ibusinessc/api/search` موجودين: وسّع `listRows` لتدعم `search/created_from/created_to` بـ `LIKE ? ESCAPE '\'` بعد escape لـ `%` `_` `\`، وتواريخ بتحويل يوم المنطقة الزمنية → [start,end) UTC. بحث فازي في المتصفح `src/lib/fuzzy.ts` (توحيد ألف/ياء/تاء مربوطة/تشكيل، تسامح 1–2 خطأ، ↑↓ Enter Esc).
  - Laravel-specific: `ListFilters`, `ListSearch`.
  - ملحوظة: غير «الباحثان» الخاصان بالصفحة الأولى (قاعدة المالك العامة) — هذه بحث داخل الجدول.
- **Acceptance test**
  1. كتابة كلمة عربية تلاقي سجلاً اسمه الإنجليزي فقط، والعكس.
  2. نص فيه `%` أو `_` يبحث عنه حرفياً.
  3. نطاق تواريخ يشمل سجلاً أنشئ 23:30 بتوقيت المنطقة (لكن يوم آخر في UTC).
  4. لا زر بحث؛ Clear all يمسح كل شيء.

### 61-16-table-filters-every-table-fuzzy-search.md
- **Applies?** adapt (README: فلاتر لكل جدول؛ ADMIN-RULES §6؛ + source-extra filter-box-per-column/filter-reveals-hidden-column/filters-must-work).
- **Concrete requirements**
  1. كل جدول له `<FilterBar>` فوق `<TableCard>`. «Add filter» يسرد الفلاتر؛ الاختيار يضيف صندوق بحث بداخله مع قائمة اقتراح فازي تحته؛ اختيار اقتراح يفلتر (`?filter[column]=value`)؛ chips مطبقة قابلة للإزالة/المسح.
  2. **البحث الفازي في المتصفح** (`lib/fuzzy.ts`, `<FuzzySelect>`): تجاهل الحالة والتشكيل، توحيد الألف/الياء/التاء المربوطة/الحركات، subsequence وتسامح 1–2 خطأ، ↑ ↓ Enter Esc. قيم الفلتر تأتي مع الصفحة → الكتابة **لا تنادي السيرفر أبداً**.
  3. **بلا حمل إضافي**: قيم كل فلتر تُبنى مرة (استعلام `distinct` واحد لكل فلتر، حد أقصى **500**، كاش **ساعة**؛ تُمسح عند حفظ/حذف صف)؛ صفحات الفلتر prefetch عند hover الاقتراح في كاش ساعة (tag = model) فتكرار الفلتر بلا طلب. العمود ثنائي اللغة = **فلتر واحد** يبحث بالعربي والإنجليزي (`'alt'=>'city_en'`).
  4. **ديسكتوب: كل مدخلات الفلاتر ظاهرة معاً** (شبكة، صندوق بحث بعنوان لكل فلتر، القيمة المطبقة داخله مع × للمسح) + زر **Hide filters / Show filters** يخفي **كل** المدخلات (بحث الاسم + from/to + فلاتر الأعمدة)؛ حين تخفى كل قيمة مطبقة تبقى **chip قابل للإزالة** (يرى المستخدم دايماً بماذا الجدول مفلتر)؛ لا يبقى شيء متعلق بالفلتر على الشاشة خارج المبدّل. **فتح/غلق يُحفظ لكل جدول** (`usePersistentState('admin.filters.open:{path}')`) ويُستعاد. الموبايل: تدفق «Add filter» المدمج. أي تفضيل عرض آخر للجدول يُحفظ بنفس الطريقة، لا يُمسح بإعادة تحميل، وليس جزءاً من كاش الصفحات.
  5. **لا مدخلين لنفس الشيء**: عمود يبحثه صندوق الاسم (`searchColumns`) لا يُعرض كفلتر عمود؛ الباك يسقط أي تعريف `column/alt` ضمن `searchColumns`.
  6. **hover/focus على أي مدخل فلتر → حدّ أحمر لعموده** في الجدول (`--destructive` + تظليل خفيف، من الرأس لآخر صف): فلتر عمود، صندوق الاسم (`searchColumns`)، تواريخ created (`created_at`)، chip «Add filter» المعلّق. مبني في `FilterBar` + `lib/column-highlight.ts` (`columnHighlightProps(columns)`, كلاسات `col-hl*`)؛ كل `<Th sort>` يحمل `data-sort`؛ بلا نسخة لكل جدول. **لو العمود مخفي** (قائمة Columns أو عرض Items) تظهر ملاحظة حمرا **«Hidden column» / «عمود مخفي»** فوق الجدول وقت hover/focus.
  7. **عدّاد السجلات دايماً**: كل اقتراح عليه badge بعدد السجلات التي سيعطيها مع باقي الفلاتر النشطة، والشريط يعرض **إجمالي** النتيجة (`total={meta.total}`). العدّادات من نفس استعلام `ListFilters` المخزّن (`group by`+`count(*)` مفتاحه الفلاتر الأخرى النشطة، يُمسح عند تغيير صف) — لا طلبات إضافية.
  8. **اللغتان في كل اقتراح**: القيمة ثنائية اللغة تعرض الاسم بلغة اللوحة أولاً واللغة الأخرى صغيرة تحتها، والاقتراحات تطابق باللغتين (عربي يجد اسماً إنجليزياً والعكس)؛ أي فلتر جديد على حقل ثنائي اللغة يمرر `alt`.
  9. الباك: `ListFilters::for(Model,[key=>[label,column,alt?]])` — `apply()` يلمس أعمدة التعريفات فقط (لا من الطلب)، قيم غير معروفة/مصفوفات/طويلة جداً تُتجاهل. اختبار الاتنين؛ جدول بلا FilterBar يفشل البنية.
  10. (README/ADMIN-RULES §17 `no-seo-filters`) عمود `seo:true` بلا فلتر ولا عدّاد؛ (filters-must-work) كل فلتر يتختبر.
- **How it maps to iCafe**
  - تعريف فلاتر لكل entity في `entities.ts` (`filters: [{key,label,column,alt?}]`) → RH `GET /ibusinessc/api/filters/[entity]` يرجع القيم + العدّادات (cache بـ `Map` في الذاكرة مفتاحه entity + الفلاتر النشطة، حد 500، TTL ساعة، يُمسح عند الكتابة)؛ حتى النسخة المحلية (63) تحسب العدّادات في المتصفح. `lib/column-highlight.ts` + `data-sort` على `<Th>`.
  - Laravel-specific: `ListFilters`, `HasListFilters` trait, Inertia prefetch.
- **Acceptance test**
  1. فلتر «الفئة»: كتابة بالعربي تقترح اسماً إنجليزياً؛ لا طلب شبكة أثناء الكتابة؛ كل اقتراح فيه عدد.
  2. إخفاء الفلاتر يبقي chips بالقيم المطبقة؛ إعادة تحميل الصفحة تحافظ على الحالة.
  3. hover على فلتر → عموده بحد أحمر؛ لو العمود مخفي → رسالة «عمود مخفي».
  4. العمود الذي يبحثه صندوق الاسم لا يظهر ضمن «Add filter».
  5. قيمة فلتر غير معروفة في الـ URL تُتجاهل بلا خطأ.

### 62-17-cache-notifications-always-visible.md
- **Applies?** apply (README: «زيادة» لكن **تحديث 2026-12-01: اتنفذت** — ADMIN-RULES §15). خلاف: المصنف الأصلي في README كان "لا ينطبق" وتم تصحيحه — ملزمة.
- **Concrete requirements**
  1. **كل تحميل صفحة يعلن مصدره** بـ toast: «Loaded from the cache — no server call» أو «Loaded fresh from the server» (مع المسار). `<CacheToasts/>` مركّب مرة واحدة في layout الإطار؛ لا تنزعه ولا تضف ثانياً.
  2. "من الكاش" = كاش الصفحات (1 ساعة) في ذاكرة التبويب: الصفحة تتكاش بعد hover/press لرابطها فتفتح بلا طلب. إعادة تحميل كاملة أو URL مكتوب أو redirect الدخول أو صفحة لم تُمرّر عليها = من السيرفر ومعلنة fresh — **مرة لكل full load**، لا تتكرر في التنقل الداخلي (toast أول تحميل يُتخطى لو تنقل أعلن نفسه). أحداث الكاش تُراقب من بداية التطبيق (`startCacheLog()` في entry)، **لا من layout remount** — ممنوع إرسال إشعار من `useEffect` في layout/صفحة (سبب خطأ "always fresh").
  3. **كل submit يمسح الكاش يسرد ما اتمسح**: بعد كتابة/logout/تغيير لغة ناجح toast «N related cached pages were deleted» + مسارات الصفحات (التي حملت tag الـ model + `dashboard`، أو كلها للـ auth/settings — **لا** لتغيير اللغة فهو يفلش لا شيء: الكاش per language). كل الفلش عبر `flushPages(tags|'all')` في `lib/cache-log.ts` (يحتفظ بسجل الصفحات المخزنة)؛ **ممنوع** `router.flushAll()` / `flushByCacheTags()` في أي مكان آخر. النصوص في ملفات اللغة.
  4. ADMIN-RULES §15: كل صفحة تقول «من الكاش» أو «من السيرفر»؛ الدخول والخروج يمسحان نسخ الجداول كمان؛ كتابة جديدة بـ `fetch` لـ `/api` تمسح لوحدها؛ طلب قراءة بـ POST يضاف لقائمة `READS`.
  5. (README: لا إشعارات إيميل؛ هذه توست واجهة فقط.)
- **How it maps to iCafe**
  - Next 16 ما عنده Inertia prefetch cache؛ احسب "من الكاش" من: `performance.getEntriesByType('navigation')`/`router` events + سجل prefetch خاص: `src/lib/cache-log.ts` يسجل `prefetched[path]=time` عند prefetch في `AdminLink`، وعند التنقل الداخلي لمسار موجود في السجل (<1h) = «من الكاش». `flushPages(tags)` = `router.refresh()` + مسح السجل + toast. **اقرأ docs Next 16 عن client router cache وstaleTimes قبل التنفيذ**؛ واحتمال الاكتفاء بـ `revalidatePath/Tag` على السيرفر + سجل صفحات في client.
  - `<CacheToasts/>` في `(panel)/layout.tsx` (موجود layout لا يعيد mount بين صفحات اللوحة — تحقق أنه client wrapper مرة واحدة)؛ `startCacheLog()` في client entry/`instrumentation-client.ts`.
  - Laravel/Inertia-specific: `router.flushAll`, `flushByCacheTags`, Inertia prefetch cache.
- **Acceptance test**
  1. فتح صفحة بعد hover عليها: toast «من الكاش»؛ بدونها: «من السيرفر»؛ والتنقل الداخلي لا يكرر toast الـ full load.
  2. حفظ سجل: toast «تم مسح N صفحة مخزنة» + المسارات.
  3. تغيير اللغة: لا toast مسح.
  4. grep: `flushAll|flushByCacheTags|router.refresh` خارج `cache-log.ts` = صفر (إلا النسخة المحوّلة)؛ `<CacheToasts` مرة واحدة.

### 63-19-table-data-cache-preload-in-the.md
- **Applies?** apply (README: «زيادة» لكن تحديث 2026-12-01: اتنفذت، ADMIN-RULES §15). الملف يحوي كمان: Save and stay، SEO tab، SEO image، روابط الملفات النسبية، الجداول الضخمة.
- **Concrete requirements**
  1. **كل جدول لوحة** يحمّل كامل بياناته (صفوف + بيانات مرتبطة + صور) **في الخلفية على دفعات صغيرة** (طلب واحد في كل مرة، أبداً مكالمة ضخمة) بعد فتح/تمرير الصفحة؛ بعد الانتهاء: **الفلاتر والبحث والـ pagination والترتيب تعمل على النسخة المحمّلة لا السيرفر**.
  2. "Cache" = المتصفح (IndexedDB/localStorage/كاش الصور) **ليس كاش سيرفر**. تنتهي بعد **يوم** (ثم تُعاد العملية)، وتُمسح عند logout وتغيير الدور/الصلاحيات. (ADMIN-RULES §15: نسخة لكل مستخدم + صلاحيات + لغة؛ الصور 3 في المرة؛ فتح تاني = النسخة فوراً ويطلب **المتغير فقط** `/api/sync/:collection?since=`؛ زر «تحديث البيانات» وسطر المصدر؛ جدول فوق **30,000** صف لا يخزن.)
  3. **الكتابات للسيرفر كالعادة**؛ بعد create/update يُجلب **ذلك السجل فقط** ويُدمج في النسخة المحلية (الحذف يزيله) — لا إعادة تنزيل كل شيء لتغيير واحد.
  4. نفس صلاحية القائمة (`{models}.list`) تحمي endpoint الدفعات؛ الصفوف Resources.
  5. التنفيذ: `GET /admin/{models}/sync?after=&limit=` (`{models}.sync` صلاحية قياسية لـ viewer/editor/admin مثل list)؛ دفعات **200**، سقف **500**، مؤشر `after`، كل صف = Resource القائمة + `created_day`؛ `table-store.ts` (IndexedDB، انتهاء يوم، لكل مستخدم+صلاحيات+شكل الصف)؛ `useLocalTable` + `TableQueryProvider`: أول صفحة سيرفر → تنزيل خلفية عند أول scroll/**4 ثواني**، دفعة واحدة، توقف **700ms**، فقط والتبويب ظاهر، قابل للاستئناف → فلترة/بحث/ترتيب/pagination محلية عبر `table-query.ts` بنفس نتائج `ListFilters/ListSearch`؛ `table-images.ts` يسخّن كاش الصور 3 في المرة؛ `useSyncRecord(model,row)` في show/edit يدمج السجل المحفوظ؛ `useAdminForm` يزيل المحذوف؛ logout يمسح كل النسخ؛ `<TableSyncStatus>` يعرض التقدم + **Refresh data**. قبل اكتمال التنزيل القائمة تعمل من السيرفر كالمعتاد. تغييرات الآخرين تظهر بعد انتهاء اليوم أو Refresh.
  6. **show وedit يفتحان فوراً من البيانات المحمّلة**: الصف الموجود في المتصفح يفتح صفحة السجل فوراً (Inertia instant visit)، والطلب الحقيقي في الخلفية يستبدل props. قواعد: (1) props الفوريّة تشمل الـ shared props وإلا ينهار الـ layout؛ (2) الصفحات تتحمل غياب props إضافية؛ (3) النسخة قد تكون عمرها يوم فـ `useAdminForm` يعيد المزامنة: لما بيانات السيرفر تحل محل الفورية تُحدّث «القيم القديمة» و**لو المستخدم لم يلمس الفورم تُحدّث الحقول** (لا تكتب فوق ما كتبه)؛ (4) السيرفر يظل السلطة والرد الحقيقي يكسب. ⚠️ **ADMIN-RULES §15/§20 تعدّل ذلك**: صفحات التعديل «ما بتتخزنش» وتأتي دايماً من السيرفر؛ الفتح الفوري = معاينة قراءة فقط من نسخة الصف (بدون أزرار تعديل) ثم صفحة التعديل الحقيقية من السيرفر؛ لو تأخرت >**6 ثوانٍ** تظهر رسالة.
  7. **Save and stay** لـ create وupdate (في الـ sticky bar): update يرجع لنفس edit، create يفتح edit للجديد؛ POST لنفس الـ route بـ `?stay=1`؛ نفس التحقق/الصلاحية/audit/idempotency؛ بعد stay-save ينسى الملف المختار؛ الفورم يأخذ `onSaveAndStay`.
  8. **تبويب SEO** في فورم create/edit **فقط للجدول اللي المستخدم طلب له SEO** (opt-in، اسأل أولاً): `seo_title` + `seo_description` اختياريان بالعربي والإنجليزي (طول العنوان **25–65**، الوصف **70–160**) وعدّاد أحرف حي؛ badge أحمر بعدد الأخطاء على التبويب؛ لـ model بصورة رئيسية أيضاً **SEO image**. (ADMIN-RULES §22 + قاعدة المالك العامة «تبويب SEO»: كل جدول صفحاته عامة يلزم له تبويب SEO مع تعبئة AI، عنوان بحث ≤58، وصف 70–160 باللغتين وتتفحص عند الحفظ؛ لموقع HUGO العنوان ≤58 لأن « | HUGO» تضاف.) صفحة عامة مرتبطة تعرض SEO الصفحة read-only داخل التبويب.
  9. **SEO image**: لو فاضية تكون **نسخة منفصلة** من الصورة الرئيسية (`copyFile()`، لا نفس المسار ولا ملف مشترك)؛ المرفوعة تكسب؛ السجل يتذكر مصدرها (`seo_cover`)؛ عند تغيير الصورة الرئيسية لاحقاً **لا تتغير صورة SEO تلقائياً** — يظهر سؤال «استخدم الصورة الجديدة لـ SEO؟» (`use_cover` أو `keep` يوقف السؤال) عند الحفظ (`SyncAuctionSeoImageAction` + `seo_image_outdated`).
  10. **روابط الملفات root-relative** (`/storage/…`، `FILES_URL` افتراضي `/storage`) لتعمل على أي host:port؛ لا تُبنى من APP_URL؛ URL مطلق فقط حيث لازم (إيميل/CDN). اختبار انحدار.
  11. **الجداول الضخمة**: أكتر من `MAX_LOCAL_ROWS` = **30,000** لا تُنزّل؛ تعمل من السيرفر (بحث/فلاتر/ترتيب/صفحات)؛ ما يحتاج النسخة المحلية (بحث لكل عمود، فلتر بعدّاد) غير متاح؛ تصدير Excel يقرأ دفعات `/sync` عند الضغط. (قياس المصدر: ~123,000 صف = ~620 طلب و~110MB للمتصفح/يوم.)
  12. مفروض باختبار: `test_every_table_downloads_itself_and_works_from_the_browser_copy`, `test_show_and_edit_open_instantly_from_the_local_record`, `test_create_and_update_have_save_and_stay`, `test_forms_have_the_seo_tab`.
- **How it maps to iCafe**
  - `GET /ibusinessc/api/sync/[entity]?after=&limit=` (RH، `requirePermission('{entity}.sync')`، يستثني `deleted_at IS NOT NULL`، يقص الأسرار، مؤشر `id`) + (مطلوب في ADMIN-RULES §15) `?since=` للمتغير فقط → يحتاج `updated_at` على كل جدول (migration additive) وعمود/جدول tombstones للمحذوف (أو إرجاع ids المحذوفة في الاستجابة). `src/lib/sync.ts` موجود — راجعه قبل البناء. IndexedDB wrapper `lib/table-store.ts` (مفتاح: userId+permHash+locale+entity+shapeVersion، انتهاء 24h). `use-local-table` + `table-query.ts` يعيد تنفيذ الفلتر/البحث/الترتيب بنفس نتائج السيرفر (اختبار تكافؤ). `table-images.ts` يسخّن 3 في المرة.
  - "Save and stay" و"SEO tab" و"SEO image" و"root-relative media" (`/media/up/...` موجودة بالفعل نسبية ✓) تنفّذ ضمن form renderer. `seo_*` أعمدة additive لجدول كل entity له صفحة عامة (`publicUrl` في entities.ts دليل على أن له صفحة)؛ التعبئة بالـ AI (لو مفتاح AI مضبوط) تملأ الفورم فقط من بيانات الصفحة العامة.
  - التحميل المسبق يعمل في production build (`next build && next start`) مش dev (ADMIN-RULES §15).
  - Laravel/Inertia-specific: Inertia instant visit، `ManagesFiles::copyFile`, `FILES_URL`, `make:feature --seo`.
- **Acceptance test**
  1. فتح قائمة 500+ صف: دفعات 200 بفاصل 700ms، لا طلب أثناء الفلتر/الترتيب/الصفحات بعد الاكتمال؛ إعادة الفتح تظهر النسخة فوراً وتطلب `since` فقط؛ logout يمسحها.
  2. تعديل سجل: يُحدَّث ذلك السجل فقط في النسخة (تحقق Network: لا إعادة تنزيل كاملة)؛ حذف يزيله.
  3. نتائج فلتر/بحث/ترتيب محلية = نتائج السيرفر لنفس الاستعلام (اختبار تكافؤ).
  4. جدول > 30,000 يعمل من السيرفر بدون تنزيل كامل.
  5. تبويب SEO: عنوان 70 حرف يرفض عند الحفظ بعدّاد؛ صورة SEO تنسخ من الرئيسية ولا تتغير تلقائياً.

### 64-20-soft-delete-trash-every-table-no.md
- **Applies?** apply (README: تنطبق؛ يتطابق مع قاعدة المالك العامة «سلة واحدة» وقاعدة عدم الحذف).
- **Concrete requirements**
  1. **الحذف لا يزيل صفاً**: كل model لوحة soft delete (`deleted_at` nullable). زر/controller الحذف ينقل للسلة؛ **لا يحذف ملفات السجل** (قابل للاسترجاع)؛ audit event `trashed`؛ flash «X moved to the trash.»؛ نص التأكيد «Move this X to the trash? You can restore it later.»
  2. **كل جدول له صفحة Trash** (`…/{models}/trash`، route `admin.{models}.trash`): المحذوفات، الأحدث حذفاً أولاً، قابلة للترتيب، pagination، أول خلية = quick view، ولكل صف **Restore** (audit `restored`) و**Delete forever** (يحذف الصف **وملفاته** عبر نقطة الملفات الواحدة، audit `force_deleted`، يسأل «…forever? This cannot be undone.»). **Restore** يعمل فقط على سجل **في** السلة (404 غير ذلك). الحذف النهائي ممكن من صف الجدول مباشرة (الخيار الثاني في حوار الحذف) أو من Trash — دائماً خلف صلاحيته وتأكيد «I understand».
  3. **ثلاث صلاحيات إضافية، واحدة لكل طلب**: `{models}.trash`, `{models}.restore`, `{models}.force_delete` (للأدمن/السوبر فقط، re-seed). الـ routes تُعرَّف قبل `{model}` وتربط المحذوفين `withTrashed()`. صفحة القائمة فيها زر **Trash** بعدد المحذوفات (`<Can permission="{models}.trash">`, prop `trashed`).
  4. **الاتساق**: القوائم والنسخة المحلية وendpoint الـ sync لا تحوي محذوفات (global scope)؛ بعد **restore** تُمسح النسخة المحلية لهذا الـ model وتُنزَّل من جديد؛ كاش خيارات الفلتر يُمسح عند delete/restore/force-delete؛ قاعدة unique تقرر عن قصد هل المحذوفات تُحسب (`withoutTrashed()` يحرّر القيمة، العادي يحجزها).
  5. **الحذف النهائي يحذف التابعين أولاً — لا NULL ولا يتيم**: كل model يعلن `$dependents`؛ `ForceDelete` يستدعي `forceDeleteDependents()` داخل transaction قبل `forceDelete()` (أبناء ثم أبناؤهم، المحذوفين منهم أيضاً؛ ملفات التابع عبر نقطة الملفات). المفتاح الأجنبي لجدول لوحة = `restrictOnDelete()` (أو `cascadeOnDelete()` لو الابن بلا حياة) — **ممنوع `nullOnDelete()`** (استثناء بـ `@allow-null-on-delete: reason`). النقل للسلة لا يلمس التابعين (الاسترجاع يرجّع كل شيء). جدول جديد يشير لآخر = يضاف اسم العلاقة لـ `$dependents`. اختبارات `SoftDeleteCoverageTest`, `DeletesDependentsTest`.
  6. (ADMIN-RULES §3 + قواعد المالك العامة) **قبل الحذف تُعرض العناصر المرتبطة بالعدد** ويختار مصيرها؛ لا روابط يتيمة ولا منيو يشاور على صفحة محذوفة؛ الحذف النهائي صلاحية منفصلة + تأكيد صريح؛ ملفات العنصر لا تُمسح إلا مع الحذف النهائي. **سلة واحدة مجمّعة في السايدبار** (فيها محذوفات المشروع كله، فلتر بالجدول + بحث + استرجاع، بلا زر سلة لكل جدول في الناف)، وسلة كل جدول تبقى داخل صفحة جدولها (الحذف النهائي من هناك)؛ جدول جديد بسلة يدخل المجمّعة تلقائياً.
- **How it maps to iCafe**
  - جداول iCafe فيها `deleted_at` بالفعل و`listRows(e, trashed)` موجودة وصفحة `(panel)/trash` موجودة (السلة المجمّعة؟ تأكد من فلتر الجدول والبحث والاسترجاع وعدّ التابعين). المطلوب: SA لـ `trash/restore/forceDelete` بصلاحيات `{entity}.trash|restore|force_delete`، audit events، `entity.dependents: [{table, fk}]` في `entities.ts` ودالة `forceDeleteWithDependents()` داخل `db().transaction`؛ فحص migration يمنع `ON DELETE SET NULL` (إلا `@allow-null-on-delete`). `UNIQUE` على `slug` لازم يكون partial: `CREATE UNIQUE INDEX … WHERE deleted_at IS NULL` أو يبقى محجوزاً — قرار صريح لكل عمود (لا تغيّر index قائم بدون migration additive: أنشئ index جديد ثم أسقط القديم بعد موافقة).
  - قاعدة المالك: لا حذف نهائي من غير إذن صريح (لا cron ينظف السلة تلقائياً).
  - Laravel-specific: `SoftDeletes`, global scope, `withTrashed()`, `DeletesDependents` trait, `restrictOnDelete`.
- **Acceptance test**
  1. حذف سجل ينقله للسلة (يختفي من القوائم و`/api/sync` والموقع العام بعد النشر) ويبقى ملفه وصوره؛ restore يرجّعه بكل تابعيه.
  2. restore على سجل غير محذوف = 404؛ force-delete بدون صلاحية = 403.
  3. force-delete لسجل له أبناء: يعرض العدد قبل التأكيد ويحذف الأبناء ثم الأب في transaction واحد؛ لا صفوف يتيمة (فحص FK).
  4. السلة المجمّعة في السايدبار تسرد محذوفات كل الجداول بفلتر وبحث؛ لا زر سلة لكل جدول في الناف.
  5. slug سجل محذوف: السلوك المقرر (محجوز/حر) يتحقق باختبار.

### 65-slug-is-always-english.md
- **Applies?** apply (README: تنطبق).
- **Concrete requirements**
  1. أي سجل له URL خاص له عمود `slug` **واحد** unique، أحرف صغيرة a–z و0–9 وشرطات، يتولد من **العنوان الإنجليزي**. ممنوع `slug_ar/slug_en` أو slug عربي/مترجم أو slug لكل لغة. صفحتا العربي والإنجليزي تختلفان ببادئة اللغة فقط (`/en/hire/ai-engineer` و`/ar/hire/ai-engineer`).
  2. الـ slug كلمات السجل الإنجليزية ولا يتغير بتغيير العنوان العربي؛ يتغير عن قصد فقط ومعه **صف في `redirects`** من الرابط القديم.
  3. تحقق في Store/Update: `regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/` + `unique`؛ يظهر **read-only** في صفحات التعديل المنشورة فعلاً؛ كل URL يُبنى من `slug` فقط.
  4. (ADMIN-RULES §1) يتولد من العنوان الإنجليزي ويتقفل بعد أول نشر.
- **How it maps to iCafe**
  - `entities.ts` الصفحة `pages` فيها `slug` (hint: «حروف إنجليزية وأرقام وشرطات») و`redirects` جدول موجود ✓. أضف: `slugify(titleEn)` (transliteration لو العنوان عربي فقط: الإدخال اليدوي إلزامي)، regex في `rules.ts` والسيرفر، قفل بعد نشر (`published_at`/`published=1` أو أول زيارة؟ → تعريف «منشور» في iCafe: جدول فيه `visible/published`)، وSA تغيير slug تُنشئ صف redirects تلقائياً داخل نفس transaction (موجود `redirects` — فحص بنيته، ومنع حلقات). unique يتعامل مع المحذوفات (انظر 64).
  - ملحوظة: `publicUrl` الحالي فيه شرط خاص لـ `privacy-policy` → يجب أن يبقى مبني من slug؛ الموقع العام عربي فقط حالياً؟ لو يوجد بادئة لغة فيها تحقق.
- **Acceptance test**
  1. إدخال slug عربي أو بمسافة/حرف كبير يرفض في الفرونت والسيرفر بنفس الرسالة.
  2. slug مكرر يرفض؛ في edit للسجل نفسه لا.
  3. تغيير slug لسجل منشور يطلب تأكيداً وينشئ redirect من القديم؛ فتح القديم يرد 301 للجديد.
  4. تعديل العنوان العربي لا يغيّر الـ slug.

### 67-brand-logo-favicon-and-login.md
- **Applies?** adapt (README: اللوجو favicon وصفحة دخول بتصميم الموقع؛ ADMIN-RULES §6 و§19).
- **Concrete requirements**
  1. **Favicon = لوجو المشروع من نسخة منه**: لا تشير للّوجو الأصلي، ولا icon فاضي (ملف `favicon.ico` صفر بايت أو رابط لملف غير موجود = bug). انسخ اللوجو: `logo-source.svg` (كامل) و`favicon.svg` (علامة مربعة تبقى مقروءة عند 16px؛ الـ wordmark العريض غير مقروء في التبويب).
  2. غيّر الحجم ثم اضغط، واشتق المجموعة من العلامة (لا تغيير حجم يدوي): `favicon.svg` (viewBox 512، ≈1KB، قد يتكيف مع `prefers-color-scheme`)، `favicon-16.png`، `favicon-32.png`، `apple-touch-icon.png` (180×180)، `icon-192.png`، `icon-512.png`، و`/favicon.ico` (16+32 فقط، ≈5KB) على جذر الموقع. أمر ImageMagick: `convert -background none -density 768 favicon.svg -resize {N}x{N} -strip -define png:compression-level=9 -define png:compression-strategy=1 -define png:exclude-chunk=all PNG32:favicon-{N}.png`؛ `convert favicon-16.png favicon-32.png favicon.ico`. كل ملف أصغر ما يمكن (16px≈0.4KB، 32≈0.6KB، 180≈3KB، 512≈10KB)؛ تحقق بـ `identify` من الأبعاد.
  3. وسوم `<head>` في كل layout (اللوحة، الصفحات العامة، صفحات الخطأ): `<link rel="icon" type="image/svg+xml" href="/assets/brand/favicon.svg">`، PNG بمقاسين، `<link rel="shortcut icon" href="/favicon.ico">`، `<link rel="apple-touch-icon" href="…/apple-touch-icon.png">`. favicon من إعدادات الموقع في اللوحة يتفوّق على المجموعة، ليس العكس. مشروع جديد: انسخ اللوجو → نفّذ الأوامر → أضف الوسوم بهذا الترتيب.
  4. تحقق: افتح الصفحة، `curl -I` لكل رابط أيقونة (200 ونوع صحيح)، وانظر التبويب في ثيم فاتح وغامق. (ADMIN-RULES §19: favicon اللوحة من نسخة اللوجو المشتقة لا أيقونة Payload.)
  5. **صفحة الدخول جزء من الموقع**: صفحات sign-in/reset لكل منطقة تستخدم هوية الموقع: **نفس اللوجو** كملف SVG **مستقل** (`logo-white.svg` على كحلي، فيه `xmlns` و`viewBox` صريح وfills صريحة؛ نسخة inline المجرّدة من namespace لا تعمل كـ `<img>`)، نفس ألوان/خطوط/زوايا الموقع، مبدّل اللغة، ومعالجة ar/en؛ ممنوع بطاقة دخول بيضاء افتراضية أو لوجو starter-kit.
  6. layout دخول مشترك واحد لكل واجهة؛ الصفحات تضع فورمها فقط؛ تغيير الهوية يصل لكل صفحات الدخول معاً. اللوجو يربط للصفحة الرئيسية، وله `alt/title/width/height`، وتلتزم الصفحة بقواعد الفورم (نجمة حمرا، أخطاء مترجمة، submit معطل حتى الجاهزية حيث ينطبق). افحص ar RTL وen LTR على موبايل وديسكتوب؛ اللوجو لا يتقص ولا يتمدد.
  7. **دخول الأدمن مختلف**: بلا «نسيت كلمة المرور» وبلا passkey **أبداً** (لا رابط ولا زر ولا prop مخفي)؛ تسجيل بإيميل/اسم مستخدم + كلمة سر (+ تذكرني + 2FA لو مفعّل)؛ استرجاع حساب الأدمن بأدمن آخر/seeder/console. (ADMIN-RULES §4: دخول باسم مستخدم والإيميل غير إجباري.)
  8. **دخول الأدمن showpiece بلغة الصفحة الرئيسية**: تدرج كحلي مع وهج ذهبي ناعم، خط ذهبي، نفس اللوجو (أبيض على كحلي)، نبرة الـ hero (عنوان كبير + سطر داعم هادئ بالعربي والإنجليزي)، حركة "حية" (ضوء ذهبي بطيء، hover/focus glow، `motion-safe:` فقط، reduced-motion = نسخة ثابتة). قد يكون split layout (لوحة هوية + كارت الفورم) لكنه layout مصادقة واحد مشترك. Tailwind فقط؛ الألوان tokens لا hex.
  9. سريع ومتاح: بلا خطوط/صور خارجية غير اللوجو، تباين ≥ **4.5:1**، حلقة focus ظاهرة، label لكل حقل، `*` أحمر للإجباري، خطأ مترجم تحت كل حقل، يعمل RTL وعلى الموبايل. تحقق بلقطة `ar` و`en` عند **412px** و**1350px**. (ADMIN-RULES §8 كارت الدخول: عرض أقصى `28rem`، خط علوي كهرماني `4px`، ظل كبير على تدرج كحلي؛ وفي §6 الـ colors للـ HUGO ليست ألوان المصدر.)
- **How it maps to iCafe**
  - `public/` فيه فقط أيقونات Next الافتراضية (file/globe/next/vercel/window.svg) ولا favicon للمشروع: أنشئ `public/assets/brand/{logo-source.svg,favicon.svg,logo-white.svg}` من لوجو iCafe (من `public/images` أو `src/components/Icon.tsx`/Header؟ تأكد من الأصل عند المالك — لا تخترع لوجو)، ثم المجموعة المشتقة (يلزم ImageMagick أو `sharp` في سكريبت `scripts/make-favicons.mjs` يكتب نسخاً جديدة ولا يغيّر الأصل)، و`src/app/favicon.ico` أو metadata `icons` في `layout.tsx` (Next: `export const metadata = { icons: {…} }` — تحقق من docs Next 16). favicon من `settings` في اللوحة يتغلب على الثابت (دالة `generateMetadata`).
  - صفحة الدخول: `src/app/(admin)/ibusinessc/login` موجودة → اجعلها تستخدم layout دخول مشترك + هوية HUGO/iCafe (الألوان: ألوان موقع iCafe لا ألوان Remote) وبدون روابط نسيت/passkey؛ دخول بـ username (ADMIN-RULES §4). الموقع العام عنده أولوية أداء (قاعدة page-performance skill: Lighthouse 90+) — لا حركة ثقيلة للموقع العام، الحركة فقط في صفحة الدخول.
  - Laravel/Blade-specific: `admin.blade.php`, `logo-inline.svg` الخاص ببناء Vite.
- **Acceptance test**
  1. `curl -I` لكل رابط أيقونة = 200 بنوع صحيح؛ `identify` يؤكد 16/32/180/192/512 وحجم الملفات ضمن الأرقام؛ التبويب واضح في فاتح وغامق؛ `/favicon.ico` على الجذر.
  2. صفحة الدخول: لا رابط نسيت/passkey في الـ HTML؛ اللوجو SVG مستقل يظهر كـ `<img>`؛ لقطات ar/en عند 412 و1350 بلا قص؛ تباين ≥4.5.
  3. تعدد صفحات الدخول (لو وُجد باب آخر) تستخدم نفس layout.
  4. وضع reduced-motion يوقف الحركة.

---

## Cross-cutting items spotted

1. **عقدة الصلاحيات (45) هي الأساس**: 44 (`<Can>`/السايدبار)، 55 (Trash/Delete)، 57 (`force_delete`)، 63 (`sync`)، 64 (`trash/restore/force_delete`) كلها تتفرع منها؛ ابنِ registry الصلاحيات المولّد من `entities.ts` أولاً. الحالي `role: super|editor` فقط → migrations للأدوار (additive).
2. **ملف قواعد واحد مشترك**: `rules.ts` (46) + `datetime.ts` (48) + `files.ts` (47) + `cache-log.ts` (62) + `permissions.ts` (45) + `log.ts` (43) — كل منها "مكان واحد" مفروض بـ `check:rules` (grep/AST). ابنِ سكريبت `scripts/check-rules.mjs` مبكراً (يغطي: لا `<img>` خام، لا `<table>` يدوي، لا hex، لا `hour12:false`، لا catch فاضي، لا `fs.write` خارج files.ts، لا `ON DELETE SET NULL`/DROP بلا وسم، لا `side="right"`، `AdminLink` فقط، سجل صلاحية لكل SA، تطابق مفاتيح ar/en).
3. **تعارضات بين المصدر وADMIN-RULES (المرجع الملزم = ADMIN-RULES)**: (أ) 63: صفحات التعديل تفتح instant من النسخة المحلية؛ ADMIN-RULES §15/§20: لا تُخزَّن، معاينة قراءة فقط ثم السيرفر. (ب) 46: validation API بلا auth؛ ADMIN-RULES §16: للمسجلين فقط ومحدود. (ج) 55/54: الثيم الفاتح افتراضي لكن ADMIN-RULES §19 يتيح الغامق بزر وكوكي. (د) 44: tags تمسح بالقسم؛ ADMIN-RULES: Next يمسح كله — اقبل. (هـ) 52/53 الأوامر Laravel فقط تتبدل.
4. **قاعدة عدم الحذف/الاستبدال (CLAUDE.md العام) تعلو 53/64**: لا حذف نهائي تلقائي، ملف الاستبدال لا يحذف القديم لو sha1 مشترك، نسخة احتياطية متحققة قبل أي migration (`.backup()` + `integrity_check`)، وسوم `@destructive-approved`.
5. **اللغة**: iCafe حالياً نصوصه عربية حرفية (entities.ts, admin-nav.ts, رسائل crud.ts) → 54 يتطلب قاموساً ar/en لكل نص؛ قرار مطلوب من المالك: إضافة `label_en` لكل entity/field، وهل الموقع العام عربي فقط (يؤثر على 58/61/65 «اللغتان» وعلى حقول x_ar/x_en وBilingualCell).
6. **`updated_at`** مطلوب لـ 55 (عمود Updated) و63 (`since=` sync) → migration additive لكل جدول لا يملكه + trigger أو تحديث في الأكشن.
7. **Audit (42/ADMIN-RULES §10)**: جدول `audit_log` موجود؛ لازم مكان واحد لكتابته (`withAudit`) + حظر UPDATE/DELETE عليه + تسجيل `trashed/restored/force_deleted/created/updated` + impersonator لاحقاً.
8. **الأداء للموقع العام**: 43 (logger inline) و67 (favicons/animation) لا يخلّوا الموقع العام يخسر درجات Lighthouse (قاعدة page-performance 90+)؛ client-log سكربت صغير deferred، والحركة في دخول الأدمن فقط.
9. **أشياء المصدر التي تحتاج قرار مالك لـ iCafe**: المنطقة الزمنية الافتراضية (48)، ألوان اللوحة (55: HUGO أم iCafe)، لوجو iCafe الأصلي (67)، تحديد "منشور" لقفل الـ slug (65)، هل نبني tombstones أم نكتفي بـ Refresh لحذف المزامنة (63)، طابور Low (`after()` أم جدول jobs) (42)، حد الـ rate limit لـ validation API (46).
10. **تحقق من docs Next 16 قبل أي تنفيذ** (AGENTS.md): `staleTimes`, `router.prefetch`, `onRequestError`, `after()`, metadata icons, `instrumentation-client.ts` — لا تعتمد على معرفة Next القديمة.
11. **اختبار contract واحد لكل الجداول** (45): ابنِ `tests/admin-contract.test.ts` يمرّ على `entities` كلها (ضيف/بلا صلاحية/list/forms/show/sync/trash/delete→trash/restore/force-delete/مدخلات سيئة/save-and-stay) على DB مؤقتة، ولا تكرر اختبارات CRUD لكل entity.
12. قواعد المالك العامة ذات الصلة بهذه الملفات وليست في المصدر: سلة مجمّعة واحدة في السايدبار (64)، تبويب SEO (63)، زر «على الموقع» لكل سجل (55/57)، إخفاء بلا حذف (`hidden` toggle) (55/57)، زر Reset للوحة، باحثا الصفحة الأولى (58 لا يغني عنهما)، قاعدة التكبير/popup (47 zoom popup: حجم معقول 20–24rem وبقاء داخل viewport، فحص قبل التسليم).
