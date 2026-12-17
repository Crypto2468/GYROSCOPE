
import { generateHTML } from "@tiptap/html/server";
import sanitizeHtml from "sanitize-html";
import type { JSONContent } from "@tiptap/core";
import { editorExtensions, slugify } from "./content";

/**
 * Turns editor JSON into safe HTML for the public site.
 * Output is sanitised with a strict allow-list, and h2/h3 get ids for the
 * table of contents.
 */
export function renderArticleHtml(json: JSONContent): string {
  const raw = generateHTML(json, editorExtensions());
  const clean = sanitizeHtml(raw, {
    allowedTags: ["h2", "h3", "p", "br", "strong", "em", "u", "s", "a", "ul", "ol", "li", "blockquote", "hr", "img", "code"],
    allowedAttributes: {
      a: ["href", "rel", "target"],
      img: ["src", "alt", "title", "width", "height", "loading", "decoding"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["https", "http"] },
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href ?? "#";
        const external = /^https?:\/\//.test(href);
        const out: Record<string, string> = external ? { href, rel: "noopener noreferrer", target: "_blank" } : { href };
        return { tagName, attribs: out };
      },
      img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: "lazy", decoding: "async" } }),
    },
  });
  // Add stable ids to headings for anchor links.
  const seen = new Map<string, number>();
  return clean.replace(/<(h[23])>(.*?)<\/\1>/g, (_m, tag: string, inner: string) => {
    const base = slugify(inner.replace(/<[^>]+>/g, "")) || "section";
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    const id = n ? `${base}-${n}` : base;
    return `<${tag} id="${id}">${inner}</${tag}>`;
  });
}

export function extractToc(html: string) {
  const out: { id: string; text: string; level: 2 | 3 }[] = [];
  for (const m of html.matchAll(/<h([23]) id="([^"]+)">(.*?)<\/h\1>/g)) {
    out.push({ level: Number(m[1]) as 2 | 3, id: m[2], text: m[3].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&") });
  }
  return out;
}
