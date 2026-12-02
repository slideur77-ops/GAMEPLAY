"use client";

import { useGameEditDraft } from "@/components/GameEditDraft";
import { HeartIcon } from "@/components/icons";

// Cœur Favori du bandeau de la fiche (GameBanner). Une case à cocher reliée au formulaire « Mon avancement »
// par l'attribut form : même nom et même valeur qu'avant (« favorite » = « true »), « Enregistrer » la
// garde avec le reste ; décochée, elle n'est pas envoyée et le jeu n'est plus en favori.
// R15 (F23) : elle fait partie du brouillon de la fiche (GameEditDraft) : la cocher affiche
// « Modifications non enregistrées », et « Annuler les modifications » la remet comme avant.
// className : le verre du bandeau (HERO_GLASS_CLASSES), donné par GameBanner.

export default function GameFavoriteToggle({ className }: { className: string }) {
  const { formId, draft, setField } = useGameEditDraft();

  return (
    <label
      className={`group flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface/70 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-accent-text ${className}`}
    >
      <input
        type="checkbox"
        name="favorite"
        value="true"
        form={formId}
        checked={draft.favorite}
        onChange={(event) => setField("favorite", event.target.checked)}
        aria-label="Mettre en favori"
        className="sr-only"
      />
      {/* Les deux cœurs sont superposés : le changement se fait en fondu, avec un léger flou
          et une petite échelle (DESIGN.md, Animations), jamais d'un coup. Le cœur plein arrive
          avec ease-spring. Moins d'animations demandées : le changement reste, sans mouvement. */}
      <span className="relative size-5">
        <HeartIcon className="absolute inset-0 size-5 transition-[opacity,scale,filter] duration-(--duration-base) ease-out group-has-[:checked]:scale-80 group-has-[:checked]:opacity-0 group-has-[:checked]:blur-[3px]" />
        <HeartIcon
          filled
          className="absolute inset-0 size-5 scale-80 opacity-0 blur-[3px] transition-[opacity,scale,filter] duration-(--duration-base) ease-spring group-has-[:checked]:scale-100 group-has-[:checked]:opacity-100 group-has-[:checked]:blur-none"
        />
      </span>
    </label>
  );
}
