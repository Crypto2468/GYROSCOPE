
import sanitizeHtml from "sanitize-html";
import type { JSONContent } from "@tiptap/core";
import { slugify } from "./text";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Serialises the editor's JSON for the node and mark types the editor allows. Unknown types are dropped. */
function toHtml(node: JSONContent): string {
  const kids = () => (node.content ?? []).map(toHtml).join("");
  switch (node.type) {
    case "doc":
      return kids();
    case "paragraph":
      return `<p>${kids()}</p>`;
    case "heading": {
      const level = node.attrs?.level === 3 ? 3 : 2;
      return `<h${level}>${kids()}</h${level}>`;
    }
    case "bulletList":
      return `<ul>${kids()}</ul>`;
    case "orderedList":
      return `<ol>${kids()}</ol>`;
    case "listItem":
      return `<li>${kids()}</li>`;
    case "blockquote":
      return `<blockquote>${kids()}</blockquote>`;
    case "horizontalRule":
      return "<hr>";
    case "hardBreak":
      return "<br>";
    case "image": {
      const src = typeof node.attrs?.src === "string" ? node.attrs.src : "";
      if (!src) return "";
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : "";
      return `<img src="${esc(src)}" alt="${esc(alt)}">`;
    }
    case "text": {
      let out = esc(node.text ?? "");
      for (const mark of node.marks ?? []) {
        if (mark.type === "bold") out = `<strong>${out}</strong>`;
        else if (mark.type === "italic") out = `<em>${out}</em>`;
        else if (mark.type === "underline") out = `<u>${out}</u>`;
        else if (mark.type === "strike") out = `<s>${out}</s>`;
        else if (mark.type === "code") out = `<code>${out}</code>`;
        else if (mark.type === "link" && typeof mark.attrs?.href === "string") out = `<a href="${esc(mark.attrs.href)}">${out}</a>`;
      }
      return out;
    }
    default:
      return kids();
  }
}

/**
 * Turns editor JSON into safe HTML for the public site.
 * Output is sanitised with a strict allow-list, and h2/h3 get ids for the
 * table of contents.
 */
export function renderArticleHtml(json: JSONContent): string {
  const raw = toHtml(json);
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
