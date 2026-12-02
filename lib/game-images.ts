import { STEAM_IMAGE_BASE_URL } from "@/lib/constants";
import type { GameImageFields, GameImageSource, ImageChoice } from "@/lib/types";

// Adresses des images d'un jeu (R4 ; DESIGN.md, Images des jeux), dans l'ordre où elles sont essayées.
// - Identifiant Steam : jaquette verticale library_600x900.jpg (jaquettes, miniatures) ou bannière
//   library_hero.jpg (bandeau de la fiche et du tableau de bord) ; si elle manque, header.jpg.
// - Lien collé : le lien lui-même, pour la jaquette comme pour le bandeau (recadré par object-cover).
// - Aucune image : liste vide, le dégradé du thème reste (GameCover).
// Ces adresses ne sont jamais appelées par le serveur : seul le navigateur charge les images.

// "cover" : jaquette ou miniature (verticale ou carrée) ; "banner" : bandeau horizontal
export type GameImageVariant = "cover" | "banner";

const STEAM_FILES: Record<GameImageVariant, string[]> = {
  cover: ["library_600x900.jpg", "header.jpg"],
  banner: ["library_hero.jpg", "header.jpg"],
};

export function steamImageUrl(steamAppId: number, file: string): string {
  return `${STEAM_IMAGE_BASE_URL}/${steamAppId}/${file}`;
}

// La jaquette Steam d'un résultat de recherche (sélecteur d'image)
export function steamCoverUrl(steamAppId: number): string {
  return steamImageUrl(steamAppId, STEAM_FILES.cover[0]);
}

// Seulement ce qu'il faut pour afficher l'image (GameImage est un composant client :
// on ne lui envoie pas tout le jeu)
export function toImageSource(game: GameImageSource): GameImageSource {
  return {
    name: game.name,
    theme: game.theme,
    themeHue: game.themeHue,
    themeIntensity: game.themeIntensity,
    steamAppId: game.steamAppId,
    imageUrl: game.imageUrl,
  };
}

// Les deux colonnes de games à enregistrer pour un choix d'image : une seule source à la fois.
// Choisir une image Steam efface le lien, et l'inverse ; « Retirer l'image » remet les deux à vide.
export function toImageColumns(choice: ImageChoice): {
  steam_app_id: number | null;
  image_url: string | null;
} {
  switch (choice.kind) {
    case "steam":
      return { steam_app_id: choice.steamAppId, image_url: null };
    case "url":
      return { steam_app_id: null, image_url: choice.imageUrl };
    case "none":
      return { steam_app_id: null, image_url: null };
  }
}

// Le choix du sélecteur d'image, sous la forme des champs d'image d'un jeu (aperçu, couleurs)
export function toImageFields(choice: ImageChoice): GameImageFields {
  const columns = toImageColumns(choice);
  return { steamAppId: columns.steam_app_id, imageUrl: columns.image_url };
}

export function getGameImageUrls(image: GameImageFields, variant: GameImageVariant): string[] {
  if (image.steamAppId !== null) {
    const steamAppId = image.steamAppId;
    return STEAM_FILES[variant].map((file) => steamImageUrl(steamAppId, file));
  }
  if (image.imageUrl !== null) return [image.imageUrl];
  return [];
}
