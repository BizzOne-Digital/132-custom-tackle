import Image from "next/image";
import { JigArt } from "./JigArt";

/** Shows real product image when available, else an illustrated placeholder. */
export function ProductVisual({ image, alt, family, color, skirt, sizes = "(min-width:1024px) 25vw, 50vw", priority }: {
  image?: string; alt: string; family: string; color?: string; skirt?: string[]; sizes?: string; priority?: boolean;
}) {
  if (image && !image.startsWith("/uploads/")) {
    return <Image src={image} alt={alt} fill sizes={sizes} priority={priority} className="object-contain p-4 transition-transform duration-500 group-hover:scale-105" />;
  }
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6 transition-transform duration-500 group-hover:scale-105">
      <JigArt variant={family === "swim" ? "swim" : "swing"} color={color ?? "#171717"} skirt={skirt ?? (family === "swim" ? ["#7C3AED", "#111", "#7C3AED", "#3f3f46"] : undefined)} className="h-full w-full drop-shadow-xl" title={alt} />
    </div>
  );
}
