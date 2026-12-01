import type { ReactNode } from "react";
import { ExternalLinkIcon, ThumbDownIcon, ThumbUpIcon } from "@/components/icons";
import { STEAM_STORE_APP_URL } from "@/lib/constants";
import { formatHours, formatNumber, formatPercent } from "@/lib/format";
import { getPercent } from "@/lib/dashboard";
import { getSteamReviews } from "@/lib/steam";
import type { SteamReview, SteamReviews } from "@/lib/types";

// Carte « Avis Steam » (R9 ; DESIGN.md, Carte « Avis Steam » ; PROJECT.md, Should « avis Steam »).
// Sur la page d'un jeu du catalogue et sur ma fiche quand le jeu a un identifiant Steam.
// Ce sont les avis publics de Steam, pas ceux des membres de GAMEPLAY (Won't have).
// - Note globale en grand (« Très positives ») avec le pourcentage et le nombre d'avis ;
// - barre positif / négatif, avec les pouces et les pourcentages écrits (jamais la couleur seule) ;
// - 3 avis en français : pouce, heures de jeu de l'auteur, date, texte coupé à 300 caractères avec
//   « Lire la suite sur Steam » (nouvel onglet). Le texte est toujours affiché comme du texte.
// - Sans avis en français : « Pas encore d'avis en français » et le lien vers Steam.
// - Si Steam ne donne que le total (histogramme, quand appreviews ne répond pas) : le pourcentage et
//   le nombre d'avis, toutes langues, et « Lire les avis sur Steam ».
// - Steam ne répond pas du tout : un message court, la page reste utilisable.
// Composant serveur chargé à part (Suspense, avec SteamReviewsSkeleton) : il ne ralentit pas la page.

const TITLE_ID = "steam-reviews-title";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Paris",
});

const LINK_CLASSES =
  "inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-semibold text-accent-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent-text";

function steamAppUrl(steamAppId: number): string {
  return `${STEAM_STORE_APP_URL}/${steamAppId}/`;
}

// Lien vers la page du jeu sur Steam, dans un nouvel onglet
function SteamLink({ steamAppId, children }: { steamAppId: number; children: string }) {
  return (
    <a href={steamAppUrl(steamAppId)} target="_blank" rel="noopener noreferrer" className={LINK_CLASSES}>
      {children}
      <ExternalLinkIcon className="size-4" />
      <span className="sr-only"> (nouvel onglet)</span>
    </a>
  );
}

function CardFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section
      aria-labelledby={TITLE_ID}
      className={`flex flex-col gap-4 rounded-lg border border-border bg-surface p-5 shadow-card ${className}`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={TITLE_ID} className="text-base font-semibold text-foreground">
          Avis Steam
        </h2>
        <p className="text-xs text-subtle-foreground">Avis publics de Steam</p>
      </div>
      {children}
    </section>
  );
}

export default async function SteamReviewsCard({
  steamAppId,
  className = "",
}: {
  steamAppId: number;
  className?: string;
}) {
  let data: SteamReviews;
  try {
    data = await getSteamReviews(steamAppId);
  } catch (error) {
    console.error("Avis Steam indisponibles :", error instanceof Error ? error.message : error);
    return (
      <CardFrame className={className}>
        <p className="text-sm text-muted-foreground">Les avis Steam sont indisponibles pour le moment.</p>
        <SteamLink steamAppId={steamAppId}>Voir sur Steam</SteamLink>
      </CardFrame>
    );
  }

  return (
    <CardFrame className={className}>
      <ReviewScore data={data} />
      {data.source === "histogram" ? (
        <div className="flex flex-col items-start gap-1">
          <p className="text-sm text-muted-foreground">Les avis en français ne sont pas disponibles pour le moment.</p>
          <SteamLink steamAppId={steamAppId}>Lire les avis sur Steam</SteamLink>
        </div>
      ) : data.reviews.length === 0 ? (
        <div className="flex flex-col items-start gap-1">
          <p className="text-sm text-muted-foreground">Pas encore d&apos;avis en français.</p>
          <SteamLink steamAppId={steamAppId}>Voir sur Steam</SteamLink>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {data.reviews.map((review) => (
            <ReviewItem key={review.createdAt + review.text.slice(0, 20)} review={review} steamAppId={steamAppId} />
          ))}
        </ul>
      )}
    </CardFrame>
  );
}

