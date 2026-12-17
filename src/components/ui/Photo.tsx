import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/cn";

/**
 * Brand photo treatment: mostly black-and-white with a faint warm (gold)
 * tint and slightly deeper blacks.
 * Pass `keepColor` to keep the original colours (e.g. food photography).
 */
export function Photo({
  className,
  keepColor = false,
  alt,
  ...props
}: Omit<ImageProps, "className"> & { className?: string; keepColor?: boolean }) {
  return (
    <Image
      {...props}
      alt={alt}
      className={cn("object-cover", !keepColor && "grayscale-[0.9] sepia-[0.18] contrast-[1.08] brightness-[0.9]", className)}
    />
  );
}
