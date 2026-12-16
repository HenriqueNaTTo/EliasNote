import { cn } from "@/lib/utils";

/**
 * Ilustrações vetoriais da landing page: ficam dentro dos cartões do quadro
 * interativo, nas prévias dos fluxos e na prévia do app. Tudo é SVG inline,
 * então o site continua 100% offline e sem requisições de imagens externas.
 */

const SVG_PROPS = {
  "aria-hidden": true,
  focusable: "false",
  preserveAspectRatio: "xMidYMid slice",
} as const;

/** Pôster geométrico com blocos de cor e traço livre. */
export function PosterArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 160" {...SVG_PROPS} className={cn("block h-full w-full", className)}>
      <rect width="240" height="160" fill="#f1ece2" />
      <rect x="0" y="76" width="146" height="84" fill="#1f6fe5" />
      <circle cx="98" cy="62" r="33" fill="#e33d2f" />
      <path d="M150 160 L150 98 L212 160 Z" fill="#2f8f6f" />
      <rect x="188" y="18" width="34" height="52" fill="#f2b705" />
      <path
        d="M28 104 C 70 80, 102 112, 150 86"
        fill="none"
        stroke="#111317"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="56" cy="120" r="8" fill="#f1ece2" />
      <circle cx="206" cy="128" r="6" fill="#f1ece2" opacity=".85" />
    </svg>
  );
}

/** Estudo orbital em preto e branco, com esfera sombreada. */
export function OrbitArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" {...SVG_PROPS} className={cn("block h-full w-full", className)}>
      <defs>
        <radialGradient id="landing-art-orbit-planet" cx="36%" cy="30%" r="78%">
          <stop offset="0%" stopColor="#f5f5f4" />
          <stop offset="42%" stopColor="#a5acb6" />
          <stop offset="78%" stopColor="#454c56" />
          <stop offset="100%" stopColor="#111419" />
        </radialGradient>
      </defs>
      <rect width="160" height="160" fill="#0b0d10" />
      <circle cx="80" cy="80" r="58" fill="none" stroke="#aeb6c2" strokeOpacity=".22" strokeDasharray="2 5" />
      <circle cx="80" cy="80" r="46" fill="url(#landing-art-orbit-planet)" />
      <circle cx="63" cy="63" r="9" fill="#1f2937" opacity=".35" />
      <circle cx="95" cy="94" r="13" fill="#111827" opacity=".3" />
      <circle cx="100" cy="60" r="6" fill="#111827" opacity=".32" />
      <circle cx="63" cy="98" r="5" fill="#f9fafb" opacity=".25" />
      <circle cx="132" cy="40" r="3" fill="#e5e7eb" />
      <circle cx="30" cy="118" r="2" fill="#d1d5db" opacity=".7" />
    </svg>
  );
}

/** Horizonte retrô: céu em degradê, lua crescente e montanhas. */
export function HorizonArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 150" {...SVG_PROPS} className={cn("block h-full w-full", className)}>
      <defs>
        <linearGradient id="landing-art-horizon-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0c6f86" />
          <stop offset="50%" stopColor="#1b8fa3" />
          <stop offset="72%" stopColor="#b98a9a" />
          <stop offset="88%" stopColor="#e8886b" />
          <stop offset="100%" stopColor="#7c2d4a" />
        </linearGradient>
        <linearGradient id="landing-art-horizon-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0d3d4e" />
          <stop offset="100%" stopColor="#071c28" />
        </linearGradient>
      </defs>
      <rect width="240" height="150" fill="url(#landing-art-horizon-sky)" />
      <circle cx="118" cy="46" r="24" fill="#d8f3ee" />
      <circle cx="129" cy="39" r="24" fill="#1c8698" />
      <path d="M0 108 L28 90 L52 102 L78 82 L104 102 L142 86 L172 104 L202 90 L240 108 Z" fill="#0b3a4a" opacity=".55" />
      <rect y="106" width="240" height="44" fill="url(#landing-art-horizon-sea)" opacity=".92" />
      <path d="M0 108 Q 40 101 80 108 T 160 108 T 240 108" fill="none" stroke="#f6c3a0" strokeOpacity=".5" strokeWidth="2" />
      <ellipse cx="118" cy="122" rx="12" ry="3" fill="#e8a48c" opacity=".45" />
    </svg>
  );
}

