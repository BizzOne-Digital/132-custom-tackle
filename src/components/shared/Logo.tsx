import Image from "next/image";
import Link from "next/link";
import { LOGO_URL } from "@/config/site";

/** Original client logo — not recolored or redesigned. */
export function Logo({ src = LOGO_URL, className = "h-14 w-auto", priority }: { src?: string; className?: string; priority?: boolean }) {
  return (
    <Link href="/" aria-label="132 Custom Tackle home" className="inline-flex shrink-0 items-center">
      <Image src={src} alt="132 Custom Tackle" width={600} height={302} className={className} priority={priority} />
    </Link>
  );
}
