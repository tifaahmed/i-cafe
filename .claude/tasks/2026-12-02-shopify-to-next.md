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

## مهمة جديدة (2026-12-02) — منتجات من API + داشبورد منفصل (حرفياً)
"المنتجات هتيجي من هنا ~/projects/deilar/ibusiness_medical عن طريق api ياريت تعمل ده وتخلى انه يظهر فقط لو انا حددت checkbox على المنتج انه يظهر
وانا عايز داش بورد فى المشروع هنا منفصله ibusinessc عشان محتويات الموقع من غير المنتجات والعروض والطلبات لكن الباقى بيجي من الداشبورد ديه
الطلبات والعروض والمنتجات بتيجي من ubusiness
وللعلم انا عايز داشبورد متناسبه مع next عشان ميكونش فيه تاثير على الاداء
وانا عايز ان اى بيانات هتيجي من برا موقعى تتخزن عندى بحيث انى اجيبها فقط مره يوميا او لما اضغط على زرار فى الداشبورد الخاصه بيا او لما اعدل او اضيف او مسح اى حاجه تبع الطلبات والمنتجات والعروض"
(ملاحظة: غالباً ubusiness = ibusiness_medical — للتأكيد)
قواعد global تنطبق: الباحثين في أول صفحة الداشبورد، كل متكرر قابل للإضافة/الحذف من اللوحة (collections)، عدم الحذف/الكتابة فوق + backup.
PROGRESS: [~] استكشاف ibusiness_medical API  [ ] تصميم  [ ] تنفيذ

### قرارات (جواب المستخدم على الأسئلة)
- قاعدة بيانات الداشبورد/الكاش: SQLite. الاستضافة: VPS/سيرفر خاص (Node دايم، ملفات على الديسك).
- العروض = موديل Offer (عروض عامة، /api/v1/offers) — نفس checkbox «يظهر في iCafe».
- تعديل ibusiness_medical: إضافة فقط (migration إضافي + checkbox + endpoint) من غير commit هناك ومن غير لمس ملفات موجودة (فيه تعديلات غير مرفوعة للمستخدم).
- الخطة: (1) ibusiness_medical: عمود show_on_icafe على products+offers + حقل في الفورم + endpoint key-gated + webhook عند الحفظ/الحذف. (2) i-cafe: route groups (site)/(admin) بـ root layouts منفصلة، SQLite، طبقة كاش للبيانات الخارجية (يومي + زر + webhook). (3) الموقع يقرأ المنتجات/العروض من الكاش. (4) داشبورد /ibusinessc: auth، جداول المحتوى (nav_links, faq, tiles, services, settings, pages…) بسلة محذوفات، الصفحة الأولى فيها الباحثين، لوحة المزامنة. (5) الطلبات عبر /api/v1/partner/orders.
PROGRESS2: [x] 1 ibusiness additive (migration شغالة محليًا بعد backup ~/db-backups؛ منتج 1 رجع show_on_icafe=false)  [x] 2 i-cafe infra (sqlite+sync+webhook+cron+scheduler، متجرّب end-to-end)  [x] 3 الرئيسية من الكاش (Finder/quick-pair بيختفوا لو منتجاتهم مش موجودة)  [x] 4 dashboard كامل: auth + CRUD + سلة + audit + مزامنة + settings + الباحثين (متجرّبين). ناقص: إدارة المستخدمين، صلاحيات لكل جدول، AI للباحث
- ibusiness_medical تعديلات (لسه ما اتعملهاش commit هناك — بتاع المستخدم): migration 2026_12_02_100000 + Product/Offer model + Requests + Actions + ProductStore.js/ProductForm.vue/OfferStore.js/OfferForm.vue + Admin*EditResource + IcafeCatalogController (GET /api/v1/partner/icafe/{products,offers} بمفتاح X-Api-Key) + IcafeWebhook/IcafeSyncObserver (يبعت POST موقّع HMAC على ICAFE_WEBHOOK_URL) + config/services.php + routes/api.php. المفتاح في .env هناك (PARTNER_API_KEY) — ما يتكتبش في git هنا.
- تشغيل محلي: php artisan serve --port=8004 (ibusiness) ؛ i-cafe .env.local: ICAFE_API_URL, ICAFE_API_KEY, ICAFE_WEBHOOK_SECRET.

