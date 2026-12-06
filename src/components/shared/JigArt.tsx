/**
 * Illustrative SVG jig rendering (NOT an exact product representation).
 * Used until client-approved product photography is uploaded.
 */
export function JigArt({ color = "#171717", skirt, className = "", variant = "swing", hookColor = "#1f1f1f", title }: {
  color?: string; skirt?: string[]; className?: string; variant?: "swing" | "swim"; hookColor?: string; title?: string;
}) {
  const light = isLight(color);
  const id = Math.abs(hash(color + (skirt?.join("") ?? "") + variant)).toString(36);
  return (
    <svg viewBox="0 0 240 200" className={className} role="img" aria-label={title ?? "Illustration of a football jig"}>
      <defs>
        <radialGradient id={`g${id}`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor={light ? "#ffffff" : mix(color, "#ffffff", 0.35)} />
          <stop offset="55%" stopColor={color} />
          <stop offset="100%" stopColor={mix(color, "#000000", 0.55)} />
        </radialGradient>
      </defs>
      {variant === "swing" ? (
        <>
          {/* articulated hook */}
          <path d="M128 92 C 150 70, 168 40, 176 22 C 184 6, 206 10, 204 28 C 202 40, 192 44, 186 40" fill="none" stroke={hookColor} strokeWidth="5" strokeLinecap="round" />
          <path d="M186 40 l -3 -9 l 9 3" fill="none" stroke={hookColor} strokeWidth="4" />
          <circle cx="128" cy="96" r="9" fill="none" stroke="#a1a1aa" strokeWidth="4" />
        </>
      ) : (
        <>
          {skirt && skirt.map((c, i) => (
            <path key={i} d={`M138 112 C 170 ${100 + i * 6}, 200 ${96 + i * 9}, 232 ${88 + i * 12}`} stroke={c} strokeWidth="5" fill="none" strokeLinecap="round" opacity=".95" />
          ))}
          {skirt && skirt.map((c, i) => (
            <path key={`b${i}`} d={`M138 118 C 172 ${126 + i * 4}, 204 ${132 + i * 6}, 230 ${140 + i * 8}`} stroke={c} strokeWidth="4" fill="none" strokeLinecap="round" opacity=".85" />
          ))}
          <path d="M120 100 C 150 80, 170 50, 180 34" fill="none" stroke={hookColor} strokeWidth="5" strokeLinecap="round" />
          <path d="M120 92 l 14 -6" stroke="#52525b" strokeWidth="6" strokeLinecap="round" />
        </>
      )}
      {/* football head */}
      <ellipse cx="80" cy="116" rx="62" ry="44" fill={`url(#g${id})`} stroke={mix(color, "#000", 0.6)} strokeWidth="2" />
      <path d="M22 116 C 50 104, 110 104, 140 116" stroke={mix(color, "#000", 0.45)} strokeWidth="3" fill="none" opacity=".6" />
      <ellipse cx="58" cy="96" rx="20" ry="8" fill="#fff" opacity={light ? 0.6 : 0.18} />
      <circle cx="122" cy="102" r="6" fill="#0a0a0a" /><circle cx="123.5" cy="100.5" r="2" fill="#fff" opacity=".7" />
    </svg>
  );
}

function hash(s: string) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h; }
function rgb(h: string) { const n = parseInt(h.replace("#", "").padEnd(6, "0").slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function isLight(h: string) { const [r, g, b] = rgb(h); return 0.299 * r + 0.587 * g + 0.114 * b > 186; }
function mix(a: string, b: string, t: number) {
  const A = rgb(a), B = rgb(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
