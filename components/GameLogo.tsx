"use client";

import Image from "next/image";
import { useEffect, useState, type SyntheticEvent } from "react";
import { steamImageUrl } from "@/lib/game-images";

// Titre d'un bandeau de jeu (R16 ; DESIGN.md, « Bandeau d'un jeu (R16) ») : le logo officiel du jeu
// (logo_2x.png de Steam, image transparente), avec le nom du jeu en texte alternatif. C'est le vrai titre
// de la page (h1) ou de la section (h2).
// - Cadre : beaucoup de logos Steam sont dessinés au milieu d'une image 16:9 aux grandes marges vides
//   (CS2, RDR2, PUBG) : on recadre alors sur la bande du milieu (object-cover). Un logo déjà serré
//   (Dota 2, plus de 2,2 fois plus large que haut) est montré en entier (object-contain), calé à gauche.
//   420 × 140 px au plus sur le bandeau.
// - Lisibilité, mesurée dans le navigateur au chargement (image lue en CORS, comme la couleur de
//   l'image : lib/image-theme.ts) : on compte les pixels dessinés du logo qui atteignent 3:1 contre le
//   fond du bandeau (accent-tint, la couleur sombre du jeu).
//   - au moins 50 % : le logo est montré tel quel (le reste est souvent son propre contour sombre) ;
//   - sinon (logo sombre, comme le bleu marine de CS2) : un halo clair derrière le logo (utilité logo-halo,
//     token --logo-halo), si au moins 50 % des pixels atteignent 3:1 contre ce halo ;
//   - sinon : le nom s'écrit en texte.
// - Pas d'identifiant Steam (lien collé), logo absent (404), illisible ou trop lent : le nom en texte.
// Pendant le chargement, la place du logo est gardée (pas de saut), et il apparaît en fondu.
// "use client" : la mesure se fait dans le navigateur.

type LogoStatus = "pending" | "plain" | "halo" | "text";

type GameLogoProps = {
  id: string;
  name: string;
  steamAppId: number | null;
  as?: "h1" | "h2";
  // "hero" : fiche et page du catalogue ; "card" : bandeau du tableau de bord, plus petit
  size?: "hero" | "card";
  // Classes du nom écrit en texte (quand il n'y a pas de logo lisible)
  textClassName: string;
};

// Part des pixels du logo qui doivent atteindre 3:1 (élément graphique, WCAG 1.4.11). La moitié suffit :
// beaucoup de logos ont leur propre contour sombre (RDR2, Stardew Valley), qui les rend lisibles
const READABLE_SHARE = 0.5;
const MIN_RATIO = 3;
// Logo plus de 2,2 fois plus large que haut : déjà serré, montré en entier
const TIGHT_RATIO = 2.2;
const LOAD_TIMEOUT_MS = 5000;
const SAMPLE_WIDTH = 160;

// Cadres du logo : [cadre 16:9 recadré au milieu (rapport 2,78), logo serré montré en entier]
const FRAME_CLASSES = {
  hero: { padded: "h-24 w-67 lg:h-35 lg:w-97.5", tight: "h-24 w-full max-w-72 lg:h-35 lg:max-w-105" },
  card: { padded: "h-20 w-56 lg:h-28 lg:w-78", tight: "h-20 w-full max-w-60 lg:h-28 lg:max-w-84" },
};

function toLinear(channel: number): number {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(red: number, green: number, blue: number): number {
  return 0.2126 * toLinear(red) + 0.7152 * toLinear(green) + 0.0722 * toLinear(blue);
}

function contrast(first: number, second: number): number {
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

// Valeur calculée d'un token de couleur à cet endroit (calc() et var() résolus par le navigateur)
function resolveColor(element: HTMLElement, token: string): string {
  const probe = document.createElement("span");
  probe.style.color = `var(${token})`;
  element.appendChild(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

// Couleur CSS (token) du fond, telle que le navigateur la peint : un pixel de canvas
function paintedLuminance(context: CanvasRenderingContext2D, colors: string[]): number {
  context.clearRect(0, 0, 1, 1);
  for (const color of colors) {
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
  }
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
  return luminance(red, green, blue);
}

// Choisit l'affichage du logo d'après ses pixels et le fond du bandeau (element : le titre, dans le thème du jeu)
function measureLogo(image: HTMLImageElement, element: HTMLElement): LogoStatus {
  const tint = resolveColor(element, "--accent-tint");
  const halo = resolveColor(element, "--logo-halo");
  const canvas = document.createElement("canvas");
  canvas.width = SAMPLE_WIDTH;
  canvas.height = Math.max(1, Math.round((SAMPLE_WIDTH * image.naturalHeight) / image.naturalWidth));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context || tint === "") return "plain";
  try {
    const background = paintedLuminance(context, [tint]);
    const haloBackground = paintedLuminance(context, [tint, halo]);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let drawn = 0;
    let readable = 0;
    let readableOnHalo = 0;
    for (let index = 0; index < pixels.length; index += 4) {
      if (pixels[index + 3] < 128) continue;
      drawn += 1;
      const pixel = luminance(pixels[index], pixels[index + 1], pixels[index + 2]);
      if (contrast(pixel, background) >= MIN_RATIO) readable += 1;
      if (contrast(pixel, haloBackground) >= MIN_RATIO) readableOnHalo += 1;
    }
    if (drawn === 0) return "text";
    if (readable / drawn >= READABLE_SHARE) return "plain";
    if (readableOnHalo / drawn >= READABLE_SHARE) return "halo";
    return "text";
  } catch {
    // Image d'un autre site sans autorisation (canvas illisible) : on ne peut pas vérifier
    return "text";
  }
}

export default function GameLogo({
  id,
  name,
  steamAppId,
  as: Heading = "h1",
  size = "hero",
  textClassName,
}: GameLogoProps) {
  const [status, setStatus] = useState<LogoStatus>(steamAppId === null ? "text" : "pending");
  const [tight, setTight] = useState(false);

  // Logo trop lent : le nom en texte
  useEffect(() => {
    if (status !== "pending") return;
    const timer = window.setTimeout(() => setStatus("text"), LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [status]);

  if (steamAppId === null || status === "text") {
    return (
      <Heading id={id} title={name} className={textClassName}>
        {name}
      </Heading>
    );
  }

  function handleLoad(event: SyntheticEvent<HTMLImageElement>) {
    const image = event.currentTarget;
    if (image.naturalWidth === 0) {
      setStatus("text");
      return;
    }
    setTight(image.naturalWidth / image.naturalHeight > TIGHT_RATIO);
    const heading = image.closest<HTMLElement>("h1, h2");
    setStatus(heading ? measureLogo(image, heading) : "plain");
  }

  const frame = FRAME_CLASSES[size][tight ? "tight" : "padded"];

  return (
    <Heading id={id} title={name} className={`relative shrink-0 ${frame}`}>
      <Image
        src={steamImageUrl(steamAppId, "logo_2x.png")}
        alt={name}
        fill
        unoptimized
        crossOrigin="anonymous"
        referrerPolicy="no-referrer"
        draggable={false}
        sizes={size === "hero" ? "420px" : "336px"}
        onLoad={handleLoad}
        onError={() => setStatus("text")}
        className={`transition-opacity duration-(--duration-base) ease-out ${
          tight ? "object-contain object-left-bottom" : "object-cover"
        } ${status === "pending" ? "opacity-0" : "opacity-100"} ${status === "halo" ? "logo-halo" : ""}`}
      />
    </Heading>
  );
}
