import type { Metadata, Viewport } from "next";
import { Inter, League_Gothic } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const leagueGothic = League_Gothic({ variable: "--font-league-gothic", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Greedy Adventures — Find your kind of adventure",
  description:
    "Skydive around the world. Pick a first jump with the Greedy Adventures booking assistant: packages, photos and a booking request in one chat.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${leagueGothic.variable}`}>
      <body>{children}</body>
    </html>
  );
}
