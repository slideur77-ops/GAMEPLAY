import Image from "next/image";
import type { ReactNode } from "react";
import FaceitLinkForm from "@/components/FaceitLinkForm";
import { ExternalLinkIcon } from "@/components/icons";
import { requireUser } from "@/lib/auth";
import { getFaceitStats, isFaceitConfigured } from "@/lib/faceit";
import { formatNumber, formatPercent } from "@/lib/format";
import { getFaceitNickname } from "@/lib/profiles";
import type { FaceitResult, FaceitStats, Theme } from "@/lib/types";

// Carte « Mes stats Faceit » (R10 ; DESIGN.md, Carte « Mes stats Faceit »), sur la fiche de CS2 seulement.
// - Sans pseudo relié : « Ton pseudo Faceit » et « Relier ».
// - Avec un pseudo : avatar Faceit, pseudo, niveau (pastille ronde, 1 à 10), ELO en grand (Geist Mono),
//   K/D moyen, % de victoires, nombre de matchs, et les 5 derniers résultats en pastilles V ou D (la
//   lettre est écrite : pas seulement la couleur). Liens « Voir sur Faceit » (nouvel onglet) et
//   « Changer de pseudo », plus « Retirer ce pseudo » (R15, F31 : avec la fenêtre de confirmation, à la
//   couleur de la fiche : theme et themeHue).
// - Erreurs : « Aucun joueur Faceit avec ce pseudo », « Stats Faceit indisponibles, réessaie plus tard » ;
//   clé absente : « Stats Faceit pas configurées », sans erreur.
// - Mention « Données : FACEIT ».
// Composant serveur chargé à part (Suspense, avec FaceitCardSkeleton) : la fiche ne l'attend pas.
// Mon pseudo est lu dans mon profil (la RLS ne montre que le mien) ; la clé Faceit reste sur le serveur
// (lib/faceit.ts) : le navigateur ne reçoit que les stats.

const TITLE_ID = "faceit-title";

const kdFormatter = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function CardFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section
      aria-labelledby={TITLE_ID}
      className={`flex flex-col gap-4 rounded-lg border border-border bg-surface p-5 shadow-card ${className}`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={TITLE_ID} className="text-base font-semibold text-foreground">
          Mes stats Faceit
        </h2>
        <p className="text-xs text-subtle-foreground">Données : FACEIT</p>
      </div>
      {children}
    </section>
  );
}

// Charge mon pseudo (mon profil) puis mes stats, et affiche la carte
type FaceitCardProps = {
  // Couleur de la fiche, pour la fenêtre « Retirer ce pseudo »
  theme: Theme;
  themeHue: number | null;
  themeIntensity: number | null;
  className?: string;
};

export default async function FaceitCard({ theme, themeHue, themeIntensity, className = "" }: FaceitCardProps) {
  if (!isFaceitConfigured()) {
    return <FaceitCardView nickname={null} result={{ status: "not_configured" }} className={className} />;
  }

  const { supabase, user } = await requireUser();
  const nickname = await getFaceitNickname(supabase, user.id);

  if (nickname === "error") {
    return <FaceitCardView nickname={null} result={{ status: "unavailable" }} className={className} />;
  }
  if (nickname === null) {
    return <FaceitCardView nickname={null} result={null} className={className} />;
  }
  return (
    <FaceitCardView
      nickname={nickname}
      result={await getFaceitStats(nickname)}
      cover={{ theme, themeHue, themeIntensity }}
      className={className}
    />
  );
}

// La carte elle-même, à partir de mon pseudo (null : aucun relié) et du résultat de Faceit
// (null : rien à demander, pas de pseudo)
export function FaceitCardView({
  nickname,
  result,
  cover,
  className = "",
}: {
  nickname: string | null;
  result: FaceitResult | null;
  // Couleur de la fiche (fenêtre « Retirer ce pseudo ») ; sans elle, le thème bleu
  cover?: { theme: Theme; themeHue: number | null; themeIntensity: number | null };
  className?: string;
}) {
  if (result?.status === "not_configured") {
    return (
      <CardFrame className={className}>
        <p className="text-sm text-muted-foreground">Stats Faceit pas configurées.</p>
      </CardFrame>
    );
  }

  if (nickname === null) {
    return (
      <CardFrame className={className}>
        {result?.status === "unavailable" ? (
          <p className="text-sm text-muted-foreground">Stats Faceit indisponibles, réessaie plus tard.</p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              Relie ton pseudo Faceit pour voir ton niveau, ton ELO et tes derniers matchs ici.
            </p>
            <FaceitLinkForm key="none" nickname={null} />
          </>
        )}
      </CardFrame>
    );
  }

  return (
    <CardFrame className={className}>
      {result?.status === "ok" ? (
        <FaceitStatsView stats={result.stats} />
      ) : (
        <div role="alert" className="text-sm">
          <p className="text-danger-text">
            {result?.status === "not_found"
              ? "Aucun joueur Faceit avec ce pseudo"
              : "Stats Faceit indisponibles, réessaie plus tard"}
          </p>
          <p className="text-muted-foreground">Pseudo relié : {nickname}</p>
        </div>
      )}
      {/* key : un nouveau pseudo enregistré referme le formulaire */}
      <FaceitLinkForm key={nickname} nickname={nickname} cover={cover} />
    </CardFrame>
  );
}

