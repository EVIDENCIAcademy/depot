import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "EVIDENCIA — Du diagnostic au plan de formation",
  description: "Démonstration : diagnostic des compétences et plan de formation sur mesure",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
