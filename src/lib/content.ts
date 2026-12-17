import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";

/** Editor extensions, shared by the admin editor and the server renderer. */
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
    Image.configure({ inline: false, allowBase64: false }),
  ];
}

export { textFromJson, readingMinutes, slugify } from "./text";
