import ThemePicker from "@/components/ThemePicker";
import { GENRE_LABELS } from "@/lib/constants";
import { formatHours } from "@/lib/format";
import type { LibraryEntryDetail } from "@/lib/types";

// Carte « Infos » de la fiche d'un jeu (R5 ; DESIGN.md, Fiche) : sous « Mes plateformes », dans la
// colonne de droite, qu'elle remplit jusqu'en bas (pas de trou à côté de « Mon avancement »).
// Genre, total d'heures de toutes mes plateformes, date d'ajout et dernière modification de cette
// plateforme (library_entries.created_at et updated_at), à l'heure de Paris.
// R6 : en bas, « Couleur de la fiche » (ThemePicker, 8 pastilles), le seul morceau qui tourne dans le
// navigateur. Le reste est un composant serveur.

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Paris",
});

type GameInfoProps = {
  entry: LibraryEntryDetail;
  className?: string;
};

export default function GameInfo({ entry, className = "" }: GameInfoProps) {
  const totalHours = entry.platforms.reduce((sum, platform) => sum + platform.hoursPlayed, 0);
  const rows = [
    { label: "Genre", value: GENRE_LABELS[entry.genre], mono: false },
    {
      label: entry.platforms.length > 1 ? "Total, toutes plateformes" : "Temps de jeu",
      value: formatHours(totalHours),
      mono: true,
    },
    { label: "Ajouté le", value: dateFormatter.format(new Date(entry.addedAt)), mono: false },
    { label: "Modifié le", value: dateFormatter.format(new Date(entry.updatedAt)), mono: false },
  ];

  return (
    <section
      aria-labelledby="game-info-title"
      className={`flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-card ${className}`}
    >
      <h2 id="game-info-title" className="text-base font-semibold text-foreground">
        Infos
      </h2>
      {/* Quand la carte s'étire pour finir à la hauteur de « Mon avancement », les lignes se répartissent
          sur toute sa hauteur : pas de bloc vide en bas */}
      <dl className="flex flex-1 flex-col justify-between divide-y divide-border">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-1 items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
            <dt className="text-sm text-muted-foreground">{row.label}</dt>
            <dd className={`text-right text-sm font-semibold text-foreground ${row.mono ? "font-mono" : ""}`}>
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-2 border-t border-border pt-4">
        <ThemePicker
          gameId={entry.gameId}
          theme={entry.theme}
          hue={entry.themeHue}
          intensity={entry.themeIntensity}
          image={{ steamAppId: entry.steamAppId, imageUrl: entry.imageUrl }}
        />
      </div>
    </section>
  );
}
