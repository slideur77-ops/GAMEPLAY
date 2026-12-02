"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import GameCover from "@/components/GameCover";
import { getSteamFallbackImage } from "@/lib/actions/images";
import { getGameImageUrls, type GameImageVariant } from "@/lib/game-images";
import type { GameImageSource } from "@/lib/types";

// Image d'un jeu (R4 ; DESIGN.md, Images des jeux) : jaquette, miniature ou bandeau.
// - Dessous, toujours, le dégradé du thème du jeu (GameCover) : il est visible pendant le chargement,
//   et il reste si le jeu n'a pas d'image ou si aucune image ne charge.
// - Par-dessus, l'image, dans l'ordre de DESIGN.md (lib/game-images.ts) : jaquette ou bannière Steam,
//   puis header.jpg, ou le lien collé. Elle apparaît en fondu (200 ms) une fois chargée.
//   Si elle ne charge pas, on essaie la suivante, puis on laisse le dégradé : jamais d'icône cassée.
// - Pas d'optimisation d'image (unoptimized) : l'image est servie telle quelle par Steam ou par le site
//   du lien, chargée par le navigateur seulement, sans envoyer l'adresse de la page (no-referrer).
// - Texte alternatif « Jaquette de <nom> » ; decorative : texte vide (illustration de l'accueil, ou
//   image dont le nom est déjà lu juste à côté).
// - crossfade : quand l'image change (sélecteur d'image), l'ancienne reste dessous pendant que la
//   nouvelle charge, puis la nouvelle apparaît en fondu croisé (300 ms).
// - align="right" (R6) : l'image est calée sur la droite de son cadre (bandeau de la fiche : les
//   personnages sont à droite), au lieu d'être centrée.
// - fade (R7) : les bords de l'image se fondent dans ce qu'il y a derrière (utilité image-fade de
//   app/globals.css) : on ne voit jamais son rectangle. Le masque est posé sur l'image seule. Une fois
//   l'image chargée, le dégradé de secours du dessous s'efface, pour ne pas réapparaître dans les bords
//   fondus. Sans image, ou si aucune ne charge, le dégradé reste tel quel (pas de fondu).
// - fallbackUrl (R8) : une dernière image à essayer avant le dégradé (image d'en-tête d'un jeu récent
//   du catalogue Steam, dont la jaquette n'existe pas à l'adresse habituelle).
// - R11, image de secours d'un de mes jeux : un jeu qui a un identifiant Steam mais aucune image aux
//   adresses construites (jeu récent ajouté depuis Découvrir) demande au serveur l'image d'en-tête de
//   appdetails (getSteamFallbackImage : seulement pour un jeu à moi, vérifiée, en cache), une fois par
//   jeu et par visite (cache en mémoire). Pas quand fallbackUrl est déjà donné (cartes de Découvrir).
// - R11, netteté (DESIGN.md, « Netteté ») : un bandeau (variant "banner") n'est jamais agrandi au-delà
//   de sa taille réelle. Si l'image est plus petite que le cadre (header.jpg de 460 px par exemple), elle
//   est posée à droite à sa taille, sans être étirée, et le reste du cadre garde la couleur du dessous.
//   Recalculé quand le cadre change de taille.
// La taille vient du parent (className), par exemple « absolute inset-0 » ou « aspect-3/4 w-full ».
// Tout est coupé si le système demande moins d'animations (app/globals.css).

type GameImageProps = {
  game: GameImageSource;
  variant?: GameImageVariant;
  className?: string;
  decorative?: boolean;
  // Largeur affichée, pour le navigateur (attribut sizes)
  sizes?: string;
  crossfade?: boolean;
  align?: "center" | "right";
  fade?: boolean;
  fallbackUrl?: string | null;
};

const POSITION_PATTERN = /(^|\s)(absolute|fixed|relative|sticky)(\s|$)/;

// Images de secours déjà demandées au serveur pendant cette visite (identifiant Steam → adresse ou null)
const fallbackRequests = new Map<number, Promise<string | null>>();

function requestSteamFallback(steamAppId: number): Promise<string | null> {
  let request = fallbackRequests.get(steamAppId);
  if (!request) {
    request = getSteamFallbackImage(steamAppId).catch(() => null);
    fallbackRequests.set(steamAppId, request);
  }
  return request;
}

// Durée du fondu croisé (300 ms) et une petite marge
const SETTLE_DELAY_MS = 350;

type Layer = {
  key: string;
  urls: string[];
};