/** Esferas metálicas para a capa do cartão de vídeo. */
export function BubblesArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 140" {...SVG_PROPS} className={cn("block h-full w-full", className)}>
      <defs>
        <linearGradient id="landing-art-bubbles-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f4f6f9" />
          <stop offset="100%" stopColor="#c7ced9" />
        </linearGradient>
        <radialGradient id="landing-art-bubbles-sphere" cx="34%" cy="30%" r="76%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="38%" stopColor="#d4dae3" />
          <stop offset="76%" stopColor="#6b7480" />
          <stop offset="100%" stopColor="#1c2027" />
        </radialGradient>
      </defs>
      <rect width="240" height="140" fill="url(#landing-art-bubbles-bg)" />
      <circle cx="56" cy="82" r="34" fill="url(#landing-art-bubbles-sphere)" />
      <circle cx="112" cy="50" r="17" fill="url(#landing-art-bubbles-sphere)" />
      <circle cx="158" cy="90" r="25" fill="url(#landing-art-bubbles-sphere)" />
      <circle cx="202" cy="44" r="12" fill="url(#landing-art-bubbles-sphere)" />
      <circle cx="214" cy="112" r="8" fill="url(#landing-art-bubbles-sphere)" />
      <circle cx="128" cy="112" r="5" fill="url(#landing-art-bubbles-sphere)" />
      <circle cx="22" cy="30" r="4" fill="url(#landing-art-bubbles-sphere)" />
    </svg>
  );
}

const PIXEL_HERO_ROWS = [
  "....rrrr....",
  "...rccccr...",
  "..rccccccr..",
  "..rcvvvccr..",
  "..rcvkvvcr..",
  "..rccccccr..",
  "...rcooor...",
  "....rrrr....",
  "..bbbbbbbb..",
  ".bbccbbccbb.",
  "..bbbbbbbb..",
  "...bb..bb...",
  "..bbb..bbb..",
  "...rr..rr...",
] as const;

const PIXEL_HERO_PALETTE: Record<string, string> = {
  r: "#c9483a",
  c: "#f0e8d8",
  v: "#3ba7bd",
  k: "#12171d",
  o: "#f29b38",
  b: "#2a6a86",
};

/** Herói em pixel art desenhado célula a célula em SVG. */
export function PixelHeroArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 14" {...SVG_PROPS} className={cn("block h-full w-full", className)}>
      <rect width="12" height="14" fill="#0f2a38" />
      {PIXEL_HERO_ROWS.flatMap((row, y) =>
        Array.from(row).map((cell, x) => {
          const fill = PIXEL_HERO_PALETTE[cell];
          if (!fill) return null;
          return <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={fill} />;
        }),
      )}
    </svg>
  );
}

/** Mapa de fase em plataformas 2D para a prévia de level design. */
export function LevelMapArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 140" {...SVG_PROPS} className={cn("block h-full w-full", className)}>
      <defs>
        <linearGradient id="landing-art-level-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10233b" />
          <stop offset="100%" stopColor="#1d3c5c" />
        </linearGradient>
      </defs>
      <rect width="240" height="140" fill="url(#landing-art-level-sky)" />
      <circle cx="206" cy="28" r="14" fill="#f6e7b4" opacity=".85" />
      <path
        d="M32 84 C 58 52, 86 92, 112 66 S 160 34, 194 46"
        fill="none"
        stroke="#7dd3fc"
        strokeWidth="2"
        strokeDasharray="4 4"
        opacity=".7"
      />
      <rect x="0" y="114" width="240" height="26" fill="#122236" />
      <rect x="16" y="94" width="60" height="7" fill="#3d5f84" />
      <rect x="96" y="76" width="44" height="7" fill="#3d5f84" />
      <rect x="164" y="58" width="60" height="7" fill="#3d5f84" />
      <rect x="118" y="52" width="6" height="7" fill="#f2b705" />
      <path d="M184 58 L184 38 L198 44 L184 50 Z" fill="#f2b705" />
      <rect x="32" y="84" width="10" height="10" fill="#f0e8d8" />
      <rect x="34" y="87" width="6" height="4" fill="#3ba7bd" />
      <circle cx="112" cy="68" r="4" fill="#f29b38" />
      <circle cx="140" cy="68" r="3" fill="#f29b38" opacity=".8" />
      <circle cx="176" cy="68" r="5" fill="#e33d2f" />
      <circle cx="176" cy="67" r="1.4" fill="#f0e8d8" />
      <rect x="60" y="108" width="8" height="6" fill="#3d5f84" opacity=".6" />
      <rect x="146" y="108" width="8" height="6" fill="#3d5f84" opacity=".6" />
    </svg>
  );
}
