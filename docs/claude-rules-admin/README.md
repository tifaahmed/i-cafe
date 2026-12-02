# مراجعة قواعد لوحة التحكم المنقولة من Remote Pro Ai

المصدر: `~/projects/remote-pro/remote-pro-ai/remote-pro-ai/docs/` — المراجعة 2026-12-01. `source/` نسخ حرفية للمرجع (Laravel)، **والملزم هو `ADMIN-RULES.md`**.
مستوى المراجعة: ملفات المحتوى والصلاحيات والفورم والملفات والحذف واللغة وCRUD/UI اتقرت كاملة؛ الباقي اتصنف من العنوان وأول الفقرة.

## تنطبق (16)

| الملف | الملاحظة |
| :-- | :-- |
| `source/05-every-public-form-user-rules-red-star.md` | نجمة حمرا وأخطاء واضحة (في اللوحة Payload بيعملها) |
| `source/17-a-relation-is-editable-from-both-forms.md` | العلاقة تتعدّل من الفورمين |
| `source/18-every-crud-keeps-its-history-and-shows.md` | سجل: مين غيّر إيه وإمتى |
| `source/20-every-file-upload-shows-what-was-chosen.md` | معاينة الصورة قبل وبعد الرفع |
| `source/21-every-repeated-block-of-the-public-site.md` | كل قايمة متكررة تتضاف وتتحذف وتترتب |
| `source/22-the-dashboard-sidebar-always-shows-which-button.md` | العنصر الحالي واضح في السايدبار |
| `source/26-every-phone-number-in-every-project-and.md` | أرقام التليفون E.164 |
| `source/39-site-wide-data-logo-favicon-footer-text.md` | إعدادات الموقع العامة من اللوحة (صف/Global ثابت) |
| `source/64-20-soft-delete-trash-every-table-no.md` | سلة محذوفات واسترجاع بدل المسح |
| `source/65-slug-is-always-english.md` | slug إنجليزي واحد وثابت |
| `source/all-page-text-from-the-database.md` | ولا نص ثابت في الموقع |
| `source/data-before-code.md` | البيانات قبل الكود، والفشل ما يمسحش محتوى |
| `source/delete-shows-the-child-rows.md` | الحذف يعرض العناصر المرتبطة |
| `source/every-row-in-both-languages.md` | عربي وإنجليزي معاً |
| `source/login-by-username.md` | دخول باسم مستخدم |
| `source/sidebar-groups.md` | السايدبار مجموعات |

## تنطبق بتكييف (40)

| الملف | الملاحظة |
| :-- | :-- |
| `source/01-progress-is-saved-sessions-are-resumable-user.md` | متغطية بقاعدة ملف المهام العامة |
| `source/02-every-rule-is-portable-user-rule-2026.md` | كل قاعدة في ملف مستقل |
| `source/03-report-progress-every-3-minutes-and-say.md` | تقرير تقدم أثناء الشغل الطويل |
| `source/07-admin-edit-pencils-on-the-public-site.md` | قلم تعديل على الموقع: **ملغي بقرار المالك 2026-12-01** (مش هيتعمل) |
| `source/12-every-popup-dialog-in-the-project-guest.md` | شكل موحد للـ popups واختيارات أقل من 4 أزرار؛ من غير الإطار الذهبي المتحرك |
| `source/19-every-show-edit-page-of-content-has.md` | زر «شاهده في الصفحة»: بعد النشر أو معاينة |
| `source/24-a-date-or-a-time-is-never.md` | التاريخ ما يتكسرش ويتكتب بصيغة مقروءة |
| `source/32-guest-page-text-is-edited-in-the.md` | محتوى الصفحات من اللوحة: عندنا وقت البناء مش وقت الزيارة |
| `source/33-every-dashboard-input-is-a-shared-component.md` | مكون واحد لكل نوع حقل |
| `source/37-any-field-that-holds-html-is-a.md` | HTML = محرر غني (لو احتجنا؛ المحتوى الحالي نص منظم) |
| `source/38-every-admin-page-is-its-own-folder.md` | مجلد لكل صفحة/collection |
| `source/40-users-roles-permissions-are-managed-in-the.md` | المستخدمين والصلاحيات من اللوحة، ومحدش يمنح أكتر مما عنده |
| `source/41-1-backend-structure-one-folder-per-model.md` | ملف لكل collection |
| `source/42-2-action-pattern-split-every-controller-into.md` | منطق الأعمال في ملفات صغيرة منفصلة |
| `source/43-3-errors-logging-nothing-fails-silently.md` | ممنوع خطأ صامت |
| `source/44-4-admin-front-end-rules-modules-admin.md` | تنظيم الواجهة: بشكل Payload |
| `source/45-5-roles-permissions-spatie-laravel-permission-every.md` | صلاحية لكل عملية: access functions بدل spatie |
| `source/46-6-forms-validation-red-star-translated-errors.md` | تحقق في الفرونت والباك، أخطاء مترجمة، القيمة القديمة + Reset |
| `source/47-7-files-images-one-trait-writes-one.md` | الملفات من مكان واحد؛ مسار نسبي/Blob |
| `source/48-8-dates-times-one-helper-one-shape.md` | دالة واحدة للتواريخ و12 ساعة |
| `source/51-10-process-rules.md` | ميزة = كود + صلاحيات + اختبارات |
| `source/52-11-claude-engineering-rules-think-before-coding.md` | افحص قبل ما تعدّل |
| `source/53-12-safety-rails-project-specific-complements-11.md` | لا أوامر مدمرة على البيانات |
| `source/54-13-admin-language-layout-ar-en.md` | لغة اللوحة ar/en (قرار: الإطار يتقلب ولا لأ) |
| `source/55-14-dashboard-look-colours-and-tables-same.md` | ألوان وجداول موحدة (بألوان HUGO) |
| `source/57-16-create-edit-forms-and-the-delete.md` | فورم الإنشاء/التعديل وزر الحذف |
| `source/58-18-search-part-of-every-table-s.md` | بحث بالاسم وتاريخ الإضافة |
| `source/61-16-table-filters-every-table-fuzzy-search.md` | فلاتر لكل جدول (المدمجة في Payload) |
| `source/67-brand-logo-favicon-and-login.md` | اللوجو favicon وصفحة دخول بتصميم الموقع |
| `source/dashboard-first-page.md` | أول صفحة اختصارات |
| `source/edit-page-links.md` | زر «على الموقع» في صفحة التعديل |
| `source/filters-must-work.md` | كل فلتر يتختبر |
| `source/load-the-essentials-first.md` | الصفحة تحمّل الأساسي بس |
| `source/no-demo-or-example-wording.md` | مفيش كلمات demo/مثال في المنشور |
| `source/page-performance.md` | موجودة كـ skill |
| `source/popups-in-the-url.md` | popups اللوحة في الـ URL |
| `source/public-pages-follow-the-dashboard.md` | المحذوف من اللوحة يختفي من الموقع بعد النشر + بحث شامل |
| `source/record-every-idea.md` | كل فكرة للمالك تتسجل قاعدة |
| `source/row-see-on-site.md` | زر «على الموقع» لكل صف |
| `source/server-requirements-file.md` | ملف متطلبات التشغيل (Vercel / DB / Blob / env) |

