import StarterKit from "@tiptap/starter-kit";
import type { DocNode } from "@/lib/api-types";

/** Editor extensions for the admin editor: headings, bold/italic/underline/strike, lists, quotes, dividers, links. No images. */
export function editorExtensions() {
  return [
    StarterKit.configure({
      heading: { levels: [2, 3] },
      codeBlock: false,
      link: {
        openOnClick: false,
        autolink: true,
        protocols: ["http", "https", "mailto"],
        HTMLAttributes: { rel: "noopener noreferrer" },
      },
    }),
  ];
}

export function textFromJson(node: DocNode | null | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.text ?? "";
  return (node.content ?? []).map(textFromJson).join(node.type === "paragraph" || node.type === "heading" ? "\n" : " ");
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}
