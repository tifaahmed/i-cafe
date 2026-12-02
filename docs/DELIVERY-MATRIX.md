# مصفوفة التسليم — لوحة تحكم iCafe (`/ibusinessc`)

| القاعدة | أين اتطبقت | دليل |
|---|---|---|
| منتجات/طلبات/عروض/أقسام ibusiness للعرض فقط | `/ibusinessc/ib/*`، جدول `ext_*` للقراءة، مزامنة من ibusiness | لا يوجد حفظ أو حذف لها |
| كل متكرر جدول قابل للإضافة والحذف | `entities.ts`: روابط القوائم، أسئلة، بلاطات، خدمات، صفحات، تحويلات، قنوات تواصل، سكريبتات | `tests/structure.test.mts` |
| النصوص المكتوبة في الكود | `ui_texts` + `src/lib/ui/*` (0 سطر عربي ثابت) | `node scripts/audit-hardcoded.mjs` |
| صلاحيات `<قسم>.<عملية>` على السيرفر | `permissions.ts`، `requirePerm` في كل action وصفحة | `tests/permissions.test.mts` |
| سلة مهملات واحدة | `/ibusinessc/trash` | |
| حذف نهائي بتأكيد وصلاحية | `ConfirmForm` + `.delete` | |
| سجل مراجعة إضافة فقط (من ← إلى + رجوع) | trigger في DB + `history.ts` | `tests/audit.test.mts` |
| سجل أخطاء (سيرفر/عملية/متصفح) | `error_logs` + `/api/client-logs` + `onRequestError` | |
| البحثان في أول صفحة | `ContentSearch` + `PlacesSearch` (/ و Ctrl+K) | |
| زرار «على الموقع» | `siteLinks` في كل كيان (القايمة والتعديل) | |
| تبويب SEO | الصفحات: عنوان ≤58، وصف 70–160 يتفحص وقت الحفظ | |
| إخفاء بدون حذف + قنوات تواصل بخرائط GPS | `published` + `contact_channels` + `/contact` | |
| زرار إعادة الضبط (أدمن أعلى، بتأكيد) | `ResetButton` | |
| OTP/SMS | iCafe لا يرسل شيئًا؛ السياسة والاستثناءات في ibusiness وتتعرض في `/ibusinessc/otp` للأدمن الأعلى | تنبيه في «محتاج انتباهك» لو في استثناء |
| عربي فقط، توقيت القاهرة 12 ساعة | `datetime.ts` | |
| نسخ احتياطي قبل أي migration | `npm run backup` | |

## غير منفّذ / يحتاج قرار
- تعبئة SEO بالذكاء الاصطناعي، وبحث الأماكن بالـ AI: محتاجين مفتاح AI.
- فحص Lighthouse: لم يُجرَ.
- إعادة تشغيل سيرفر التطوير من زرار الضبط: غير منفّذ عمدًا (غير مناسب للإنتاج).
