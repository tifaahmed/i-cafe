# رفع icafe.fun

## المطلوب (حرفياً)
"حاليا فى رفع السرفر اختار ايه" · "اديني البيانات الى ابعتها لكلود براوزر" · "Domain icafe.fun ودومان ibussiniss على السرفر الى بيجي منه ال api card.deilar.com وبيجي من هنا cd ~/domains/card.deilar.com/ibusiness_medical — لو هتحط secrt اديني مثال استخدمه واغيره بعد ما يشتغل"

## قيود
- القيم السرية في ~/icafe-hosting.env (برا git). ما تتكتبش هنا.
- PARTNER_API_KEY على card.deilar.com مشترك مع موقع Deilar: لو موجود يتستخدم، ما يتغيرش.

## PROGRESS
- [x] إعدادات البناء و env + ملف ~/icafe-hosting.env
- [x] فحص 2026-12-03: /api/v1/partner/icafe/* على card.deilar.com بيرجع 404 (السيرفر لسه ما سحبش)
- [ ] commit/push في ibusiness_medical (IcafeCatalogController + routes: /icafe/orders) — محتاج إذن المستخدم
- [ ] على السيرفر: backup, git pull, .env, migrate
- [ ] ICAFE_DB_PATH (اسم يوزر الاستضافة) + Deploy
- [ ] رفع قاعدة البيانات و data/media (قرار المستخدم)
- [ ] تغيير الأسرار والباسورد بعد ما يشتغل

## 2026-12-03 فشل build على الاستضافة (GLIBC) — اقتراح لصقه المستخدم
- [x] next.config.ts -> next.config.mjs + "build": "next build --webpack" — build محلي نجح، typecheck و31 اختبار تمام (WASM نفسه ما اتجرّبش)
- [ ] commit/push — محتاج إذن المستخدم، وبعدها Redeploy
- [ ] خطر: better-sqlite3 prebuild محتاج GLIBC 2.34 — اتأكد بـ `ldd --version` على السيرفر
