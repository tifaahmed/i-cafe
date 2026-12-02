// Every repeating thing on the site is a table the dashboard can add to, hide, reorder and trash.
export type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "url" | "image" | "select" | "number" | "parent";
  options?: [string, string][];
  required?: boolean;
  hint?: string;
};
export type Entity = {
  key: string;            // url segment
  table: string;
  label: string;          // singular
  plural: string;
  group: "محتوى الموقع";
  fields: Field[];
  title: string;          // column shown as the record's name
  extra?: string[];       // more columns shown in the list
  searchable: string[];   // text columns searched by "where is this text?"
  publicUrl?: (row: Record<string, unknown>) => string | null;
};

const ICONS: [string, string][] = [["truck", "شاحنة"], ["payment", "دفع"], ["cup", "فنجان"], ["shield", "درع"], ["bean", "حبة بن"]];
export const NAV_LOCATIONS: [string, string][] = [["header", "الهيدر (القائمة العلوية)"], ["footer_shop", "الفوتر — تسوّق"], ["footer_help", "الفوتر — مساعدة"]];

export const entities: Entity[] = [
  {
    key: "nav", table: "nav_links", label: "رابط قائمة", plural: "روابط القوائم", group: "محتوى الموقع", title: "label", extra: ["location", "href"],
    searchable: ["label", "href"],
    fields: [
      { name: "location", label: "مكان القائمة", type: "select", options: NAV_LOCATIONS, required: true },
      { name: "parent_id", label: "تابع لرابط (قائمة منسدلة)", type: "parent", hint: "اتركه فاضي لو رابط رئيسي." },
      { name: "label", label: "النص", type: "text", required: true },
      { name: "href", label: "الرابط", type: "url", required: true, hint: "مثال: /pages/about أو https://…" },
    ],
  },
  {
    key: "faq", table: "faq_items", label: "سؤال", plural: "الأسئلة الشائعة", group: "محتوى الموقع", title: "question",
    searchable: ["question", "answer"],
    fields: [
      { name: "question", label: "السؤال", type: "text", required: true },
      { name: "answer", label: "الإجابة", type: "textarea", required: true },
    ],
  },
  {
    key: "tiles", table: "home_tiles", label: "بلاطة", plural: "بلاطات الصفحة الرئيسية", group: "محتوى الموقع", title: "title", extra: ["href"],
    searchable: ["title", "text", "href"],
    fields: [
      { name: "title", label: "العنوان", type: "text", required: true },
      { name: "text", label: "وصف قصير", type: "text" },
      { name: "href", label: "الرابط", type: "url", required: true },
      { name: "image", label: "الصورة", type: "image" },
    ],
  },
  {
    key: "services", table: "service_items", label: "خدمة", plural: "الخدمات", group: "محتوى الموقع", title: "title", extra: ["href"],
    searchable: ["title", "text", "href"],
    fields: [
      { name: "title", label: "العنوان", type: "text", required: true },
      { name: "text", label: "الوصف", type: "text" },
      { name: "href", label: "الرابط", type: "url", required: true },
      { name: "icon", label: "الأيقونة", type: "select", options: ICONS },
    ],
  },
  {
    key: "pages", table: "pages", label: "صفحة", plural: "الصفحات", group: "محتوى الموقع", title: "title", extra: ["slug"],
    searchable: ["title", "slug", "body", "meta_description"],
    publicUrl: (r) => (String(r.slug).endsWith("-policy") && r.slug === "privacy-policy" ? `/policies/${r.slug}` : `/pages/${r.slug}`),
    fields: [
      { name: "title", label: "عنوان الصفحة", type: "text", required: true },
      { name: "slug", label: "الرابط (slug)", type: "text", required: true, hint: "حروف إنجليزية وأرقام وشرطات، مثال: about" },
      { name: "body", label: "المحتوى", type: "textarea", hint: "HTML مسموح (عناوين وفقرات وروابط)." },
      { name: "meta_description", label: "وصف محركات البحث", type: "text" },
    ],
  },
  {
    key: "redirects", table: "redirects", label: "تحويل", plural: "تحويلات الروابط القديمة", group: "محتوى الموقع", title: "from_path", extra: ["to_path"],
    searchable: ["from_path", "to_path"],
    fields: [
      { name: "from_path", label: "الرابط القديم", type: "url", required: true, hint: "مثال: /products/espresso (بدون ? وما بعدها)" },
      { name: "to_path", label: "يتحوّل إلى", type: "url", required: true, hint: "مثال: /collections/all أو /products/اسم-المنتج-الجديد" },
    ],
  },
];
export const entity = (key: string) => entities.find((e) => e.key === key);

// Settings groups = the fixed texts/images of the home page and the site (one form each).
export type Group = { key: "hero" | "banner" | "brewing" | "sections" | "site"; label: string; fields: Field[] };
const f = (name: string, label: string, type: Field["type"] = "text", hint?: string): Field => ({ name, label, type, hint });
export const groupsDef: Group[] = [
  { key: "hero", label: "البانر الرئيسي (Hero)", fields: [f("heading", "العنوان"), f("text", "النص", "textarea"), f("button_label", "نص الزر"), f("button_href", "رابط الزر", "url"), f("secondary_label", "نص الرابط الثانوي"), f("secondary_href", "رابط الثانوي", "url"), f("note", "سطر صغير تحت الأزرار"), f("image_desktop", "صورة الديسكتوب", "image"), f("image_mobile", "صورة الموبايل", "image")] },
  { key: "banner", label: "بانر البن التركي", fields: [f("heading", "العنوان"), f("text", "النص", "textarea"), f("fact1", "معلومة ١"), f("fact2", "معلومة ٢"), f("fact3", "معلومة ٣"), f("button_label", "نص الزر"), f("button_href", "رابط الزر", "url"), f("image_desktop", "صورة الديسكتوب", "image"), f("image_mobile", "صورة الموبايل", "image")] },
  { key: "brewing", label: "قسم التحضير", fields: [f("heading", "العنوان"), f("text", "النص", "textarea"), f("link1_title", "رابط ١ — عنوان"), f("link1_text", "رابط ١ — وصف"), f("link1_href", "رابط ١", "url"), f("link2_title", "رابط ٢ — عنوان"), f("link2_text", "رابط ٢ — وصف"), f("link2_href", "رابط ٢", "url"), f("image", "الصورة", "image")] },
  { key: "sections", label: "عناوين أقسام الصفحة الرئيسية", fields: [f("tiles_heading", "عنوان البلاطات"), f("products_heading", "عنوان المنتجات"), f("products_text", "وصف المنتجات"), f("picks_heading", "عنوان «اخترنا لك»"), f("picks_text", "وصف «اخترنا لك»"), f("offers_heading", "عنوان العروض"), f("faq_heading", "عنوان الأسئلة"), f("features_text", "نص المميزات", "textarea")] },
  { key: "site", label: "الموقع (عنوان، لوجو، فوتر)", fields: [f("title", "عنوان الموقع (SEO)"), f("description", "وصف الموقع (SEO)", "textarea"), f("logo", "اللوجو", "image"), f("footer_tagline", "شعار الفوتر"), f("newsletter_heading", "عنوان النشرة"), f("newsletter_text", "نص النشرة"), f("copyright", "حقوق النشر")] },
];
