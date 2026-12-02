import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

/** Product text written in ibusiness (markdown with emoji, sometimes HTML) → safe HTML. */
export function richText(src: string): string {
  if (!src.trim()) return "";
  const text = src.replace(/\r\n?/g, "\n").replace(/^[ \t]*(✅|✔️|☑️|✔)[ \t]*/gm, "- $1 "); // ✅ lines become a tidy list
  const html = marked.parse(text, { gfm: true, breaks: true, async: false }) as string;
  return sanitizeHtml(html, {
    allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "ul", "ol", "li", "h2", "h3", "h4", "blockquote", "hr", "a", "span", "table", "thead", "tbody", "tr", "th", "td"],
    allowedAttributes: { a: ["href", "rel", "target"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    transformTags: { a: sanitizeHtml.simpleTransform("a", { rel: "noopener nofollow", target: "_blank" }), h1: "h2" },
  });
}