## قواعد الموقع العام (8)

موجودة في `docs/claude-rules-guest/` ومدمجة في `CLAUDE.md`: `04`, `06`, `09`, `10`, `15`, `27`, `49`, `50`

## لا تنطبق (40) — لم تُنسخ

**لأن Payload بيقدمها أو لأنها خاصة بمولّدات Laravel:** `28-every-new-model-feature-starts-with-php`, `29-database-translations-spatie-laravel-translatable-one-json`, `30-two-modules-nwidart-laravel-modules-v13-modules`, `56-15-show-pages-modules-model-resources-js`, `59-17-starter-kit-leftovers-removed-in-every`

**خاصة بمشروع المزادات/المنصة المصدر:** `11-identity-documents-are-private`, `13-the-public-sign-up-register-4-steps`, `14-the-wallet-user-rule-2026-10-12`, `16-a-place-is-never-typed-every-city`, `31-a-third-module-modules-bidder-the-registered`, `34-every-from-to-date-pair-of-a`, `35-a-range-price-range-monthly-revenue-area`, `36-every-price-money-input-shows-its-currency`, `66-admin-has-all-authority-dashboards-are-doors`, `boards-and-visits`, `dashboard-guides`, `door-screens`, `impersonation`, `no-new-branches`, `ops-console`, `portable-kit`, `public-demo`, `public-forms-intake`, `test-database-manual-only`

**مفيش إيميلات أو إشعارات (قرار المالك 2026-12-01: مش لازمين، ومفتاح إشعارات لكل جدول كمان):** `emails`, `live-changes-and-notifications`, `notice-emails`, `notifications`

**زيادة على موقع تعريفي صغير (تتضاف لو اتطلبت):** `08-every-tab-step-and-popup-on-the`, `23-switching-the-dashboard-language-never-empties-a`, `25-the-quick-view-popup-of-every-table`, `60-16-visit-tracking-public-page-views-on`, `62-17-cache-notifications-always-visible`, `63-19-table-data-cache-preload-in-the`, `excel-export`, `filter-box-per-column`, `filter-reveals-hidden-column`, `no-seo-filters`, `table-counters`, `table-info-icon`


> **تحديث 2026-12-01:** `23` و`62` و`63` كانوا مصنفين «زيادة» بالغلط؛ المالك طلبهم واتنفذوا (ADMIN-RULES §15). كمان `25` و`excel-export` و`table-counters` و`table-info` و`filter-box-per-column` و`filter-reveals-hidden-column` اتنفذوا.

> **مراجعة بند «ب» 2026-12-01:** اتقرت كاملة `08` و`dashboard-guides` و`door-screens` و`66` و`boards-and-visits` و`public-forms-intake` و`no-seo-filters` و`ops-console` و`portable-kit` و`test-database-manual-only` و`no-new-branches` و`34-36`. التفاصيل في ADMIN-RULES §17 وGAPS.

> **2026-12-01:** `impersonation` اتنفذت بطلب المالك (ADMIN-RULES §21). قلم التعديل (07) والإيميلات ومفتاح إشعارات كل جدول ملغيين بقراره.
