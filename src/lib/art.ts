import type { Theme } from "@/store/ui";

export const COVER_KEYS = ["stargazing", "fadeaway", "nightwemet", "drift", "pines", "afterglow"];

/** Cover cadangan untuk lagu tanpa artwork. */
export function coverFor(seed: string) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return COVER_KEYS[h % COVER_KEYS.length];
}

function palette(theme: Theme) {
  const n = theme === "neutral";
  return {
    obs: "#171817",
    graph: "#292B29",
    forest: n ? "#242523" : "#1E2C23",
    pine: n ? "#333532" : "#2B4032",
    sage: n ? "#555650" : "#485E4F",
    stone: "#555650",
    warm: "#B6B2A8",
    ivory: "#EAE7DF",
    mist: n ? "#8B8983" : "#7D8B81",
    dusk: n ? "#3A3A3D" : "#2D3A33",
  };
}

export function artSVG(key: string, theme: Theme): string {
  const c = palette(theme);
  const hero = (s: string) =>
    `<svg viewBox="0 0 1000 320" preserveAspectRatio="xMidYMid slice" class="h-full w-full">${s}</svg>`;
  const tile = (s: string) =>
    `<svg viewBox="0 0 240 200" preserveAspectRatio="xMidYMid slice" class="h-full w-full">${s}</svg>`;
  const sq = (s: string) =>
    `<svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" class="h-full w-full">${s}</svg>`;

  const map: Record<string, string> = {
    hero_anime: hero(`
      <defs>
        <linearGradient id="skyA" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c.obs}"/><stop offset="45%" stop-color="${c.dusk}"/><stop offset="100%" stop-color="${c.warm}" stop-opacity="0.72"/></linearGradient>
        <linearGradient id="leftMask" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${c.obs}" stop-opacity="0.95"/><stop offset="44%" stop-color="${c.obs}" stop-opacity="0.74"/><stop offset="72%" stop-color="${c.forest}" stop-opacity="0.18"/><stop offset="100%" stop-color="${c.obs}" stop-opacity="0.35"/></linearGradient>
        <filter id="softBlur"><feGaussianBlur stdDeviation="2.5"/></filter>
      </defs>
      <rect width="1000" height="320" fill="url(#skyA)"/>
      <g filter="url(#softBlur)" opacity="0.55"><ellipse cx="620" cy="80" rx="180" ry="38" fill="${c.ivory}" opacity="0.32"/><ellipse cx="830" cy="130" rx="160" ry="44" fill="${c.warm}" opacity="0.35"/><ellipse cx="520" cy="150" rx="140" ry="26" fill="${c.ivory}" opacity="0.18"/></g>
      <g fill="${c.stone}" opacity="0.45" filter="url(#softBlur)"><rect x="740" y="185" width="38" height="140"/><rect x="786" y="135" width="48" height="190"/><rect x="842" y="165" width="36" height="160"/><rect x="888" y="110" width="54" height="220"/><rect x="950" y="150" width="45" height="180"/><rect x="680" y="210" width="50" height="120"/></g>
      <g transform="translate(460, 12)">
        <path d="M128 36 C78 24, 34 62, 22 108 C38 96, 52 94, 58 98 C36 118, 28 148, 30 176 C46 154, 62 146, 74 148 C62 178, 60 202, 66 226 L186 244 L222 172 C240 120, 206 46, 128 36 Z" fill="${c.obs}"/>
        <path d="M2 312 C28 248, 68 228, 122 222 L192 220 C226 238, 250 272, 266 312 Z" fill="${c.obs}"/>
        <path d="M72 232 L126 308 L182 228" fill="none" stroke="${c.sage}" stroke-width="2" opacity="0.45"/>
        <path d="M114 236 C126 210, 126 190, 114 168 L178 158 C184 190, 198 208, 214 232 Z" fill="${c.warm}" opacity="0.88"/>
        <path d="M128 66 C168 62, 196 86, 202 122 C205 138, 214 144, 212 150 C208 155, 204 156, 202 162 C200 172, 190 176, 178 176 C164 176, 148 168, 136 154 Z" fill="${c.ivory}" opacity="0.82"/>
        <path d="M118 46 C158 34, 198 52, 212 88 C196 82, 184 86, 178 96 C172 80, 152 72, 132 76 C142 94, 142 110, 132 128 C122 102, 114 78, 118 46 Z" fill="${c.obs}"/>
        <path d="M88 30 C134 10, 192 22, 224 68 C210 54, 190 48, 168 50 C142 52, 116 48, 88 30 Z" fill="${c.obs}"/>
        <path d="M168 122 Q180 127 190 121" fill="none" stroke="${c.obs}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M98 118 C92 52, 146 36, 178 72" fill="none" stroke="${c.graph}" stroke-width="11" stroke-linecap="round"/>
        <ellipse cx="116" cy="144" rx="28" ry="34" transform="rotate(-14 116 144)" fill="${c.obs}" stroke="${c.warm}" stroke-width="1.6" stroke-opacity="0.45"/>
        <ellipse cx="116" cy="144" rx="18" ry="23" transform="rotate(-14 116 144)" fill="${c.graph}" stroke="${c.sage}" stroke-width="1.2"/>
        <circle cx="116" cy="144" r="5" fill="${c.warm}" opacity="0.55"/>
      </g>
      <rect width="1000" height="320" fill="url(#leftMask)"/>`),

    hero_forest: hero(`
      <defs>
        <linearGradient id="skyF" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c.forest}"/><stop offset="55%" stop-color="${c.mist}"/><stop offset="100%" stop-color="${c.ivory}" stop-opacity="0.65"/></linearGradient>
        <linearGradient id="lmF" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${c.obs}" stop-opacity="0.95"/><stop offset="58%" stop-color="${c.obs}" stop-opacity="0.4"/><stop offset="100%" stop-color="${c.obs}" stop-opacity="0.1"/></linearGradient>
      </defs>
      <rect width="1000" height="320" fill="url(#skyF)"/>
      <circle cx="760" cy="96" r="54" fill="${c.ivory}" opacity="0.38"/>
      <path d="M0 210 L180 140 L360 195 L560 120 L740 182 L920 118 L1000 155 V320 H0 Z" fill="${c.sage}" opacity="0.55"/>
      <path d="M0 235 L210 175 L410 220 L650 158 L840 205 L1000 175 V320 H0 Z" fill="${c.pine}" opacity="0.82"/>
      <path d="M0 265 Q250 225 520 260 T1000 238 V320 H0 Z" fill="${c.obs}"/>
      <rect width="1000" height="320" fill="url(#lmF)"/>`),

    hero_city: hero(`
      <defs><linearGradient id="skyC" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c.obs}"/><stop offset="65%" stop-color="${c.pine}"/><stop offset="100%" stop-color="${c.obs}"/></linearGradient>
      <linearGradient id="lmC" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${c.obs}" stop-opacity="0.9"/><stop offset="55%" stop-color="${c.obs}" stop-opacity="0.2"/><stop offset="100%" stop-color="${c.obs}" stop-opacity="0"/></linearGradient></defs>
      <rect width="1000" height="320" fill="url(#skyC)"/>
      <circle cx="800" cy="84" r="34" fill="${c.ivory}" opacity="0.72"/>
      <circle cx="800" cy="84" r="68" fill="${c.ivory}" opacity="0.1"/>
      <g fill="${c.obs}" opacity="0.85"><rect x="520" y="130" width="52" height="190"/><rect x="590" y="95" width="44" height="225"/><rect x="650" y="150" width="60" height="170"/><rect x="730" y="120" width="38" height="200"/><rect x="790" y="165" width="64" height="155"/><rect x="875" y="105" width="50" height="215"/></g>
      <g fill="${c.ivory}" opacity="0.22"><rect x="602" y="120" width="6" height="6"/><rect x="614" y="140" width="6" height="6"/><rect x="890" y="130" width="6" height="6"/><rect x="902" y="165" width="6" height="6"/></g>
      <rect width="1000" height="320" fill="url(#lmC)"/>`),

    hero_mono: hero(`
      <rect width="1000" height="320" fill="${c.graph}"/>
      <polygon points="560,0 1000,0 1000,320 420,320" fill="${c.forest}"/>
      <circle cx="780" cy="160" r="118" fill="${c.obs}" stroke="${c.sage}" stroke-width="1.5"/>
      <circle cx="780" cy="160" r="88" fill="none" stroke="${c.warm}" stroke-width="0.8" opacity="0.35"/>
      <circle cx="780" cy="160" r="36" fill="${c.ivory}" opacity="0.9"/>
      <circle cx="780" cy="160" r="8" fill="${c.obs}"/>`),

    mix_daily: tile(`
      <defs><radialGradient id="rgD" cx="55%" cy="40%" r="65%"><stop offset="0%" stop-color="${c.warm}" stop-opacity="0.45"/><stop offset="100%" stop-color="${c.obs}"/></radialGradient></defs>
      <rect width="240" height="200" fill="url(#rgD)"/>
      <path d="M0 95 Q60 35 120 95 T240 95" fill="none" stroke="${c.ivory}" stroke-width="1.2" opacity="0.22"/>
      <g fill="${c.ivory}" opacity="0.9"><rect x="92" y="88" width="3" height="24" rx="1.5"/><rect x="99" y="76" width="3" height="48" rx="1.5"/><rect x="106" y="84" width="3" height="32" rx="1.5"/><rect x="113" y="68" width="3" height="64" rx="1.5"/><rect x="120" y="80" width="3" height="40" rx="1.5"/><rect x="127" y="74" width="3" height="52" rx="1.5"/><rect x="134" y="90" width="3" height="20" rx="1.5"/></g>`),

    mix_chill: tile(`
      <defs><linearGradient id="lgC" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c.dusk}"/><stop offset="60%" stop-color="${c.mist}"/><stop offset="100%" stop-color="${c.obs}"/></linearGradient></defs>
      <rect width="240" height="200" fill="url(#lgC)"/>
      <ellipse cx="95" cy="92" rx="68" ry="34" fill="${c.ivory}" opacity="0.45"/>
      <ellipse cx="155" cy="108" rx="76" ry="30" fill="${c.warm}" opacity="0.42"/>
      <ellipse cx="60" cy="130" rx="80" ry="26" fill="${c.pine}" opacity="0.65"/>`),

    mix_focus: tile(`
      <rect width="240" height="200" fill="${c.warm}"/>
      <polygon points="0,0 138,0 138,200 0,200" fill="${c.stone}"/>
      <polygon points="0,200 138,85 240,85 240,200" fill="${c.obs}"/>
      <line x1="138" y1="0" x2="138" y2="200" stroke="${c.ivory}" stroke-width="1.2" opacity="0.5"/>
      <line x1="138" y1="85" x2="240" y2="85" stroke="${c.sage}" stroke-width="1.5"/>`),

    mix_anime: tile(`
      <rect width="240" height="200" fill="${c.forest}"/>
      <circle cx="132" cy="78" r="54" fill="${c.ivory}" opacity="0.88"/>
      <circle cx="122" cy="68" r="10" fill="${c.warm}" opacity="0.3"/>
      <circle cx="152" cy="94" r="14" fill="${c.warm}" opacity="0.25"/>
      <path d="M88 200 C92 152, 102 128, 114 118 C108 106, 110 92, 122 90 C134 88, 138 102, 132 116 C146 126, 152 150, 158 200 Z" fill="${c.obs}"/>`),

    mix_indie: tile(`
      <defs><linearGradient id="lgI" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c.dusk}"/><stop offset="100%" stop-color="${c.obs}"/></linearGradient></defs>
      <rect width="240" height="200" fill="url(#lgI)"/>
      <g stroke="${c.sage}" stroke-width="1.4" fill="none"><path d="M72 200 Q74 150 64 118"/><path d="M120 200 Q116 140 126 104"/><path d="M168 200 Q164 155 174 128"/></g>
      <g fill="${c.ivory}" opacity="0.88"><circle cx="64" cy="116" r="10"/><circle cx="126" cy="102" r="12"/><circle cx="174" cy="126" r="9"/></g>
      <g fill="${c.stone}"><circle cx="64" cy="116" r="3.5"/><circle cx="126" cy="102" r="4"/><circle cx="174" cy="126" r="3"/></g>`),

    stargazing: sq(`
      <defs><linearGradient id="sg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c.dusk}"/><stop offset="55%" stop-color="${c.mist}"/><stop offset="100%" stop-color="${c.obs}"/></linearGradient></defs>
      <rect width="120" height="120" fill="url(#sg1)"/>
      <circle cx="84" cy="30" r="12" fill="${c.ivory}" opacity="0.75"/>
      <path d="M0 78 L42 50 L82 72 L120 56 V120 H0 Z" fill="${c.pine}"/>
      <path d="M0 92 L58 68 L120 88 V120 H0 Z" fill="${c.obs}"/>`),

    fadeaway: sq(`
      <defs><linearGradient id="fa1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c.forest}"/><stop offset="100%" stop-color="${c.obs}"/></linearGradient></defs>
      <rect width="120" height="120" fill="url(#fa1)"/>
      <circle cx="60" cy="46" r="18" fill="${c.warm}" opacity="0.45"/>
      <path d="M18 120 V74 L38 66 V120 Z M48 120 V56 L66 48 V120 Z M78 120 V68 L100 62 V120 Z" fill="${c.obs}"/>`),

    nightwemet: sq(`
      <rect width="120" height="120" fill="${c.forest}"/>
      <circle cx="60" cy="36" r="14" fill="${c.ivory}" opacity="0.65"/>
      <path d="M0 95 L22 52 L44 95 Z M36 95 L62 44 L88 95 Z M76 95 L98 58 L120 95 Z" fill="${c.obs}"/>
      <rect y="95" width="120" height="25" fill="${c.obs}"/>`),

    drift: sq(`
      <rect width="120" height="120" fill="${c.obs}"/>
      <path d="M0 68 Q30 42 60 68 T120 68 V120 H0 Z" fill="${c.pine}"/>
      <path d="M0 88 Q30 68 60 88 T120 88 V120 H0 Z" fill="${c.sage}" opacity="0.55"/>`),

    pines: sq(`
      <rect width="120" height="120" fill="${c.sage}"/>
      <path d="M0 72 L40 42 L80 68 L120 38 V120 H0 Z" fill="${c.pine}"/>
      <path d="M0 92 L50 68 L120 86 V120 H0 Z" fill="${c.obs}"/>`),

    afterglow: sq(`
      <rect width="120" height="120" fill="${c.dusk}"/>
      <circle cx="60" cy="58" r="30" fill="${c.ivory}" opacity="0.82"/>
      <circle cx="72" cy="54" r="28" fill="${c.obs}"/>`),

    avatar: `<svg viewBox="0 0 80 80" class="h-full w-full">
      <rect width="80" height="80" fill="${c.forest}"/>
      <circle cx="40" cy="34" r="15" fill="${c.ivory}" opacity="0.86"/>
      <path d="M22 36 C20 18, 34 12, 46 16 C58 20, 62 34, 56 46 C52 34, 46 28, 36 28 C28 28, 24 32, 22 36 Z" fill="${c.obs}"/>
      <path d="M16 80 C20 58, 30 50, 40 50 C50 50, 60 58, 64 80 Z" fill="${c.obs}"/></svg>`,
  };

  return map[key] ?? map.stargazing;
}