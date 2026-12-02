import type { ReactNode } from "react";
import { ExternalLinkIcon, ThumbDownIcon, ThumbUpIcon } from "@/components/icons";
import ReviewTrend from "@/components/ReviewTrend";
import { formatStars, StarRow } from "@/components/StarRating";
import { STEAM_STORE_APP_URL } from "@/lib/constants";
import { getPercent } from "@/lib/dashboard";
import { formatHours, formatNumber, formatPercent } from "@/lib/format";
import { getSteamReviews } from "@/lib/steam";
import type { ReviewTally, SteamFrenchReviews, SteamReview, SteamReviews } from "@/lib/types";

// Carte « Avis Steam » (R9, revue en R11 ; DESIGN.md, Carte « Avis Steam » ; PROJECT.md, Should
// « avis Steam »). Sur la page d'un jeu du catalogue et sur ma fiche quand le jeu a un identifiant Steam.
// Ce sont les avis publics de Steam, pas ceux des membres de GAMEPLAY (Won't have).
// - Deux lignes d'étoiles, « Tous les avis » et « 30 derniers jours » (histogramme de Steam, toutes
//   langues) : part d'avis positifs ÷ 20, arrondie à la demi-étoile (80 % → 4 étoiles), avec les mêmes
//   étoiles que ma note, en lecture seule, et toujours le texte à côté
//   (« 4 / 5 · 80 % d'avis positifs · 3 059 889 avis ») : jamais les étoiles seules.
// - Petite courbe de la part d'avis positifs sur les 12 derniers mois (ReviewTrend).
// - Quand appreviews répond : « Avis en français », le libellé de Steam (« Très positives ») et 3 vrais
//   avis : pouce (avec « Recommandé » ou « Pas recommandé » écrit), heures de jeu de l'auteur, date,
//   texte coupé à 300 caractères avec « Lire la suite sur Steam » (nouvel onglet). Texte toujours
//   affiché comme du texte. Sans avis en français : « Pas encore d'avis en français ».
// - appreviews ne répond pas : « Lire les avis sur Steam ». Jamais d'avis inventé.
// - Histogramme indisponible mais appreviews disponible : une seule ligne d'étoiles, « Avis en français ».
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

const CARD_CLASSES = "flex flex-col gap-5 rounded-lg border border-border bg-surface p-5 shadow-card";

function steamAppUrl(steamAppId: number): string {
  return `${STEAM_STORE_APP_URL}/${steamAppId}/`;
}

// Note en étoiles tirée d'un pourcentage d'avis positifs (déjà arrondi à l'unité) : ÷ 20, arrondie à la
// demi-étoile. Calculée à partir du pourcentage affiché, pour que les deux concordent.
export function starsFromPercent(percent: number): number {
  return Math.round(percent / 10) / 2;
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
    <section aria-labelledby={TITLE_ID} className={`${CARD_CLASSES} ${className}`}>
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
        <div>
          <SteamLink steamAppId={steamAppId}>Voir sur Steam</SteamLink>
        </div>
      </CardFrame>
    );
  }

  const { history, french } = data;

  return (
    <CardFrame className={className}>
      {history ? (
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] md:items-end md:gap-8">
          <dl className="flex flex-col gap-4">
            <ScoreLine label="Tous les avis" tally={history.all} note="toutes langues" />
            <ScoreLine label="30 derniers jours" tally={history.recent} />
          </dl>
          <ReviewTrend months={history.months} />
        </div>
      ) : (
        french && (
          <dl>
            <ScoreLine label="Avis en français" tally={french} />
          </dl>
        )
      )}

      <div className="border-t border-border pt-5">
        {french ? (
          <FrenchReviews french={french} steamAppId={steamAppId} />
        ) : (
          <div className="flex flex-col items-start gap-1">
            <p className="text-sm text-muted-foreground">Les avis en français ne sont pas disponibles pour le moment.</p>
            <SteamLink steamAppId={steamAppId}>Lire les avis sur Steam</SteamLink>
          </div>
        )}
      </div>
    </CardFrame>
  );
}

// Une ligne d'étoiles : libellé, étoiles (décoratives) et le texte complet à côté
function ScoreLine({ label, tally, note }: { label: string; tally: ReviewTally; note?: string }) {
  if (tally.total === 0) {
    return (
      <div className="flex flex-col gap-1.5">
        <dt className="text-label font-medium text-muted-foreground">{label}</dt>
        <dd className="text-sm text-muted-foreground">Aucun avis sur cette période.</dd>
      </div>
    );
  }
  const percent = getPercent(tally.positive, tally.total);
  const stars = starsFromPercent(percent);
  return (
    <div className="flex flex-col gap-1.5">
      <dt className="text-label font-medium text-muted-foreground">
        {label}
        {note && <span className="text-subtle-foreground"> · {note}</span>}
      </dt>
      <dd className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <StarRow stars={stars} size="lg" />
        <span className="text-sm text-muted-foreground">
          <span className="font-mono text-base font-semibold text-foreground">{formatStars(stars)} / 5</span>
          {" · "}
          <span className="font-mono">{formatPercent(percent)}</span> d&apos;avis positifs
          {" · "}
          <span className="font-mono">{formatNumber(tally.total)}</span> avis
        </span>
      </dd>
    </div>
  );
}

// Les avis en français : libellé de Steam, nombre d'avis, puis 3 vrais avis (ou « Pas encore… »)
function FrenchReviews({ french, steamAppId }: { french: SteamFrenchReviews; steamAppId: number }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="text-sm font-semibold text-foreground">
          Avis en français
          {french.scoreLabel && <span className="font-normal text-muted-foreground"> · {french.scoreLabel}</span>}
        </h3>
        {french.total > 0 && (
          <p className="text-xs text-subtle-foreground">
            <span className="font-mono">{formatNumber(french.total)}</span> avis en français
          </p>
        )}
      </div>
      {french.reviews.length === 0 ? (
        <div className="flex flex-col items-start gap-1">
          <p className="text-sm text-muted-foreground">Pas encore d&apos;avis en français.</p>
          <SteamLink steamAppId={steamAppId}>Voir sur Steam</SteamLink>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {french.reviews.map((review) => (
            <ReviewItem key={review.createdAt + review.text.slice(0, 20)} review={review} steamAppId={steamAppId} />
          ))}
        </ul>
      )}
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
        <span className="text-muted-foreground">
          <span className="font-mono">{formatHours(review.hoursPlayed)}</span> de jeu
        </span>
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

// Chargement de la carte : mêmes places que la vraie (2 lignes d'étoiles et la courbe, puis 3 avis)
export function SteamReviewsSkeleton({ className = "" }: { className?: string }) {
  return (
    <section aria-busy="true" aria-label="Chargement des avis Steam" className={`${CARD_CLASSES} ${className}`}>
      <span className="text-base font-semibold text-foreground">Avis Steam</span>
      <span aria-hidden="true" className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] md:gap-8">
        <span className="flex flex-col gap-4">
          {[0, 1].map((index) => (
            <span key={index} className="flex flex-col gap-2">
              <span className="skeleton h-3 w-24 rounded-sm" />
              <span className="skeleton h-5 w-72 max-w-full rounded-sm" />
            </span>
          ))}
        </span>
        <span className="skeleton h-24 w-full rounded-md" />
      </span>
      {[0, 1, 2].map((index) => (
        <span key={index} aria-hidden="true" className="flex flex-col gap-2">
          <span className="skeleton h-3 w-40 rounded-sm" />
          <span className="skeleton h-12 w-full rounded-sm" />
        </span>
      ))}
    </section>
  );
}
