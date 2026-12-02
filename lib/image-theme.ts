import { getGameImageUrls } from "@/lib/game-images";
import type { DetectedColors, GameImageFields, Theme } from "@/lib/types";

// Thème tiré de l'image (R6 ; DESIGN.md, Thème tiré de l'image).
// Quand on choisit une image (ajout ou fiche), le navigateur lit ses couleurs et choisit le thème
// le plus proche parmi les 8 de la palette. Seulement dans le navigateur : le serveur ne télécharge
// jamais l'image (règle de R4).
// - L'image est chargée avec crossOrigin="anonymous" : le site doit l'autoriser (en-tête
//   Access-Control-Allow-Origin, vérifié pour shared.steamstatic.com). Sinon elle ne charge pas,
//   et le thème ne change pas (aucune erreur affichée).
// - Elle est dessinée en 32 × 32. Les pixels trop sombres, trop clairs ou gris sont ignorés ; les
//   autres comptent pour leur teinte, pondérés par leur saturation. Le pic de cet histogramme (lissé
//   sur ±12°) donne le thème, par tranches de teinte.
// - R12 : en plus du thème nommé, la teinte exacte (en degrés OKLCH, comme le CSS qui l'utilise) :
//   moyenne, dans l'espace OKLab, des pixels du pic (pondérés par leur saturation).
// - Image presque grise (trop peu de pixels colorés), image illisible ou trop lente : null, le thème
//   actuel reste et il n'y a pas de teinte.

const SAMPLE_SIZE = 32;
const LOAD_TIMEOUT_MS = 4000;
// Pixel ignoré s'il est trop sombre, trop clair ou trop gris (valeurs de 0 à 1)
const MIN_VALUE = 0.2;
const MAX_LIGHTNESS = 0.92;
const MIN_SATURATION = 0.3;
// Image « presque grise » : le poids des pixels colorés fait moins de 6 % du total possible
const MIN_COLORED_SHARE = 0.06;
// Lissage de l'histogramme des teintes : ±12°
const SMOOTHING_DEGREES = 12;

// Tranches de teinte (en degrés) de chaque thème ; le rouge passe par 0°.
// Ajustées sur de vraies jaquettes Steam (R6).
const HUE_RANGES: { theme: Theme; from: number; to: number }[] = [
  { theme: "rouge", from: 345, to: 360 },
  { theme: "rouge", from: 0, to: 15 },
  { theme: "orange", from: 15, to: 40 },
  { theme: "jaune", from: 40, to: 65 },
  { theme: "vert", from: 65, to: 170 },
  { theme: "cyan", from: 170, to: 200 },
  { theme: "bleu", from: 200, to: 250 },
  { theme: "violet", from: 250, to: 290 },
  { theme: "rose", from: 290, to: 345 },
];

export function themeForHue(hue: number): Theme {
  const normalized = ((hue % 360) + 360) % 360;
  return HUE_RANGES.find((range) => normalized >= range.from && normalized < range.to)?.theme ?? "rouge";
}

// Canal sRGB (0 à 1) vers sa valeur linéaire
function toLinear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

