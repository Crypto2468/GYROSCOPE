import type { DocNode } from "./types.js";

/** Plain helpers for editor documents and slugs. */
export function textFromJson(node: DocNode | null | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.text ?? "";
  return (node.content ?? []).map(textFromJson).join(node.type === "paragraph" || node.type === "heading" ? "\n" : " ");
}

export const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

export function readingMinutes(text: string) {
  return Math.max(1, Math.round(wordCount(text) / 220));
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
