import GameImage from "@/components/GameImage";
import { ImageIcon, PlatformIcon } from "@/components/icons";
import StatusPill from "@/components/ui/StatusPill";
import { DEFAULT_THEME, GENRE_LABELS, PLATFORM_LABELS, THEME_LABELS } from "@/lib/constants";
import { themeScopeProps } from "@/lib/theme-scope";
import type { DetectedColors, GameImageFields, GameImageSource, Genre, Platform, Status } from "@/lib/types";

// Aperçu vivant de la jaquette sur « Ajouter un jeu » (R5 ; DESIGN.md, Ajouter un jeu) :
// l'image choisie, le nom, la plateforme, le genre et le statut, mis à jour pendant la saisie.
// - "card" (desktop) : grande jaquette, dans la colonne de droite, qui reste visible au défilement ;
// - "compact" (mobile) : petite ligne en haut du formulaire.
// Quand l'image change, l'ancienne et la nouvelle se croisent en fondu (GameImage, crossfade).
// Sans image choisie : un emplacement neutre en pointillés (pas le dégradé bleu, qui ferait concurrence
// au bouton principal, R5 : test du plissement des yeux).
// R6 : quand les couleurs de l'image ont été lues, l'aperçu prend ce thème (data-theme) : dégradé de
// secours, contour et la pastille « Couleur de la fiche : Orange » en accent-text (le nom est écrit).
// Ce n'est qu'un aperçu : il est caché aux lecteurs d'écran, qui lisent déjà les champs.

export type AddGamePreviewValues = {
  name: string;
  genre: Genre | null;
  platform: Platform | null;
  status: Status;
  image: GameImageFields;
  // Couleurs lues dans l'image (thème nommé et teinte exacte, R6 et R12), null tant que rien n'est lu
  colors: DetectedColors | null;
};

type AddGamePreviewProps = {
  values: AddGamePreviewValues;
  variant: "card" | "compact";
};

export default function AddGamePreview({ values, variant }: AddGamePreviewProps) {
  const name = values.name.trim();
  const game: GameImageSource = {
    name: name || "Ton jeu",
    theme: values.colors?.theme ?? DEFAULT_THEME,
    themeHue: values.colors?.hue ?? null,
    ...values.image,
  };
  // L'aperçu prend la teinte exacte lue dans l'image (R12) ; rien de lu : le thème de l'appli
  const scope = values.colors ? themeScopeProps(values.colors.theme, values.colors.hue) : {};
  const hasImage = values.image.steamAppId !== null || values.image.imageUrl !== null;
  const placeholderClasses =
    "flex flex-col items-center justify-center gap-2 border border-dashed border-border-input bg-surface-2 text-muted-foreground";

  const details = (
    <p className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
      {values.platform ? (
        <>
          <PlatformIcon platform={values.platform} className="size-4 shrink-0" />
          <span className="min-w-0 truncate">{PLATFORM_LABELS[values.platform]}</span>
        </>
      ) : (
        <span className="min-w-0 truncate text-subtle-foreground">Choisis une plateforme</span>
      )}
      {values.genre && (
        <>
          <span className="text-subtle-foreground">·</span>
          <span className="min-w-0 truncate">{GENRE_LABELS[values.genre]}</span>
        </>
      )}
    </p>
  );

  if (variant === "compact") {
    return (
      <div
        aria-hidden="true"
        {...scope}
        className={`flex items-center gap-3 rounded-lg border bg-surface p-3 shadow-card transition-colors duration-(--duration-slow) ${
          values.colors ? "border-accent-text/40" : "border-border"
        }`}
      >
        {hasImage ? (
          <GameImage game={game} decorative crossfade sizes="56px" className="aspect-3/4 w-14 shrink-0 rounded-nest-in [--radius-outer:var(--radius-lg)] [--pad:calc(--spacing(3)_+_1px)] border border-border" />
        ) : (
          <div className={`aspect-3/4 w-14 shrink-0 rounded-nest-in [--radius-outer:var(--radius-lg)] [--pad:calc(--spacing(3)_+_1px)] ${placeholderClasses}`}>
            <ImageIcon className="size-5" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className={`truncate text-base font-semibold ${name ? "text-foreground" : "text-subtle-foreground"}`}>
            {name || "Nom du jeu"}
          </p>
          {details}
        </div>
        <StatusPill status={values.status} />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      {...scope}
      className={`rounded-lg border bg-surface p-3 shadow-card-hover transition-colors duration-(--duration-slow) ${
        values.colors ? "border-accent-text/40" : "border-border"
      }`}
    >
      <p className="px-1 pb-3 text-label font-medium text-muted-foreground">Aperçu</p>
      <div className="relative">
        {hasImage ? (
          <GameImage
            game={game}
            decorative
            crossfade
            sizes="(min-width: 1280px) 360px, 300px"
            className="aspect-3/4 w-full rounded-nest-in [--radius-outer:var(--radius-lg)] [--pad:calc(--spacing(3)_+_1px)] border border-border"
          />
        ) : (
          <div className={`aspect-3/4 w-full rounded-nest-in [--radius-outer:var(--radius-lg)] [--pad:calc(--spacing(3)_+_1px)] px-6 text-center ${placeholderClasses}`}>
            <ImageIcon className="size-8" />
            <p className="text-sm">Ta jaquette s&apos;affichera ici. Trouve-la à l&apos;étape 1.</p>
          </div>
        )}
        <StatusPill status={values.status} variant="glass" className="absolute bottom-3 left-3" />
      </div>
      <div className="px-1 pt-3 pb-1">
        <p className={`truncate text-lg font-semibold ${name ? "text-foreground" : "text-subtle-foreground"}`}>
          {name || "Nom du jeu"}
        </p>
        <div className="mt-1">{details}</div>
        {values.colors && (
          <p className="mt-3 inline-flex animate-fade-in items-center gap-2 rounded-sm bg-accent/15 px-2.5 py-1 text-label font-medium text-accent-text">
            <span className="size-2.5 rounded-full bg-accent" />
            Couleur de la fiche : couleur de l&apos;image ({THEME_LABELS[values.colors.theme]})
          </p>
        )}
      </div>
    </div>
  );
}
