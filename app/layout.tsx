import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// Polices de DESIGN.md, servies par l'appli elle-même (aucune requête vers Google dans le navigateur) :
// Geist pour le texte (font-sans), Geist Mono pour les chiffres (font-mono).
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "GAMEPLAY",
    template: "%s · GAMEPLAY",
  },
  description: "Tous tes jeux, toutes plateformes, dans une seule bibliothèque.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background font-sans text-foreground">
        {children}
      </body>
    </html>
  );
}