## طلب المستخدم (بعد الداشبورد)
"http://localhost:3001/pages/about 404 — This page could not be found." → عمل route صفحات المحتوى /pages/[slug] (+ /policies/[slug]) من جدول pages، وتعبئتها من محتوى icafe.fun.
PROGRESS3: [x] route pages+policies  [x] seed من icafe.fun (11 صفحة، صور في public/images/pages)  [x] متحقق desktop؛ ناقص: الموبايل، فورم صفحة التواصل (اتشال — محتاج endpoint)

## طلب المستخدم: "الموقع ليه مليان بلنكات بايظه وفى صفحات كتيره بايظه ايه المشكلة"
التشخيص (crawl): 98 رابط/صورة، 67 مكسور: /collections/* (7)، /products/* (49، روابط Shopify القديمة لمنتجات مش في كتالوج ibusiness)، /pages/* (8 صفحات مقالات ما اتنسختش)، /search /cart /account (3 routes ما اتعملتش). الصور سليمة.
الخطة: (1) نسخ الـ8 صفحات الناقصة (INSERT-if-missing بالـslug) (2) جدول redirects قابل للتعديل من الداشبورد + seed للروابط القديمة (3) /collections/[handle] (4) /products/[slug] (5) /search (6) سلة localStorage + /cart (الدفع الحقيقي بعدين) (7) إخفاء أيقونة الحساب لحد ما تتعمل.
PROGRESS4: [x]1 8 صفحات [x]2 جدول redirects (003) [x]3 collections [x]4 products (صفحة بسيطة) [x]5 search [~]6 /cart صفحة فاضية فقط — السلة الحقيقية لسه [x]7 أيقونة الحساب اتشالت. الزحف: 99 رابط، 0 مكسور.

## طلب المستخدم: "السله مش هتكون داتابيز. بالنسبه للداتا بيز ممكن بس حاليا مش اكتر للتجرب خلى كل منتجات ibussinss تكون متوافق انها تظهر عندى عشان نجرب"
القرار: السلة في المتصفح (localStorage) مش في DB. للتجربة: مفتاح ICAFE_SHOW_ALL في .env بتاع ibusiness يخلي endpoint يرجّع كل المنتجات الظاهرة من غير ما نغيّر بيانات (يتشال بعدين).
PROGRESS5: [x]1 ICAFE_SHOW_ALL=true في .env بتاع ibusiness (تجريبي — يتشال) [x]2 28 منتج اتزامنوا [x]3 سلة localStorage (إضافة، كمية، حذف، badge) متجرّبة. التالي: إتمام الطلب عبر POST /partner/orders

## طلب المستخدم: "جيب اقسام المنتجات بردو من ibussiness وده لو اتشيك جنب القسم انها تظهر هنا"
القرار: نفس نمط المنتجات — عمود show_on_icafe على product_types (إضافة فقط، migration جديد بعد backup)، checkbox في شاشة القسم، endpoint /icafe/categories، نسخة محلية ext_categories، المجموعات (/collections/<slug>) والقايمة تقرا منها. القسم بيظهر بس لو متعلّم (من غير مفتاح تجريبي).
PROGRESS6: [x]1 ibusiness: migration 110000 (بعد backup) + model + form + endpoint + observer [x]2 i-cafe ext_categories + sync + زرار [x]3 /collections/<slug> بيعرض الأقسام المعلّمة بس + شريط أقسام [x]4 متجرّب (علّمت قسم واتشال). ملحوظة: القسم لازم يتعلّم في ibusiness عشان يظهر.

## طلب المستخدم (رد على سؤالي عن إتمام الطلب): "اعمل ده بناءً على البيانات بتاعت ibusiness" (يعني: زرار «إتمام الطلب» يبعت الطلب لـ ibusiness عبر POST /api/v1/partner/orders بحسب حقول ibusiness)
PROGRESS7: [x]1 متطلبات الطلب اتقرت (name/phone/address/payment_type + items slug/qty، IP+UA) [x]2 /checkout + server actions (quote + placeOrder، cod فقط) [~]3 متجرّب: السلة→checkout→ملخص وشحن 35→رسائل تحقق. ما بعتش طلب حقيقي (بيبعت إيصال وبيكتب في قاعدة المستخدم) [x]4 /order/[code]. ملاحظة: أسماء المحافظات من ibusiness إنجليزي.

## طلب المستخدم: /checkout
"خلى البيانات بشكل افضل واعرض صوره المنتج وخليني اعرف اروح عليه، وحطلى مكان احط فيه كارت ديلر وبياتكد منه عن طريق api. حط نجمه حمراء جنب الخانه الى لازم تتملى. خلى اختار المحافظه popup"
PROGRESS8: [x]1 تصميم (أقسام: بيانات التوصيل، كارت ديلر، ملخص sticky) [x]2 صورة المنتج + رابط (تاب جديد) [x]3 كارت ديلر: endpoint جديد /partner/memberships/check في ibusiness (yes/no + انتهاء فقط، throttle 20/د) + سعر العضو في الـquote [x]4 نجمة حمراء [x]5 المحافظة popup بحث [x]6 متجرّب. تصحيح: السعر العادي = old_price، new_price = سعر العضو (كان الموقع بيعرض سعر العضو للكل).

## طلب المستخدم: /collections/all
"الاقسام مش باينه انا قولتلك انا عايزها من اى بزنس ولما اتشيك عليهم هناك تظهر هنا، للتجربه فقط على اللوكال روح هناك وشيك عليهم كلهم عشان اتفرج هنا. وعايزك تشيل القائمه المنسدله من الهيدر"
PROGRESS9: [x]1 backup (before_tick_all_types) + 3 أقسام اتعلّمت show_on_icafe=true في ibusiness المحلي (تجريبي — يتفك) [x]2 مزامنة [x]3 الأقسام ظاهرة (10/16/2) [x]4 dropdown اتشال من الهيدر (ديسكتوب + موبايل)

## طلب المستخدم: فلاتر ibusiness
"انا عايز فلاتر خاصه للى اتشيك عليه وبقى بيظهر فى اى كافيه فى المنتجات والاقسام والطلبات والعروض — فى الطلبات عشان اعرف ده جه منين"
الفهم: في لوحة ibusiness (قوائم المنتجات، الأقسام، العروض) فلتر «ظاهر في iCafe»؛ وفي الطلبات فلتر + علامة «جاي من iCafe» (source مميّز). إضافة فقط، من غير commit هناك.
PROGRESS10: [x]1 [x]2 فلتر "On iCafe" + شارة iCafe في قوائم المنتجات [x]3 الأقسام [x]4 العروض [x]5 الطلبات: source=icafe (i-cafe بيبعته) + فلتر "From iCafe" + شارة وردية في القائمة وصفحة الطلب [x]6 vite build نجح، PHP lint تمام. ما اتجرّبش بالمتصفح (محتاج login). ibusiness بدون commit.

## طلب المستخدم: كل بيانات المنتج من ibusiness
"انا عايز كل البيانات اللي انا حاطتها هناك فى ibusiness لكل منتج تيجي هنا وبشكل مبهر كل البيانات، ولو عايز تفهم عرض البيانات ازاى انت ممكن تبص هنا ~/projects/deilar/deilar"
قيود: ما أبعتش cost_price / profit_price / admin_note (أسرار تجارية — قرار سابق، هنبلّغ المستخدم). إضافة فقط في ibusiness.
PROGRESS11: [x]1 جرد (name/short_subject/description ar+en markdown، meta، og، tags icon+color، banner، store، points/wallet، gallery، type، prices) [x]2 endpoint اتوسّع (من غير cost/profit/admin_note) [x]3 البيانات كلها في ext_products.data (مفيش schema جديد) [x]4 صفحة المنتج: معرض+lightbox، ريبون، تاجز، سعر عادي/عضو، وصف markdown، تفاصيل، كلمات، مرتبطة، SEO+JSON-LD، شريط موبايل [x]5 متجرّب ديسكتوب+موبايل. الإيموجي مربعات في chromium headless بس (خط ناقص).

## طلب المستخدم: "اه كمل" (مراجعة الموبايل لباقي الصفحات والكروت)
PROGRESS12: [x]1 لقطات 390px: الرئيسية، collections، cart، checkout، about، prices، search — مفيش overflow أفقي في الصفحة [x]2 جداول صفحات المحتوى كانت بتتقص: بقت تتحرك جوه صندوقها [x]3 commit

## طلب المستخدم: بروفايلات العملاء (حساب برقم التليفون + OTP + رقم سري)
"عايز اشغل بروفايلات للعملاء عشان يعرفو يتابعو طلباتهم
- لو طلب من غير تسجيل دخول يتعمل حساب على رقم التليفون ده، ولو موجود قبل كده يتحط الطلب تبع التليفون القديم
- أثناء الطلب رقم التليفون بيظهر تحتيه لو كان اتعمله حساب قبل كده أو هيتعمله حساب جديد
- لما الطلب اتعمل يبقى كده كده الطلب مرتبط بحساب
- لما أجي أسجل دخول لو الراجل مدخلش رقم سري خليه يجيله otp عشان يسجل دخول وبعدها مباشرةً لازم بشكل ملزم يدخل رقم سري يرتبط بحسابه عشان يدخل بيه في المستقبل
- في المستقبل بيقولوه دخل الرقم السري جنب رقم التليفون
- ولو مش معاه الرقم السري يقدر يعمل استعادة الرقم السري أو يدخل عن طريق ال otp"
قواعد عامة تنطبق: (1) قاعدة OTP/SMS في ~/.claude/CLAUDE.md: لازم لوحة أدمن: مفتاح تشغيل/إيقاف للإرسال (queued وهو مقفول)، وضع تحقق عام (عادي/من غير تأكيد/كود ثابت)، تأكيد يدوي لكل مستخدم + كود خاص، للأدمن الأعلى بس + audit + انتهاء + تحذير + أكواد hashed. (2) لا حذف/استبدال بيانات؛ additive بعد backup. (3) أي قائمة جديدة قابلة للإدارة من الداشبورد.
PROGRESS13: [x]1 استكشاف: ibusiness فيه بالفعل OTP/phone-check/password login/member-password//v1/orders [x]3 ibusiness: account_from_phone في OrderController (اختياري لكل طلب، additive) [x]4 i-cafe: /account (هاتف→باسورد أو OTP، نسيت الرقم السري، OTP ثم رقم سري إلزامي) + كوكي ic_cust موقّع [x]5 checkout: حالة الحساب تحت التليفون + ربط الطلب بالحساب [x]6 /account: بيانات + طلباتي + تغيير الرقم السري [~]7 لوحة OTP: OTP بيتبعت من ibusiness مش من i-cafe (OtpSettings هناك: SMS شغال محليًا + كود ثابت) — ما اتحققش من نقاط القاعدة الأربعة هناك [~]8 اتجرّب: phone-check، شاشة الباسورد، باسورد غلط، تلميحات checkout، accountForPhone لرقم موجود. ما اتجرّبش: إرسال OTP فعلي (SMS شغال!)، إنشاء حساب جديد بطلب، حفظ الرقم السري.

## طلب المستخدم: بيانات الـ OTP
"خد بيانات الotp من i bussiness وحطها فى الباك اند الخاص ب icafe"
القرارات (من AskUserQuestion): (1) نسخ إعدادات الـ OTP للوحة iCafe — الإرسال والتحقق يفضلوا في ibusiness. (2) أيوه: انسخ بيانات مزوّد الـ SMS (المفاتيح) من .env بتاع ibusiness لـ .env.local بتاع iCafe (gitignored، ما تتطبعش ولا تتعمل commit).
قيد: قاعدة OTP/SMS في CLAUDE.md (لوحة للأدمن الأعلى بس، audit، تحذير، أكواد ثابتة hashed) تنطبق على أي إعداد بنعرضه/نعدله.
PROGRESS14: [x]1 [x]2 نسخة قراءة بس (بدون أي كود) لسياسة OTP في ibusiness [x]3 endpoint /icafe/otp + سحب مع المزامنة (يومي/زرار) + صفحة /ibusinessc/otp (أدمن أعلى بس) + تحذير لو فيه استثناء [x]3b SMS_API_* اتنسخت لـ .env.local (gitignored) — مش مستخدمة في كود iCafe حاليًا [x]4 متجرّب بالمتصفح. التعديل يفضل في ibusiness (سياسة مشتركة مع ديلار).

## طلب المستخدم: لوحة تحكم iCafe بقوانين Hugo
"انا عايز الباك اند الى هوا لوحه التحكم الخاصه ب icafe ابتدى فيها وعايزك تاخد كل قوانين كلود من هنا ~/projects/hugo واعمل الداشبورد بنفس التصميم طبعا واهم حاجه كل صفحه طبق فيها قوانين كلود
ولكن المنتجات مجرد عرض والطلبات مجرد عرض والعروض والاقسام
بكل بساطه كل الى بيجي من اي بزنس مجرد عرض اما باقى التفاصيل طبيق قوانين كلود بظبط عشان التحكم الكامل"
القيد: كل ما يجي من ibusiness (منتجات/طلبات/عروض/أقسام) = عرض فقط. باقي الكيانات = تحكم كامل حسب CLAUDE.md بتاع Hugo.
قرار تقني: نفس تصميم وقواعد لوحة Hugo (Remote-style: إطار كحلي #0f2b5b + كارت أبيض، سايدبار شمال دايمًا 16rem، شريط علوي 4rem، ثيم فاتح/غامق، كارت تسجيل دخول بخط كهرماني) لكن على نفس stack iCafe (Next + SQLite) — مش Payload.
مراجع: ~/projects/hugo/CLAUDE.md §1-24 + docs/claude-rules-admin/ADMIN-RULES.md
PROGRESS15 (مراحل):
[x]P1 الإطار والتصميم: إطار كحلي + كارت أبيض، سايدبار شمال دايمًا (16rem/3rem مطوي/موبايل drawer)، شريط علوي بمسار الصفحة، ثيم فاتح/غامق بكوكي، دخول بخط كهرماني. متجرّب بلقطات 1440 فاتح/غامق. ناقص: خط Instrument Sans (self-hosted)، لوجو حقيقي بدل «iC»، لقطة الموبايل ما اتراجعتش، رابط OTP في السايدبار
[ ]P2 كل ما يجي من ibusiness = عرض فقط: المنتجات، الأقسام، العروض، الطلبات (جدول: بحث+فلاتر+أعمدة+pagination+صفحة عرض، من غير تعديل) + «افتح في ibusiness»
[ ]P3 المستخدمين والأدوار والصلاحيات (permissions.ts، شاشة أدوار، حدود المنح، قفل، سجل دخول)
[ ]P4 الجداول: فلاتر/اختيار أعمدة/pagination/Combo اقتراحات/إخفاء من غير حذف/زرار «على الموقع» (site-links)/تبويب SEO للصفحات/سجل تغييرات من→إلى/عدم وجود نص ثابت
[ ]P5 جداول جديدة بقاعدة §17: قنوات التواصل (contact-channels بخرائط GPS)، رسايل الفورم، العملاء (قراءة)، سكريبتات/meta
[ ]P6 زرار إعادة الضبط، صفحة النشاط، سجل الأخطاء، بطاقة «محتاج انتباهك»، نشر/تحديث
[ ]P7 واجهة إنجليزية كاملة + اختبار عروض 1440/1024/768/390
مطلب المستخدم (تحديث): "جهز التفاصيل كلها واتحرك المهم كل قوانين كلها مش عايز ارجع اقول ليه قانون كلود مطبقش هنا / خد نسخه وراجعها وانت بتعمل الخطه كويس جدا واكتب الخطه كلها بكل تفاصيل لكود قبل التنفيذ"
PROGRESS16: [x]نسخ القواعد [x]4 digests في docs/plan/digest-{1..4}.md [x]جرد الموقع (§3 في الخطة) [x]docs/plan/DASHBOARD-PLAN.md (قرارات D1-D11، معمارية بالكود، مراحل P0-P9، مصفوفة تتبع لكل قاعدة، ملحق مراجعة) [x]فحص تغطية: كل قاعدة من الـ63 + المصفوفة [x]المالك قال "ابدأ التنفيذ" [x]P0 (نسخة احتياطية متحققة backups/، entities.ts موسّع + اختبار بنية، rules.ts مشترك، listPage آمن، migration 005، check-rules ratchet، MediaImage، audit-hardcoded: 193 سطر عربي ثابت في 27 ملف = هدف P7، npm test = 12 نجاح) [x]P2 (roles/role_permissions/user_roles، permissions.ts مصدر واحد، requirePerm في كل action وصفحة، دخول باسم مستخدم، شاشات المستخدمين والأدوار (حد المنح، لا إيقاف النفس، الأدمن الأعلى محمي)، حسابي، سايدبار/بحث/أماكن حسب الصلاحية، 18 اختبار، اتجرّب بمتصفح على نسخة DB) [x]P3 (audit append-only بترجر DB + redact أسرار + request_id/ip_hash، سجل كل سجل من←إلى + رجّع النسخة، صفحة المراجعة بفلاتر وترقيم، error_logs (بصمة+عدّاد+فتح تلقائي+تنظيف 14 يوم)، /api/client-logs، onRequestError، صفحة الأخطاء (تم الحل/إعادة فتح/حذف بتأكيد)، ConfirmForm، created_by/updated_by، 22 اختبار) [x]P4 (محرك الجداول: بحث/فلاتر/نطاق تاريخ بتوقيت القاهرة/فرز/ترقيم/تبديل جدول-كروت في الـ URL، عدّادات، datetime.ts، deleteForever/suggest/usagesOf، 26 اختبار؛ ناقص: تصدير Excel وأعمدة قابلة للاختيار وحذف نهائي من السلة في P5) [x]P5 (تبويب SEO بعدّاد حروف، زرار «على الموقع» في القايمة والتعديل، حذف نهائي من السلة بتأكيد وصلاحية .delete، تصدير Excel مفلتر ومتسجّل، اختيار الأعمدة؛ مؤجّل: تعبئة SEO بالـ AI لأنه محتاج مفتاح) [x]P6 (صفحات عرض فقط للمنتجات/الأقسام/العروض/الطلبات، ext_orders + sync للطلبات + endpoint /icafe/orders في ibusiness (غير مرتكب)، webhook للطلبات) [x]P7 (contact_channels+GPS, form_messages, custom_scripts، ui_texts و122+87 مفتاح، 0 نص ثابت) [x]P8 (محتاج انتباهك، زرار إعادة الضبط، SERVER-REQUIREMENTS) [x]P9 (DELIVERY-MATRIX؛ ناقص Lighthouse وAI)
قرار المالك (2026-12-02): "احنا موقعنا عربي بس" → الموقع عربي فقط. نتيجة: ما فيش أعمدة _en ولا ترجمة محتوى، وقواعد "عربي+إنجليزي لكل سجل" و"alt بلغتين" و"hreflang" و"مبدّل لغة المحتوى" بتتطبق بنسخة عربية بس. واجهة اللوحة عربية (RTL)؛ مرحلة P7 (واجهة إنجليزية) اتلغت لحد ما المالك يطلب. قواعد اللغة (23: تغيير اللغة ما يفضّيش الكاش) بتتسجل "لا تنطبق: لغة واحدة" في مصفوفة الخطة.
