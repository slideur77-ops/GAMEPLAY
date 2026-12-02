import type { Metadata } from "next";
import AddGameForm from "@/components/AddGameForm";
import PageHeader from "@/components/PageHeader";
import { requireUser } from "@/lib/auth";
import { GAME_NAME_MAX_LENGTH } from "@/lib/constants";
import { toNameKey } from "@/lib/games";
import { getLibraryGames } from "@/lib/library";
import type { Platform } from "@/lib/types";
import { countCharacters, isGenre, parseSteamAppId } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Ajouter un jeu",
};

// Nom prérempli depuis l'adresse (?name=…) : seulement un texte qui respecte la règle du nom
// (100 caractères maximum). Sinon, le champ reste vide.
function readDefaultName(value: string | string[] | undefined): string {
  if (typeof value !== "string") return "";
  const name = value.trim();
  return countCharacters(name) <= GAME_NAME_MAX_LENGTH ? name : "";
}

// Formulaire d'ajout d'un jeu (DESIGN.md, Ajouter un jeu ; maquettes desktop-04 et mobile-04) :
// 3 étapes numérotées dans une carte (AddGameForm), bouton fixé en bas de l'écran sur mobile.
// Une fois le jeu enregistré, l'action renvoie vers /library.
// T6 : ?name=…&genre=… préremplit le nom et le genre (bouton « Ajouter une plateforme » de la fiche).
// Ces valeurs viennent de l'adresse : elles sont vérifiées ici (genre de la liste fixe), puis revérifiées
// par le formulaire et par le serveur à l'envoi, comme une saisie à la main.
// R8 : ?name=…&steam_app_id=… (« Ajouter » de Découvrir) préremplit aussi l'image Steam ; son thème est
// lu sur l'image à l'arrivée, comme un choix d'image normal. L'identifiant est vérifié ici (entier
// positif), puis revérifié par le serveur à l'envoi (readAddGameImage). Rien n'est ajouté sans
// « Ajouter à ma bibliothèque » : la plateforme, le genre et le statut restent à choisir.
// R15 (F36) : mes jeux sont lus (nom et plateformes) pour n'afficher l'aide « Déjà sur … » que si le nom
// tapé est celui d'un de mes jeux. Si la lecture échoue, l'ajout marche quand même, sans cette aide.
export default async function NewGamePage({ searchParams }: PageProps<"/library/new">) {
  // Réservé aux membres : sinon, renvoi vers /login
  const { supabase, user } = await requireUser();
  const { name, genre, steam_app_id: steamAppId } = await searchParams;
  const games = await getLibraryGames(supabase, user.id);
  const ownedPlatforms: Record<string, Platform[]> = {};
  for (const game of games ?? []) ownedPlatforms[toNameKey(game.name)] = game.platforms;

  return (
    <main className="flex w-full flex-1 flex-col px-4 py-6 md:px-7 md:py-8 3xl:px-10">
      <div className="flex w-full flex-1 flex-col">
        {/* Pas de bouton « Ajouter un jeu » dans l'en-tête : on est déjà sur l'ajout */}
        <PageHeader
          backLink={{ href: "/library", label: "Revenir à la bibliothèque" }}
          title="Ajouter un jeu"
          showAddGame={false}
        />

        <AddGameForm
          defaultName={readDefaultName(name)}
          defaultGenre={isGenre(genre) ? genre : undefined}
          defaultSteamAppId={parseSteamAppId(steamAppId)}
          ownedPlatforms={ownedPlatforms}
        />
      </div>
    </main>
  );
}