// Note globale et barre positif / négatif
function ReviewScore({ data }: { data: SteamReviews }) {
  if (data.total === 0) {
    return <p className="text-sm text-muted-foreground">Aucun avis sur Steam pour le moment.</p>;
  }
  const positivePercent = getPercent(data.positive, data.total);
  const negativePercent = 100 - positivePercent;
  const count = `${formatNumber(data.total)} avis`;

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="text-figure font-bold text-foreground">
          {data.scoreLabel ?? `${formatPercent(positivePercent)} d'avis positifs`}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {data.scoreLabel ? `${formatPercent(positivePercent)} positifs · ` : ""}
          <span className="font-mono">{count}</span>
          {data.source === "histogram" ? " (toutes langues)" : " en français"}
        </p>
      </div>
      {/* Barre décorative : les pourcentages sont écrits juste dessous, avec les pouces */}
      <div aria-hidden="true" className="flex h-2 overflow-hidden rounded-full bg-surface-2">
        <span className="bg-success-text" style={{ width: `${positivePercent}%` }} />
        <span className="bg-danger-text" style={{ width: `${negativePercent}%` }} />
      </div>
      <div className="flex justify-between text-xs">
        <span className="flex items-center gap-1.5 text-success-text">
          <ThumbUpIcon className="size-4" />
          <span className="font-mono">{formatPercent(positivePercent)}</span> positifs
        </span>
        <span className="flex items-center gap-1.5 text-danger-text">
          <ThumbDownIcon className="size-4" />
          <span className="font-mono">{formatPercent(negativePercent)}</span> négatifs
        </span>
      </div>
    </div>
  );
}

// Un avis : pouce (avec son libellé), heures de jeu de l'auteur, date, texte
function ReviewItem({ review, steamAppId }: { review: SteamReview; steamAppId: number }) {
  return (
    <li className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <span
          className={`flex items-center gap-1.5 font-semibold ${review.votedUp ? "text-success-text" : "text-danger-text"}`}
        >
          {review.votedUp ? <ThumbUpIcon className="size-4" /> : <ThumbDownIcon className="size-4" />}
          {review.votedUp ? "Recommandé" : "Pas recommandé"}
        </span>
        <span className="font-mono text-muted-foreground">{formatHours(review.hoursPlayed)} de jeu</span>
        <span className="text-subtle-foreground">{dateFormatter.format(new Date(review.createdAt))}</span>
      </div>
      {/* Texte simple : React l'échappe, rien venu de Steam n'est interprété comme du HTML */}
      <p className="max-w-prose text-sm wrap-break-word text-foreground">{review.text}</p>
      {review.isTruncated && (
        <div>
          <SteamLink steamAppId={steamAppId}>Lire la suite sur Steam</SteamLink>
        </div>
      )}
    </li>
  );
}

// Chargement de la carte : mêmes places que la vraie (note, barre, 3 avis)
export function SteamReviewsSkeleton({ className = "" }: { className?: string }) {
  return (
    <section
      aria-busy="true"
      aria-label="Chargement des avis Steam"
      className={`flex flex-col gap-4 rounded-lg border border-border bg-surface p-5 shadow-card ${className}`}
    >
      <span className="text-base font-semibold text-foreground">Avis Steam</span>
      <span aria-hidden="true" className="skeleton h-7 w-48 rounded-sm" />
      <span aria-hidden="true" className="skeleton h-2 w-full rounded-full" />
      {[0, 1, 2].map((index) => (
        <span key={index} aria-hidden="true" className="flex flex-col gap-2">
          <span className="skeleton h-3 w-40 rounded-sm" />
          <span className="skeleton h-12 w-full rounded-sm" />
        </span>
      ))}
    </section>
  );
}