// Composantes a et b (OKLab) d'un pixel sRGB (0 à 1)
function toOklabAB(red: number, green: number, blue: number): [number, number] {
  const r = toLinear(red);
  const g = toLinear(green);
  const b = toLinear(blue);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

// Écart entre deux teintes sur le cercle (0 à 180°)
function hueDistance(first: number, second: number): number {
  const difference = Math.abs(first - second) % 360;
  return difference > 180 ? 360 - difference : difference;
}

type ColoredPixel = { hue: number; weight: number; a: number; b: number };

// Couleur dominante des pixels RGBA (tableau de getImageData) : teinte TSL du pic (pour le thème
// nommé) et teinte OKLCH de ce pic (R12), ou null si l'image est presque grise
export function dominantColor(pixels: Uint8ClampedArray): { hslHue: number; oklchHue: number } | null {
  const histogram = new Float64Array(360);
  const colored: ColoredPixel[] = [];
  let coloredWeight = 0;
  let pixelCount = 0;

  for (let index = 0; index < pixels.length; index += 4) {
    if (pixels[index + 3] < 128) continue;
    pixelCount += 1;
    const red = pixels[index] / 255;
    const green = pixels[index + 1] / 255;
    const blue = pixels[index + 2] / 255;
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const chroma = max - min;
    const lightness = (max + min) / 2;
    if (max < MIN_VALUE || lightness > MAX_LIGHTNESS || chroma === 0) continue;

    // Saturation (TSL) : la couleur pure vaut 1, le gris 0
    const saturation = chroma / (1 - Math.abs(2 * lightness - 1));
    if (saturation < MIN_SATURATION) continue;

    let hue: number;
    if (max === red) hue = ((green - blue) / chroma) % 6;
    else if (max === green) hue = (blue - red) / chroma + 2;
    else hue = (red - green) / chroma + 4;
    const degrees = Math.round(((hue * 60) % 360 + 360) % 360) % 360;

    histogram[degrees] += saturation;
    coloredWeight += saturation;
    const [a, b] = toOklabAB(red, green, blue);
    colored.push({ hue: degrees, weight: saturation, a, b });
  }

  if (pixelCount === 0 || coloredWeight / pixelCount < MIN_COLORED_SHARE) return null;

  // Pic de l'histogramme lissé (fenêtre circulaire de ±12°)
  let bestHue = 0;
  let bestScore = -1;
  for (let center = 0; center < 360; center += 1) {
    let score = 0;
    for (let offset = -SMOOTHING_DEGREES; offset <= SMOOTHING_DEGREES; offset += 1) {
      score += histogram[(center + offset + 360) % 360];
    }
    if (score > bestScore) {
      bestScore = score;
      bestHue = center;
    }
  }
  // Teinte OKLCH du pic : moyenne des pixels à ±12° de la teinte du pic, dans l'espace OKLab
  let sumA = 0;
  let sumB = 0;
  for (const pixel of colored) {
    if (hueDistance(pixel.hue, bestHue) > SMOOTHING_DEGREES) continue;
    sumA += pixel.a * pixel.weight;
    sumB += pixel.b * pixel.weight;
  }
  const oklchHue = Math.round(((Math.atan2(sumB, sumA) * 180) / Math.PI + 360) % 360) % 360;
  return { hslHue: bestHue, oklchHue };
}

// Charge une image lisible par le canvas (CORS), ou null si elle ne charge pas à temps
function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    const timer = window.setTimeout(() => {
      image.src = "";
      resolve(null);
    }, LOAD_TIMEOUT_MS);
    image.crossOrigin = "anonymous";
    image.referrerPolicy = "no-referrer";
    image.decoding = "async";
    image.onload = () => {
      window.clearTimeout(timer);
      resolve(image);
    };
    image.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    image.src = url;
  });
}

// Couleurs d'une image chargée, ou null (image grise, ou canvas illisible)
function colorsOfImage(image: HTMLImageElement): DetectedColors | null {
  const canvas = document.createElement("canvas");
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  try {
    context.drawImage(image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    const color = dominantColor(context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data);
    return color === null ? null : { theme: themeForHue(color.hslHue), hue: color.oklchHue };
  } catch {
    // Canvas « sali » par une image d'un autre site : lecture interdite
    return null;
  }
}

// Couleurs de l'image d'un jeu (thème nommé et teinte exacte) : jaquette Steam (puis header.jpg) ou
// lien collé. null : pas d'image, image illisible ou presque grise → le thème actuel reste.
export async function detectImageColors(image: GameImageFields): Promise<DetectedColors | null> {
  for (const url of getGameImageUrls(image, "cover")) {
    const loaded = await loadImage(url);
    if (loaded) return colorsOfImage(loaded);
  }
  return null;
}
