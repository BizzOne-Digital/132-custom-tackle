import { BrushSwoosh } from "./Brush";
export function SectionHeading({ title, sub, dark, center }: { title: React.ReactNode; sub?: React.ReactNode; dark?: boolean; center?: boolean }) {
  return (
    <div className={center ? "text-center" : ""}>
      <h2 className={`h-display text-4xl sm:text-5xl lg:text-6xl ${dark ? "text-white" : "text-ink"}`}>{title}</h2>
      <BrushSwoosh className={`mt-2 h-4 w-40 ${center ? "mx-auto" : ""}`} />
      {sub && <p className={`mt-3 max-w-2xl text-base sm:text-lg ${dark ? "text-zinc-300" : "text-muted"} ${center ? "mx-auto" : ""}`}>{sub}</p>}
    </div>
  );
}
