import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/cn";

/**
 * Brand photo treatment: a restrained black-and-white grade with a faint warm
 * tint. It makes photos from different shoots sit together as one set.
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
      className={cn("object-cover", !keepColor && "grayscale-[0.85] sepia-[0.15] contrast-[1.05] brightness-[0.97]", className)}
    />
  );
}
