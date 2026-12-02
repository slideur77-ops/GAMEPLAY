import type { Metadata } from "next";
import { Archivo, Geist_Mono } from "next/font/google";
import "./globals.css";

// Polices de DESIGN.md, servies par l'appli elle-même (aucune requête vers Google dans le navigateur) :
// Archivo pour le texte (font-sans, R14), Geist Mono pour les chiffres (font-mono).
// Archivo est variable en graisse et en largeur (axe wdth) : les noms de jeux sont élargis (stretch-card).
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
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
    <html lang="fr" className={`${archivo.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background font-sans text-foreground">
        {children}
      </body>
    </html>
  );
}
