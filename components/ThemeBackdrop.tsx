// Fond teinté de la fiche d'un jeu et de la page d'un jeu du catalogue (R11 ; DESIGN.md, Images des
// jeux, « Bandeau de la fiche »). Décoratif.
// Uni en accent-tint (la couleur sombre du thème) derrière l'en-tête et le bandeau, jusqu'à la barre
// de navigation (aucun bord), puis un long dégradé de 192 px vers le fond de la page. Le bas du bandeau
// s'efface dans ce fond (HeroBanner, dégradé court en bas) : aucune ligne entre le bandeau et les cartes.
// À poser en premier enfant d'un conteneur « relative » qui porte le thème.
export default function ThemeBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-[32rem] bg-linear-to-b from-accent-tint from-[calc(100%-12rem)] to-background lg:h-[44rem]"
    />
  );
}
