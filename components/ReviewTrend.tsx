import { formatPercent } from "@/lib/format";
import { getPercent } from "@/lib/dashboard";
import type { ReviewMonth } from "@/lib/types";

// Courbe de la part d'avis positifs sur les 12 derniers mois (R11 ; DESIGN.md, Carte « Avis Steam »).
// Une seule série : pas de légende, le titre « 12 derniers mois » la nomme.
// - Trait de 2 px en accent-text (non-scaling-stroke), sans aire ; un mois sans avis fait un trou.
// - Échelle verticale serrée sur les valeurs (au moins 10 points d'écart), arrondie à la dizaine :
//   les bornes sont écrites à gauche ; le dernier mois a un point de 8 px et sa valeur écrite.
// - Survol à la souris : une colonne par mois, avec un trait vertical et la valeur du mois.
// - Lecteurs d'écran : un résumé en texte (début, fin, plus bas, plus haut) et la liste mois par mois.
// Textes en couleurs de texte (muted-foreground, foreground), jamais dans la couleur de la courbe.
// Composant serveur, sans JavaScript : le survol est en CSS.

const monthFormatter = new Intl.DateTimeFormat("fr-FR", { month: "short", year: "numeric", timeZone: "UTC" });

// Dimensions du dessin (unités du viewBox) ; la courbe s'étire sur toute la largeur
const WIDTH = 240;
const HEIGHT = 72;
const PADDING_Y = 6;

function monthLabel(month: string): string {
  const [year, monthNumber] = month.split("-").map(Number);
  return monthFormatter.format(new Date(Date.UTC(year, monthNumber - 1, 1)));
}

type Point = { month: string; percent: number | null; total: number };

export default function ReviewTrend({ months }: { months: ReviewMonth[] }) {
  const points: Point[] = months.map((month) => ({
    month: month.month,
    total: month.total,
    percent: month.total > 0 ? getPercent(month.positive, month.total) : null,
  }));
  const values = points.flatMap((point) => (point.percent === null ? [] : [point.percent]));

  if (values.length < 2) {
    return (
      <div className="flex flex-col gap-1.5">
        <p className="text-label font-medium text-muted-foreground">12 derniers mois</p>
        <p className="text-sm text-muted-foreground">Pas assez d&apos;avis pour tracer une courbe.</p>
      </div>
    );
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  let low = Math.floor(min / 10) * 10;
  let high = Math.ceil(max / 10) * 10;
  if (high - low < 10) {
    if (high < 100) high = Math.min(100, low + 10);
    else low = high - 10;
  }

  const step = WIDTH / (points.length - 1);
  const x = (index: number) => index * step;
  const y = (percent: number) => PADDING_Y + ((high - percent) / (high - low)) * (HEIGHT - 2 * PADDING_Y);

  // Tracé coupé aux mois sans avis
  let path = "";
  let drawing = false;
  points.forEach((point, index) => {
    if (point.percent === null) {
      drawing = false;
      return;
    }
    path += `${drawing ? "L" : "M"}${x(index).toFixed(2)} ${y(point.percent).toFixed(2)} `;
    drawing = true;
  });

  const lastIndex = points.findLastIndex((point) => point.percent !== null);
  const last = points[lastIndex];
  const first = points.find((point) => point.percent !== null) ?? last;
  const lowest = points.reduce((best, point) =>
    point.percent !== null && (best.percent === null || point.percent < best.percent) ? point : best,
  );
  const highest = points.reduce((best, point) =>
    point.percent !== null && (best.percent === null || point.percent > best.percent) ? point : best,
  );
  const summary =
    `Part d'avis positifs sur les 12 derniers mois : ${formatPercent(first.percent ?? 0)} en ${monthLabel(first.month)}, ` +
    `${formatPercent(last.percent ?? 0)} en ${monthLabel(last.month)} ; plus bas ${formatPercent(lowest.percent ?? 0)} ` +
    `(${monthLabel(lowest.month)}), plus haut ${formatPercent(highest.percent ?? 0)} (${monthLabel(highest.month)}).`;

  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="flex items-baseline justify-between gap-3 text-label font-medium text-muted-foreground">
        12 derniers mois
        <span className="text-foreground">
          <span className="font-mono">{formatPercent(last.percent ?? 0)}</span>
          <span className="font-normal text-muted-foreground"> en {monthLabel(last.month)}</span>
        </span>
      </figcaption>

      <div className="flex gap-2">
        {/* Bornes de l'échelle */}
        <div aria-hidden="true" className="flex h-18 flex-col justify-between font-mono text-xs text-subtle-foreground">
          <span>{high}</span>
          <span>{low}</span>
        </div>

        <div role="img" aria-label={summary} className="relative h-18 flex-1">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 size-full overflow-visible"
          >
            {/* Repères discrets haut et bas */}
            <line x1="0" x2={WIDTH} y1={PADDING_Y} y2={PADDING_Y} className="stroke-border" vectorEffect="non-scaling-stroke" />
            <line
              x1="0"
              x2={WIDTH}
              y1={HEIGHT - PADDING_Y}
              y2={HEIGHT - PADDING_Y}
              className="stroke-border"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={path}
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className="stroke-accent-text"
            />
          </svg>

          {/* Point du dernier mois (8 px, anneau de la couleur de la carte) : en HTML pour rester rond */}
          <span
            aria-hidden="true"
            className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-text ring-2 ring-surface"
            style={{ left: `${(x(lastIndex) / WIDTH) * 100}%`, top: `${(y(last.percent ?? 0) / HEIGHT) * 100}%` }}
          />

          {/* Survol : une colonne par mois, trait vertical et valeur du mois */}
          {/* overflow-x-clip : la colonne du dernier mois dépasse à droite sans créer de défilement */}
          <div aria-hidden="true" className="absolute inset-0 overflow-x-clip">
            {points.map((point, index) => (
              <div
                key={point.month}
                className="group absolute inset-y-0 -translate-x-1/2"
                style={{ left: `${(index / (points.length - 1)) * 100}%`, width: `${100 / (points.length - 1)}%` }}
              >
                <span className="absolute inset-y-0 left-1/2 w-px bg-border-input opacity-0 transition-opacity group-hover:opacity-100" />
                {/* Bulle calée à gauche (premiers mois), au centre, ou à droite (derniers mois) : elle
                    reste dans la courbe et ne fait jamais défiler la page */}
                <span
                  className={`pointer-events-none absolute bottom-full z-10 mb-2 rounded-sm border border-border bg-surface-2 px-2 py-1 text-xs whitespace-nowrap text-foreground opacity-0 transition-opacity group-hover:opacity-100 ${
                    index < points.length / 3
                      ? "left-1/2"
                      : index > (points.length * 2) / 3
                        ? "right-1/2"
                        : "left-1/2 -translate-x-1/2"
                  }`}
                >
                  {monthLabel(point.month)} ·{" "}
                  {point.percent === null ? "aucun avis" : <span className="font-mono">{formatPercent(point.percent)}</span>}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="flex justify-between pl-7 text-xs text-subtle-foreground">
        <span>{monthLabel(points[0].month)}</span>
        <span>{monthLabel(points[points.length - 1].month)}</span>
      </div>

      {/* Les valeurs mois par mois, pour les lecteurs d'écran */}
      <ul className="sr-only">
        {points.map((point) => (
          <li key={point.month}>
            {monthLabel(point.month)} : {point.percent === null ? "aucun avis" : `${formatPercent(point.percent)} d'avis positifs`}
          </li>
        ))}
      </ul>
    </figure>
  );
}
