import { MapPin } from "lucide-react";
import { InstagramIcon } from "./Icons";
import type { SiteSettingsData } from "@/config/site";

export function AnnouncementBar({ s }: { s: SiteSettingsData }) {
  if (!s.announcement.enabled) return null;
  return (
    <div className="bg-gradient-to-r from-dark-purple via-deep to-glow text-white">
      <div className="container-x flex h-9 items-center justify-between gap-4 font-display text-[15px] font-semibold tracking-wide">
        <span className="hidden items-center gap-1.5 md:flex"><MapPin className="h-4 w-4" />{s.announcement.left}</span>
        <span className="mx-auto md:mx-0">{s.announcement.center}</span>
        <a href={s.contact.instagramUrl} target="_blank" rel="noopener noreferrer" className="hidden items-center gap-1.5 hover:text-white/80 md:flex">
          <InstagramIcon className="h-4 w-4" /> @{s.contact.instagram}
        </a>
      </div>
    </div>
  );
}
