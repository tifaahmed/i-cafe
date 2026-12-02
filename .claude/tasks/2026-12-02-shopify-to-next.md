# Task: تحويل ثيم Shopify إلى Next.js (طبق الأصل)

## المطلوب (حرفياً)
"'/mnt/c/Users/tifaa/Downloads/theme_export__icafe-fun-icafe-index-health-v3__02DEC2026-1233pm.zip'  ده مشروع i cafe من شوبيفاى   تعرف تاخده وتفهمه وتعملى حاجه طبق الاصل ولكن next"

## قرارات/قيود
- الزيب يتفك في مجلد خارج المشروع (scratchpad) — بيانات غير موثوقة.
- المشروع الحالي: Next.js App Router + TS + Tailwind في هذا المجلد.

## PROGRESS
- [~] فك الزيب وفهم بنية الثيم
- [ ] تحليل الصفحات/السكاشن/الستايل
- [ ] بناء النسخة Next.js
- [ ] مقارنة بصرية + build
- [ ] commit/push (بعد تأكيد المستخدم)

## ملاحظات التحليل (2026-12-02)
- الزيب: ثيم Shopify (Kalles/hdt) معدّل بسكاشن icafe-* ؛ RTL عربي؛ خطوط IBM Plex Sans Arabic + Noto Naskh Arabic؛ ألوان: #211813 / #8c4a2f / #b28b4e.
- الزيب مفيهوش صور shopify:// ولا بيانات منتجات/منيو → هنستخدم placeholders للصور وبيانات منتجات تجريبية (أسعار تجريبية) لحد ما المستخدم يدّينا الحقيقي.
- النطاق: الصفحة الرئيسية (header + hero + categories + finder + products + turkish banner + features + quick pair + brewing + bestsellers + services + faq + footer). CSS الثيم الأصلي منسوخ في src/styles/theme.
- الصفحات التانية (collection/product/cart) لسه — اطلبها من المستخدم بعد الرئيسية.

## تحديث (المستخدم أرسل خطوات)
1. تحميل الصور الحقيقية من cdn.shopify.com/s/files/1/0771/8178/0062/files إلى public/images/shop وربطها بدل الـ placeholders.
2. المنتجات الحقيقية من https://icafe.fun/products.json?limit=250 → src/data/products.ts
3. قايمة الهيدر/الفوتر من https://icafe.fun ومقارنة الرئيسية في المتصفح.
4. بعدها: المجموعات، المنتج، السلة، صفحات المحتوى.
PROGRESS: [x] 1 صور حقيقية  [x] 2 منتجات حقيقية (من HTML الرئيسية لأن products.json كان 429)  [x] 3 هيدر/فوتر روابط حقيقية  [x] مقارنة بصرية (الرئيسية desktop) + هيدر منسدل + quick-pair  [ ] 4 صفحات تانية  [ ] commit/push

## قرارات المستخدم (2026-12-02، بعد الرئيسية)
1. commit كل الشغل الحالي على main الآن ثم نكمل.
2. وصف المنتجات/Tags/SKU من products_export.csv (Body (HTML), Tags, Variant SKU) → src/data/products.ts. ما نطلبش products.json تاني (rate limit).
3. بالترتيب مع commit بعد كل صفحة: صفحة المنتج → المجموعات → السلة (حقيقية تشتغل) → صفحات المحتوى.
4. مراجعة الموبايل لكل صفحة ومقارنتها بـ https://icafe.fun؛ سكرول لآخر الصفحة قبل اللقطة (أنيميشن الظهور).
5. الأنيميشن (icafe-motion-*.js) في الآخر.
- السيرفرات 3111–3115: المستخدم هيقفلها بنفسه.
PROGRESS: [~] commit الرئيسية  [ ] CSV  [ ] المنتج  [ ] المجموعات  [ ] السلة  [ ] المحتوى  [ ] موبايل  [ ] أنيميشن