// Les stats : identité, niveau et ELO, chiffres, 5 derniers matchs
function FaceitStatsView({ stats }: { stats: FaceitStats }) {
  const figures = [
    { label: "K/D moyen", value: kdFormatter.format(stats.kdRatio) },
    { label: "Victoires", value: formatPercent(stats.winRate) },
    { label: "Matchs", value: formatNumber(stats.matches) },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        {stats.avatarUrl ? (
          <Image
            src={stats.avatarUrl}
            alt=""
            width={48}
            height={48}
            unoptimized
            referrerPolicy="no-referrer"
            className="size-12 shrink-0 rounded-full border border-border object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-full border border-border bg-surface-2 text-base font-semibold text-foreground"
          >
            {stats.nickname.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p title={stats.nickname} className="truncate text-base font-semibold text-foreground">
            {stats.nickname}
          </p>
          <a
            href={stats.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-semibold text-accent-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text"
          >
            Voir sur Faceit
            <ExternalLinkIcon className="size-4" />
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span className="flex size-14 shrink-0 flex-col items-center justify-center rounded-full border-2 border-accent-text bg-accent/20 text-foreground">
          <span aria-hidden="true" className="font-mono text-lg leading-none font-bold">
            {stats.level}
          </span>
          <span aria-hidden="true" className="text-xs leading-none text-muted-foreground">
            niv.
          </span>
          <span className="sr-only">Niveau {stats.level} sur 10</span>
        </span>
        <p className="flex flex-col">
          <span className="font-mono text-display leading-none font-bold text-foreground">{formatNumber(stats.elo)}</span>
          <span className="mt-1 text-label text-muted-foreground">ELO</span>
        </p>
      </div>

      <dl className="grid grid-cols-3 gap-2">
        {figures.map((figure) => (
          <div key={figure.label} className="rounded-md border border-border bg-surface-2 px-3 py-2">
            <dt className="text-xs text-muted-foreground">{figure.label}</dt>
            <dd className="font-mono text-base font-semibold text-foreground">{figure.value}</dd>
          </div>
        ))}
      </dl>

      {stats.recentResults.length > 0 && (
        <div>
          <p id="faceit-recent-title" className="mb-2 text-label text-muted-foreground">
            {stats.recentResults.length} derniers matchs, du plus récent au plus ancien
          </p>
          <ol aria-labelledby="faceit-recent-title" className="flex gap-2">
            {stats.recentResults.map((result, index) => (
              <li
                key={index}
                className={`flex size-9 items-center justify-center rounded-sm border bg-surface-2 font-mono text-sm font-bold ${
                  result === "win" ? "border-success-text/40 text-success-text" : "border-danger-text/40 text-danger-text"
                }`}
              >
                <span aria-hidden="true">{result === "win" ? "V" : "D"}</span>
                <span className="sr-only">{result === "win" ? "Victoire" : "Défaite"}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

// Chargement de la carte : mêmes places que la vraie
export function FaceitCardSkeleton({ className = "" }: { className?: string }) {
  return (
    <section
      aria-busy="true"
      aria-label="Chargement des stats Faceit"
      className={`flex flex-col gap-4 rounded-lg border border-border bg-surface p-5 shadow-card ${className}`}
    >
      <span className="text-base font-semibold text-foreground">Mes stats Faceit</span>
      <span aria-hidden="true" className="flex items-center gap-3">
        <span className="skeleton size-12 rounded-full" />
        <span className="skeleton h-5 w-32 rounded-sm" />
      </span>
      <span aria-hidden="true" className="skeleton h-14 w-48 rounded-md" />
      <span aria-hidden="true" className="skeleton h-14 w-full rounded-md" />
      <span aria-hidden="true" className="skeleton h-9 w-56 rounded-sm" />
    </section>
  );
}
