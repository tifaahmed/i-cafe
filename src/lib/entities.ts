// Every repeating thing on the site is a table the dashboard can add to, hide, reorder and trash.
export type FieldType = "text" | "textarea" | "markdown" | "url" | "slug" | "phone" | "email" | "number" | "bool" | "date" | "select" | "icon" | "image" | "color" | "parent" | "relation" | "gps";
export type Field = {
  name: string;
  label: string;
  type: FieldType;
  options?: [string, string][];
  required?: boolean;
  hint?: string;
  maxLength?: number;
  unique?: boolean;
  secret?: boolean;                 // never searched, listed or logged in clear
  seo?: "title" | "description";    // counts toward the SEO tab limits (title <= 58, description 70-160)
  relation?: { entity: string; many?: boolean };
  readonlyAfterPublish?: boolean;   // slug: locked after the first publish
};

/** Sidebar groups, in order. One list drives the sidebar, the places search and the breadcrumbs. */
export const NAV_GROUPS = ["محتوى الموقع", "نصوص وصور الموقع", "المتجر (من ibusiness)", "العملاء والرسائل", "الإعدادات", "النظام"] as const;
export type GroupKey = (typeof NAV_GROUPS)[number];

export type SiteLink = { label: string; url: string };
export type Entity = {
  key: string;            // url segment
  table: string;
  label: string;          // singular
  plural: string;
  group: GroupKey;
  icon: string;           // sidebar / places-search icon name
  color: string;          // its colour
  perm: string;           // permission resource name (verbs: view, create, edit, hide, trash, restore, delete, export)
  hidden: boolean;        // rows can be hidden from the site without deleting (the `published` switch)
  sortable: boolean;      // rows are ordered by hand
  trash: boolean;         // soft delete -> joins the single combined trash
  seo: boolean;           // every row is a public page -> has the SEO tab
  siteLinks: (row: Record<string, unknown>) => SiteLink[];   // "On the site" buttons; [] = the row has no public page of its own
  children?: { entity: string; fk: string; onDelete: "block" | "trash" }[];   // delete shows these first
  superOnly?: boolean;    // only the top admin may use it (custom scripts)
  external?: false;       // ibusiness data is read-only and lives outside this registry
  fields: Field[];
  title: string;          // column shown as the record's name
  extra?: string[];       // more columns shown in the list
  searchable: string[];   // text columns searched by "where is this text?"
  };

const ICONS: [string, string][] = [["truck", "شاحنة"], ["payment", "دفع"], ["cup", "فنجان"], ["shield", "درع"], ["bean", "حبة بن"]];
export const NAV_LOCATIONS: [string, string][] = [["header", "الهيدر (القائمة العلوية)"], ["footer_shop", "الفوتر — تسوّق"], ["footer_help", "الفوتر — مساعدة"]];

