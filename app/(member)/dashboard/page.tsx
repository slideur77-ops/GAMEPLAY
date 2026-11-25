import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import { requireProfile } from "@/lib/auth";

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

// Page simple : elle prouve que le profil existe (pseudo). Le vrai tableau de bord arrive avec T8.
export default async function DashboardPage() {
  // Vérifie qui est connecté (sinon /login) et lit son pseudo
  const { username, profileError } = await requireProfile();
  const greeting = getGreeting(new Date());

  return (
    <main className="w-full px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto w-full max-w-page">
        <PageHeader>
          <h1 className="text-3xl font-semibold text-foreground">
            {username ? (
              <>
                <span className="block text-base font-normal text-muted-foreground">
                  {greeting},
                </span>
                <span className="block truncate">{username}</span>
              </>
            ) : (
              greeting
            )}
          </h1>
        </PageHeader>

        {profileError ? (
          <p role="alert" className="text-base text-danger-text">
            Impossible de charger ton profil. Recharge la page pour réessayer.
          </p>
        ) : (
          <p className="text-base text-muted-foreground">
            Ton tableau de bord arrive bientôt.
          </p>
        )}
      </div>
    </main>
  );
}
