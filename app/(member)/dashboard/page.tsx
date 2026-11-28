import type { Metadata } from "next";
import DashboardHero from "@/components/DashboardHero";
import DashboardRecent from "@/components/DashboardRecent";
import DashboardResume from "@/components/DashboardResume";
import DashboardStatCards from "@/components/DashboardStatCards";
import DashboardStatuses from "@/components/DashboardStatuses";
import ErrorState from "@/components/ErrorState";
import PageHeader from "@/components/PageHeader";
import { requireProfile, requireUser } from "@/lib/auth";
import { buildDashboard } from "@/lib/dashboard";
import { getLibraryGames } from "@/lib/library";
import type { LibraryGame } from "@/lib/types";

export const metadata: Metadata = {
  title: "Tableau de bord",
};

// « Bonjour » de 5 h à 18 h, « Bonsoir » le reste du temps (DESIGN.md, En-tête).
// À l'heure de Paris : le serveur de Vercel est à l'heure UTC.
const parisHourFormatter = new Intl.DateTimeFormat("fr-FR", {
  hour: "numeric",
  hourCycle: "h23",
  timeZone: "Europe/Paris",
});

function getGreeting(now: Date) {
  const hourPart = parisHourFormatter
    .formatToParts(now)
    .find((part) => part.type === "hour");
  const hour = Number(hourPart?.value);
  return hour >= 5 && hour < 18 ? "Bonjour" : "Bonsoir";
}

// Le tableau de bord rempli (ou à zéro si la bibliothèque est vide : etat-01).
// Tous les chiffres sont calculés une seule fois par buildDashboard, à partir des mêmes jeux que la
// bibliothèque (getLibraryGames : une carte par jeu, même sur plusieurs plateformes).
// - Mobile et jusqu'à 1279 px : une colonne, dans cet ordre : bandeau, cartes de statistiques,
//   À reprendre, Statuts, Récemment modifiés (l'ordre de lecture, au clavier comme à l'écran).
// - À partir de 1280 px : 2 colonnes (maquette desktop-01). À gauche : bandeau, cartes, Récemment
//   modifiés ; à droite (360 px) : À reprendre, puis Statuts sur la hauteur des deux dernières rangées.
function DashboardContent({ games, now }: { games: LibraryGame[]; now: Date }) {
  const data = buildDashboard(games);

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_--spacing(90)] xl:grid-rows-[auto_auto_1fr]">
      <DashboardHero
        gameCount={data.gameCount}
        mostPlayed={data.mostPlayed}
        className="xl:col-start-1 xl:row-start-1"
      />
      <DashboardStatCards data={data} className="xl:col-start-1 xl:row-start-2" />
      <DashboardResume games={data.toResume} className="xl:col-start-2 xl:row-start-1" />
      <DashboardStatuses
        statuses={data.statuses}
        gameCount={data.gameCount}
        className="xl:col-start-2 xl:row-span-2 xl:row-start-2"
      />
      <DashboardRecent
        games={data.recent}
        totalHours={data.totalHours}
        now={now}
        className="xl:col-start-1 xl:row-start-3"
      />
    </div>
  );
}

// Tableau de bord (T8, US-07 ; DESIGN.md, Tableau de bord ; maquettes desktop-01, mobile-01,
// sans-image-01 et etat-01). États : chargement (loading.tsx), erreur (ErrorState), vide (tout à 0), rempli.
export default async function DashboardPage() {
  // Vérifie qui est connecté (sinon /login), puis lit en même temps mon pseudo et mes jeux
  const { supabase, user } = await requireUser();
  const [{ username, profileError }, games] = await Promise.all([
    requireProfile(),
    getLibraryGames(supabase, user.id),
  ]);
  // L'heure de la visite (après requireUser, qui attend une vraie visite) : salutation et « il y a 2 h »
  const now = new Date();
  const greeting = getGreeting(now);

  return (
    <main className="flex w-full flex-1 flex-col px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto flex w-full max-w-page flex-1 flex-col">
        {/* « Bonsoir, Matteo » : le pseudo en accent-text (DESIGN.md, En-tête de page) */}
        <PageHeader
          eyebrow="Tableau de bord"
          title={
            username ? (
              <>
                {greeting}, <span className="text-accent-text">{username}</span>
              </>
            ) : (
              greeting
            )
          }
        />

        {/* Pseudo illisible : le tableau de bord s'affiche quand même, avec ce message au-dessus */}
        {profileError && (
          <p role="alert" className="mb-4 text-sm text-danger-text">
            Impossible de charger ton profil. Recharge la page pour réessayer.
          </p>
        )}

        {games === null ? (
          // Erreur : message rassurant et « Réessayer » (maquette etat-05).
          // Pas de « Retour au tableau de bord » : on y est déjà.
          <ErrorState
            title="Impossible de charger tes jeux"
            description="La connexion au serveur a échoué. Tes jeux ne sont pas perdus : vérifie ta connexion puis réessaie."
            showDashboardLink={false}
          />
        ) : (
          <DashboardContent games={games} now={now} />
        )}
      </div>
    </main>
  );
}
