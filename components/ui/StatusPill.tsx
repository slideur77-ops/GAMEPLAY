import { STATUS_COLOR_CLASSES, STATUS_LABELS } from "@/lib/constants";
import type { Status } from "@/lib/types";

// StatusPill de DESIGN.md : un point de la couleur du statut et son libellé, rayon sm.
// Le libellé est toujours écrit : l'information ne passe jamais par la couleur seule.
// - "solid" (par défaut) : sur une carte pleine. Fond surface-2, libellé de la couleur du statut
//   (sauf « Abandonné », en muted-foreground), comme le tableau des statuts de DESIGN.md.
// - "glass" : posée sur une image ou un dégradé (GameCover). Verre flouté, libellé en foreground :
//   sous le verre, le fond change d'un jeu à l'autre, et un libellé en couleur pourrait passer
//   sous le contraste AA ; le point garde la couleur du statut.
// - "frame" (R14) : sur l'image d'une carte de jeu. Puce pleine frame-tint (la teinte du jeu), jamais
//   de verre ; libellé en foreground, point de la couleur du statut.

type StatusPillProps = {
  status: Status;
  variant?: "solid" | "glass" | "frame";
  className?: string;
};

const VARIANT_CLASSES = {
  solid: "border-border bg-surface-2",
  glass: "border-glass-border bg-glass backdrop-blur-md",
  // Fond de la carte qui la porte : teinté, ou neutre sur une carte neutre ou Abandonnée (--card-tint)
  frame: "border-transparent bg-[var(--card-tint,var(--frame-tint))]",
} as const;

export default function StatusPill({ status, variant = "solid", className = "" }: StatusPillProps) {
  const colors = STATUS_COLOR_CLASSES[status];
  const labelColor = variant === "solid" ? colors.text : "text-foreground";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-1 text-label font-medium whitespace-nowrap ${VARIANT_CLASSES[variant]} ${className}`}
    >
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${colors.dot}`} />
      <span className={labelColor}>{STATUS_LABELS[status]}</span>
    </span>
  );
}
