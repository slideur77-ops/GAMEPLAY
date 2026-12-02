// Contrôle des contrastes des couleurs d'un jeu (R12, R16 ; DESIGN.md, « Teinte exacte (R12) » et
// « Intensité (R16) »). Lancer : node scripts/check-theme-contrast.mjs
// Recalcule les formules du bloc [data-hue] de app/globals.css pour les 360 teintes et toutes les
// intensités de 25 à 100 % par pas de 5, puis vérifie chaque paire texte / fond (4,5:1) et le contour
// des cartes (3:1, élément non textuel). Une couleur hors de l'écran (sRGB) est ramenée de deux façons,
// comme le font les navigateurs : canal par canal, et en baissant la saturation (CSS Color 4) ; le pire
// des deux compte. Affiche le pire ratio de chaque paire, et sort en erreur si une paire échoue.
// Aucune dépendance. À garder en accord avec app/globals.css si une clarté ou une saturation change.

// --- Couleurs fixes de :root (app/globals.css) ---
const ROOT = {
  background: [0.155, 0.014, 262],
  foreground: [0.965, 0.006, 262],
};

// --- Couleurs d'un jeu : [clarté, saturation, teinte] OKLCH, comme dans app/globals.css ---
function gameColors(hue, intensity) {
  const yellow = Math.min(1, Math.max(0, (Math.cos(((hue - 95) * Math.PI) / 180) - 0.9) * 1000));
  const accent = [0.52 + 0.34 * yellow, 0.16 * intensity, hue];
  return {
    accent,
    "on-accent": [1 - 0.84 * yellow, 0, 0],
    // color-mix(in oklab, accent 85 % / 75 %, black) : clarté et saturation multipliées
    "accent-hover": [accent[0] * 0.85, accent[1] * 0.85, hue],
    "accent-active": [accent[0] * 0.75, accent[1] * 0.75, hue],
    "accent-text": [0.79, 0.13 * intensity, hue],
    "accent-tint": [0.215, 0.06 * intensity, hue],
    frame: [0.66, 0.12 * intensity, hue],
    "frame-tint": [0.255, 0.05 * intensity, hue],
    "frame-muted": [0.82, 0.04 * intensity, hue],
    "frame-subtle": [0.74, 0.035 * intensity, hue],
    ...ROOT,
  };
}

// [couleur du texte ou du contour, fond, ratio minimum]
const PAIRS = [
  ["on-accent", "accent", 4.5],
  ["on-accent", "accent-hover", 4.5],
  ["on-accent", "accent-active", 4.5],
  ["accent-text", "background", 4.5],
  ["accent-text", "accent-tint", 4.5],
  ["accent-text", "frame-tint", 4.5],
  ["foreground", "accent-tint", 4.5],
  ["foreground", "frame-tint", 4.5],
  ["frame-muted", "accent-tint", 4.5],
  ["frame-muted", "frame-tint", 4.5],
  ["frame-subtle", "accent-tint", 4.5],
  ["frame-subtle", "frame-tint", 4.5],
  ["frame", "background", 3],
  ["frame", "accent-tint", 3],
  ["frame", "frame-tint", 3],
];

// --- OKLCH → sRGB ---
function oklchToOklab([l, c, h]) {
  const angle = (h * Math.PI) / 180;
  return [l, c * Math.cos(angle), c * Math.sin(angle)];
}

function oklabToLinear([l, a, b]) {
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
}

function linearToOklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

const toGamma = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
const toLinear = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
const clip = (x) => Math.min(1, Math.max(0, x));
const inGamut = (rgb) => rgb.every((x) => x >= -1e-6 && x <= 1 + 1e-6);

// Canal par canal : chaque canal sRGB (gamma) est coupé entre 0 et 1
function clipMapped(lch) {
  return oklabToLinear(oklchToOklab(lch)).map((x) => clip(toGamma(x)));
}

// CSS Color 4 : on baisse la saturation (même clarté, même teinte) jusqu'à entrer dans l'écran,
// en acceptant un écart à peine visible (deltaE OK < 0,02) avec la couleur coupée
function css4Mapped([l, c, h]) {
  if (l >= 1) return [1, 1, 1];
  if (l <= 0) return [0, 0, 0];
  const direct = oklabToLinear(oklchToOklab([l, c, h]));
  if (inGamut(direct)) return direct.map((x) => clip(toGamma(x)));
  const deltaE = (first, second) => Math.hypot(first[0] - second[0], first[1] - second[1], first[2] - second[2]);
  let low = 0;
  let high = c;
  let best = clipMapped([l, 0, h]);
  while (high - low > 0.0001) {
    const mid = (low + high) / 2;
    const linear = oklabToLinear(oklchToOklab([l, mid, h]));
    if (inGamut(linear)) {
      low = mid;
      best = linear.map((x) => clip(toGamma(x)));
    } else {
      const clipped = linear.map((x) => clip(toGamma(x)));
      const clippedLab = linearToOklab(clipped.map(toLinear));
      if (deltaE(clippedLab, oklchToOklab([l, mid, h])) < 0.02) {
        best = clipped;
        low = mid;
      } else {
        high = mid;
      }
    }
  }
  return best;
}

function luminance(rgb) {
  const [r, g, b] = rgb.map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(first, second) {
  const [light, dark] = [luminance(first), luminance(second)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const worst = new Map(PAIRS.map(([text, ground, min]) => [`${text} / ${ground}`, { ratio: Infinity, min }]));

for (let intensityStep = 25; intensityStep <= 100; intensityStep += 5) {
  const intensity = intensityStep / 100;
  for (let hue = 0; hue < 360; hue += 1) {
    const colors = gameColors(hue, intensity);
    for (const [text, ground] of PAIRS) {
      for (const map of [clipMapped, css4Mapped]) {
        const value = ratio(map(colors[text]), map(colors[ground]));
        const entry = worst.get(`${text} / ${ground}`);
        if (value < entry.ratio) Object.assign(entry, { ratio: value, hue, intensity: intensityStep, map: map.name });
      }
    }
  }
}

let failed = 0;
console.log("Pire ratio de chaque paire (360 teintes × intensités 25 à 100 % par pas de 5) :");
for (const [pair, entry] of worst) {
  const ok = entry.ratio >= entry.min;
  if (!ok) failed += 1;
  console.log(
    `${ok ? "ok    " : "ÉCHEC "} ${pair.padEnd(28)} ${entry.ratio.toFixed(2)}:1 (minimum ${entry.min}:1 ; teinte ${entry.hue}°, intensité ${entry.intensity} %, ${entry.map === "clipMapped" ? "par canal" : "CSS Color 4"})`,
  );
}
if (failed > 0) {
  console.error(`${failed} paire(s) sous le minimum.`);
  process.exit(1);
}
console.log("Toutes les paires passent.");