export default function GameImage({
  game,
  variant = "cover",
  className = "",
  decorative = false,
  sizes = "(min-width: 1024px) 240px, 50vw",
  crossfade = false,
  align = "center",
  fade = false,
  fallbackUrl = null,
}: GameImageProps) {
  // Image de secours trouvée par le serveur (R11), pour ce jeu-là seulement
  const [lateFallback, setLateFallback] = useState<{ steamAppId: number; url: string } | null>(null);
  const requestedFor = useRef<number | null>(null);
  const steamAppId = game.steamAppId;
  const lateUrl = lateFallback !== null && lateFallback.steamAppId === steamAppId ? lateFallback.url : null;
  const imageUrls = getGameImageUrls(game, variant);
  const urls = lateUrl ? [lateUrl] : fallbackUrl ? [...imageUrls, fallbackUrl] : imageUrls;
  const key = urls.join(" ");
  const [layers, setLayers] = useState<Layer[]>([{ key, urls }]);
  // Une image est affichée (avec fade, le dégradé de secours s'efface alors)
  const [hasImage, setHasImage] = useState(false);

  // L'image a changé : nouvelle couche. Avec crossfade, la précédente reste dessous le temps du fondu.
  // (Mise à jour pendant l'affichage, comme le recommande React, plutôt que dans un useEffect.)
  const top = layers[layers.length - 1];
  if (top.key !== key) {
    setLayers(crossfade ? [top, { key, urls }] : [{ key, urls }]);
  }

  // La couche du dessus est prête (fondu terminé) ou n'a aucune image : les couches d'avant partent
  function dropPreviousLayers(layerKey: string) {
    setLayers((current) => {
      const last = current[current.length - 1];
      return current.length > 1 && last.key === layerKey ? [last] : current;
    });
  }

  // Plus aucune image à essayer : un jeu Steam sans fallbackUrl demande son image d'en-tête (une fois)
  function handleExhausted() {
    if (steamAppId === null || fallbackUrl || lateUrl || requestedFor.current === steamAppId) return;
    requestedFor.current = steamAppId;
    void requestSteamFallback(steamAppId).then((url) => {
      if (url) setLateFallback({ steamAppId, url });
    });
  }

  // Le cadre doit être positionné pour porter les couches : « relative » sauf si le parent
  // le place déjà (ex. « absolute inset-0 » pour un bandeau)
  const position = POSITION_PATTERN.test(className) ? "" : "relative";

  return (
    <div className={`${position} overflow-hidden ${className}`}>
      <GameCover
        theme={game.theme}
        hue={game.themeHue}
        className={`absolute inset-0 transition-opacity duration-(--duration-base) ${
          fade && hasImage ? "opacity-0" : ""
        }`}
      />
      {layers.map((layer) => (
        <ImageLayer
          key={layer.key}
          urls={layer.urls}
          alt={decorative ? "" : `Jaquette de ${game.name}`}
          sizes={sizes}
          slow={crossfade}
          alignRight={align === "right"}
          fade={fade}
          neverUpscale={variant === "banner"}
          onShown={setHasImage}
          onExhausted={handleExhausted}
          onSettled={() => dropPreviousLayers(layer.key)}
        />
      ))}
    </div>
  );
}

// Une image et ses images de secours. onSettled : fondu terminé, ou plus aucune image à essayer.
// onShown : true quand une image a chargé, false quand il n'y a plus d'image à essayer.
function ImageLayer({
  urls,
  alt,
  sizes,
  slow,
  alignRight,
  fade,
  neverUpscale,
  onShown,
  onExhausted,
  onSettled,
}: {
  urls: string[];
  alt: string;
  sizes: string;
  slow: boolean;
  alignRight: boolean;
  fade: boolean;
  neverUpscale: boolean;
  onShown: (shown: boolean) => void;
  onExhausted: () => void;
  onSettled: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  // Taille réelle de l'image, quand elle doit être posée à sa taille (plus petite que le cadre)
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const src = urls[index];

  // Netteté (R11) : l'image n'est jamais agrandie. Sa taille réelle est comparée à celle du cadre, au
  // chargement puis à chaque changement de taille du cadre.
  useEffect(() => {
    const image = imageRef.current;
    const frame = image?.parentElement;
    if (!neverUpscale || !loaded || !image || !frame) return;
    function measure() {
      if (!image || !frame || image.naturalWidth === 0) return;
      const scale = Math.max(frame.clientWidth / image.naturalWidth, frame.clientHeight / image.naturalHeight);
      setNaturalSize(scale > 1 ? { width: image.naturalWidth, height: image.naturalHeight } : null);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [neverUpscale, loaded, src]);

  if (src === undefined) {
    // Aucune image (ou aucune n'a chargé) : le dégradé du dessous reste visible
    return <SettleNow onSettled={onSettled} onShown={onShown} onExhausted={onExhausted} />;
  }

  // Posée à droite (ou au centre) à sa taille réelle au plus, centrée en hauteur : le masque du fondu
  // suit alors les bords de l'image elle-même
  const naturalStyle: CSSProperties | undefined = naturalSize
    ? {
        width: `${naturalSize.width}px`,
        height: `${naturalSize.height}px`,
        maxWidth: "100%",
        maxHeight: "100%",
        top: "50%",
        bottom: "auto",
        left: alignRight ? "auto" : "50%",
        right: alignRight ? 0 : "auto",
        transform: alignRight ? "translateY(-50%)" : "translate(-50%, -50%)",
        objectFit: "contain",
      }
    : undefined;

  return (
    <Image
      key={src}
      ref={imageRef}
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized
      style={naturalStyle}
      referrerPolicy="no-referrer"
      draggable={false}
      onLoad={() => {
        setLoaded(true);
        onShown(true);
        // Fondu terminé (ou coupé si le système demande moins d'animations) : l'ancienne couche part
        window.setTimeout(onSettled, SETTLE_DELAY_MS);
      }}
      onError={() => {
        setLoaded(false);
        setNaturalSize(null);
        setIndex((current) => current + 1);
      }}
      data-loaded={loaded ? "" : undefined}
      className={`object-cover ${alignRight ? "object-right" : ""} ${fade ? "image-fade" : ""} opacity-0 transition-opacity ease-out data-loaded:opacity-100 ${
        slow ? "duration-(--duration-slow)" : "duration-(--duration-base)"
      }`}
    />
  );
}

// Prévient le parent, juste après l'affichage, qu'il n'y a pas d'image à montrer.
// Sans effet s'il n'y a plus de couche à retirer (dropPreviousLayers renvoie le même état).
// onExhausted (R11) : le parent peut alors demander une image de secours ; il ne le fait qu'une fois.
function SettleNow({
  onSettled,
  onShown,
  onExhausted,
}: {
  onSettled: () => void;
  onShown: (shown: boolean) => void;
  onExhausted: () => void;
}) {
  useEffect(() => {
    onShown(false);
    onSettled();
    onExhausted();
  }, [onSettled, onShown, onExhausted]);
  return null;
}
