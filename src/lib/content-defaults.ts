// The site's own content as it stood when it was ported from Shopify. Seeded ONCE into SQLite
// (only when a table is empty); after that the dashboard owns it.
export const heroDefaults = {
  heading: "لكل مزاج، فنجان.",
  text: "بن تركي سادة أو محوج، فاتح أو وسط أو غامق. اختار فنجانك على ذوقك.",
  button_label: "تسوّق القهوة",
  button_href: "/collections/all",
  secondary_label: "ساعدني أختار",
  secondary_href: "#icafe-coffee-finder",
  note: "تركي • إسبريسو • قهوة سريعة • كاكاو",
  image_desktop: "/images/shop/icafe-hero-desktop-v2.png",
  image_mobile: "/images/shop/icafe-hero-mobile-v2.png",
};
export const bannerDefaults = {
  heading: "ريحة تفتح النفس. وفنجان على ذوقك.",
  text: "لذة القهوة التركية في تفاصيلها: تحميص تختاره، وتوليفة تناسب مزاجك. سادة بطعم البن الواضح، أو محوج بالحبهان لرائحة عطرية مميزة. من أول الرائحة لآخر رشفة، خلّي لحظتك بطعمك.",
  button_label: "اكتشف البن التركي",
  button_href: "/collections/frontpage",
  fact1: "3 درجات تحميص", fact2: "سادة أو محوج", fact3: "3 توليفات",
  image_desktop: "/images/shop/icafe-turkish-banner-desktop-v2.png",
  image_mobile: "/images/shop/icafe-turkish-banner-mobile-v2.png",
};
export const brewingDefaults = {
  heading: "من اختيار البن… لأول رشفة.",
  text: "فنجان تحبه يبدأ باختيار فاهمه. اعرف الفرق بين التحميص والتوليفة، وخد من دليلنا خطوات بسيطة لتحضير فنجان على مزاجك.",
  link1_title: "دليل اختيار القهوة", link1_text: "خطوات بسيطة تساعدك تختار وتحضّر.", link1_href: "/pages/coffee-guide",
  link2_title: "اكتشف حكايتنا", link2_text: "تعرّف على iCafe.", link2_href: "/pages/about",
  image: "/images/shop/icafe-editorial-brewing-2026.png",
};
export const sectionsDefaults = {
  tiles_heading: "اكتشف مذاقك المفضل",
  products_heading: "اكتشف قهوتك الجاية",
  products_text: "اختار من منتجاتنا، وضيف فنجانك الجاي لسلتك.",
  picks_heading: "اخترنا لك",
  picks_text: "مجموعة مختارة من منتجاتنا.",
  offers_heading: "عروض مميزة",
  faq_heading: "كل اللي محتاج تعرفه قبل طلبك",
  features_text: "التحميص بيغيّر طابع الفنجان، والتحويجة بتضيف لمسته العطرية. اختار التفاصيل اللي تشبه ذوقك.",
};
export const siteDefaults = {
  title: "iCafe | قهوتك، على مزاجك",
  description: "بن تركي سادة أو محوج، إسبريسو، قهوة سريعة التحضير وكاكاو. اختار فنجانك على ذوقك.",
  footer_tagline: "القهوة… على مزاجك... الكيف الحلال",
  newsletter_heading: "خليك قريب من iCafe",
  newsletter_text: "اشترك عشان تعرف جديد عالم القهوة.",
  copyright: "iCafe. جميع الحقوق محفوظة.",
  logo: "/images/shop/icafe-logo-transparent.png",
};

export const seedNav: { location: string; label: string; href: string; children?: [string, string][] }[] = [
  { location: "header", label: "الرئيسية", href: "/" },
  { location: "header", label: "القهوة", href: "/collections/all", children: [["البن التركي", "/collections/frontpage"], ["الإسبريسو", "/collections/اسبرسو"], ["القهوة سريعة الذوبان", "/collections/قهوة-سريعة-التحضير"], ["الكاكاو الخام", "/collections/كاكو"], ["بن تركي سادة", "/collections/turkish-coffee-plain"], ["بن تركي محوج", "/collections/turkish-coffee-cardamom"]] },
  { location: "header", label: "حكايتنا", href: "/pages/about" },
  { location: "header", label: "مكتبة القهوة", href: "/pages/coffee-library", children: [["اختار البن المناسب", "/pages/choose-turkish-coffee"], ["الأسعار والأوزان", "/pages/coffee-prices"]] },
  { location: "header", label: "تواصل معنا", href: "/pages/contact" },
  ...([["كل المنتجات", "/collections/all"], ["البن التركي", "/collections/frontpage"], ["الإسبريسو", "/collections/اسبرسو"], ["القهوة سريعة الذوبان", "/collections/قهوة-سريعة-التحضير"], ["الكاكاو الخام", "/collections/كاكو"], ["iCafe… قهوة على ذوقك", "/pages/about"]] as [string, string][]).map(([label, href]) => ({ location: "footer_shop", label, href })),
  ...([["الأسئلة الشائعة", "/pages/faq"], ["دليلك لاختيار القهوة وتحضيرها", "/pages/coffee-guide"], ["مكتبة القهوة", "/pages/coffee-library"], ["الأسعار والأوزان", "/pages/coffee-prices"], ["الشحن والتوصيل", "/pages/shipping-policy"], ["الاستبدال والاسترجاع", "/pages/refund-policy"], ["سياسة الخصوصية", "/policies/privacy-policy"], ["الشروط والأحكام", "/pages/terms-of-service"], ["تواصل معنا", "/pages/contact"]] as [string, string][]).map(([label, href]) => ({ location: "footer_help", label, href })),
];
export const seedFaq: [string, string][] = [
  ["الشحن بياخد وقت قد إيه؟", "مدة التوصيل التقديرية من يومين إلى 5 أيام عمل، وفقًا لسياسة الشحن. قيمة الشحن النهائية بتظهر قبل تأكيد الطلب."],
  ["أقدر أدفع عند الاستلام؟", "الدفع عند الاستلام متاح، وكمان الدفع الإلكتروني عن طريق Paymob. وسائل الدفع المتاحة بتظهر في خطوة الدفع."],
  ["أحافظ على البن إزاي بعد الفتح؟", "اقفل العبوة كويس واحفظها في مكان جاف وبارد، بعيد عن الشمس والحرارة والرطوبة."],
];
export const seedTiles: [string, string, string, string][] = [
  ["البن التركي", "سادة أو محوج، بدرجة التحميص اللي تحبها.", "/collections/frontpage", "/images/shop/icafe-editorial-brewing-2026.png"],
  ["اسبرسو", "100% أرابيكا، لفنجان مركز.", "/collections/اسبرسو", "/images/shop/icafe-editorial-espresso-2026.png"],
  ["قهوة سريعة التحضير", "قهوتك السريعة، من غير ماكينة.", "/collections/قهوة-سريعة-التحضير", "/images/shop/icafe-editorial-instant-2026.png"],
  ["كاكو", "للمشروبات ووصفات البيت.", "/collections/كاكو", "/images/shop/icafe-editorial-cocoa-2026.png"],
];
export const seedServices: [string, string, string, string][] = [
  ["الشحن والتوصيل", "اعرف المدة والتكلفة قبل تأكيد طلبك.", "/policies/shipping-policy", "truck"],
  ["طرق الدفع", "الدفع عند الاستلام والدفع الإلكتروني.", "/pages/faq", "payment"],
  ["الاستبدال والاسترجاع", "تواصل معنا للمساعدة بخصوص طلبك.", "/policies/refund-policy", "cup"],
];