export const CHANNEL_KINDS: [string, string][] = [["phone", "تليفون"], ["whatsapp", "واتساب"], ["email", "إيميل"], ["facebook", "فيسبوك"], ["instagram", "إنستجرام"], ["tiktok", "تيك توك"], ["youtube", "يوتيوب"], ["x", "إكس (تويتر)"], ["website", "موقع"], ["location", "فرع / موقع جغرافي"]];
export const entities: Entity[] = [
  {
    key: "nav", group: "محتوى الموقع", icon: "menu", color: "#0ea5e9", perm: "nav", hidden: true, sortable: true, trash: true, seo: false, siteLinks: () => [{ label: "الصفحة الرئيسية", url: "/" }], children: [{ entity: "nav", fk: "parent_id", onDelete: "trash" }], table: "nav_links", label: "رابط قائمة", plural: "روابط القوائم", title: "label", extra: ["location", "href"],
    searchable: ["label", "href"],
    fields: [
      { name: "location", label: "مكان القائمة", type: "select", options: NAV_LOCATIONS, required: true },
      { name: "parent_id", label: "تابع لرابط (قائمة منسدلة)", type: "parent", hint: "اتركه فاضي لو رابط رئيسي." },
      { name: "label", label: "النص", type: "text", required: true },
      { name: "href", label: "الرابط", type: "url", required: true, hint: "رابط داخلي يبدأ بـ / أو رابط كامل يبدأ بـ https://" },
    ],
  },
  {
    key: "faq", group: "محتوى الموقع", icon: "help", color: "#8b5cf6", perm: "faq", hidden: true, sortable: true, trash: true, seo: false, siteLinks: () => [{ label: "الصفحة الرئيسية", url: "/#faq" }], table: "faq_items", label: "سؤال", plural: "الأسئلة الشائعة", title: "question",
    searchable: ["question", "answer"],
    fields: [
      { name: "question", label: "السؤال", type: "text", required: true },
      { name: "answer", label: "الإجابة", type: "textarea", required: true },
    ],
  },
  {
    key: "tiles", group: "محتوى الموقع", icon: "grid", color: "#f59e0b", perm: "tiles", hidden: true, sortable: true, trash: true, seo: false, siteLinks: () => [{ label: "الصفحة الرئيسية", url: "/" }], table: "home_tiles", label: "بلاطة", plural: "بلاطات الصفحة الرئيسية", title: "title", extra: ["href"],
    searchable: ["title", "text", "href"],
    fields: [
      { name: "title", label: "العنوان", type: "text", required: true },
      { name: "text", label: "وصف قصير", type: "text" },
      { name: "href", label: "الرابط", type: "url", required: true },
      { name: "image", label: "الصورة", type: "image" },
    ],
  },
  {
    key: "services", group: "محتوى الموقع", icon: "truck", color: "#10b981", perm: "services", hidden: true, sortable: true, trash: true, seo: false, siteLinks: () => [{ label: "الصفحة الرئيسية", url: "/" }], table: "service_items", label: "خدمة", plural: "الخدمات", title: "title", extra: ["href"],
    searchable: ["title", "text", "href"],
    fields: [
      { name: "title", label: "العنوان", type: "text", required: true },
      { name: "text", label: "الوصف", type: "text" },
      { name: "href", label: "الرابط", type: "url", required: true },
      { name: "icon", label: "الأيقونة", type: "icon", options: ICONS },
    ],
  },
  {
    key: "pages", group: "محتوى الموقع", icon: "file", color: "#ef4444", perm: "pages", hidden: true, sortable: true, trash: true, seo: true, siteLinks: (r) => [{ label: "صفحة الموقع", url: r.slug === "privacy-policy" ? `/policies/${r.slug}` : `/pages/${r.slug}` }], table: "pages", label: "صفحة", plural: "الصفحات", title: "title", extra: ["slug"],
    searchable: ["title", "slug", "body", "meta_description"],
    fields: [
      { name: "title", label: "عنوان الصفحة", type: "text", required: true, seo: "title", maxLength: 58 },
      { name: "slug", label: "الرابط (slug)", type: "slug", required: true, hint: "حروف إنجليزية صغيرة وأرقام وشرطات فقط", seo: undefined, unique: true, readonlyAfterPublish: true },
      { name: "body", label: "المحتوى", type: "markdown", hint: "عناوين وفقرات وروابط وجداول؛ بيتنضّف قبل الحفظ." },
      { name: "meta_description", label: "وصف محركات البحث", type: "text", seo: "description", maxLength: 160 },
    ],
  },
  {
    key: "redirects", group: "محتوى الموقع", icon: "redirect", color: "#64748b", perm: "redirects", hidden: true, sortable: true, trash: true, seo: false, siteLinks: (r) => [{ label: "الرابط القديم", url: String(r.from_path) }], table: "redirects", label: "تحويل", plural: "تحويلات الروابط القديمة", title: "from_path", extra: ["to_path"],
    searchable: ["from_path", "to_path"],
    fields: [
      { name: "from_path", label: "الرابط القديم", type: "url", required: true, hint: "المسار القديم بدون ? وما بعدها، يبدأ بـ /" },
      { name: "to_path", label: "يتحوّل إلى", type: "url", required: true, hint: "المسار الجديد داخل الموقع، يبدأ بـ /" },
    ],
  },
  {
    key: "channels", group: "الإعدادات", icon: "phone", color: "#06b6d4", perm: "channels", hidden: true, sortable: true, trash: true, seo: false, siteLinks: () => [{ label: "صفحة اتصل بنا", url: "/contact" }], table: "contact_channels", label: "قناة تواصل", plural: "قنوات التواصل", title: "label", extra: ["kind", "value"],
    searchable: ["label", "value"],
    fields: [
      { name: "kind", label: "النوع", type: "select", required: true, options: CHANNEL_KINDS },
      { name: "label", label: "الاسم الظاهر", type: "text", required: true, maxLength: 80 },
      { name: "value", label: "القيمة (رقم / عنوان / رابط)", type: "text", required: true, maxLength: 300, hint: "التليفون والواتساب بصيغة +20… والإيميل عنوان صحيح والروابط تبدأ بـ https://" },
      { name: "lat", label: "خط العرض (GPS)", type: "gps", hint: "بين -90 و90. لو كتبت الإحداثيين هيظهر للقناة خريطة لوحدها." },
      { name: "lng", label: "خط الطول (GPS)", type: "gps", hint: "بين -180 و180" },
    ],
  },
  {
    key: "scripts", group: "الإعدادات", icon: "code", color: "#a855f7", perm: "scripts", hidden: true, sortable: true, trash: true, seo: false, superOnly: true, siteLinks: () => [{ label: "الصفحة الرئيسية", url: "/" }], table: "custom_scripts", label: "سكريبت", plural: "سكريبتات وأكواد التتبع", title: "name", extra: ["placement"],
    searchable: ["name"],
    fields: [
      { name: "name", label: "الاسم", type: "text", required: true, maxLength: 80 },
      { name: "placement", label: "مكان الإدراج", type: "select", required: true, options: [["head", "داخل head"], ["body_end", "آخر الصفحة"]] },
      { name: "code", label: "الكود", type: "textarea", required: true, maxLength: 20000, hint: "كود JavaScript فقط، من غير وسم <script>. بيتحط في كل صفحات الموقع. للأدمن الأعلى بس، وكل تغيير متسجّل." },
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
