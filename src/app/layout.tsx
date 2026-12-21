import type { Metadata } from "next";
import {
  Newsreader,
  IBM_Plex_Sans,
  IBM_Plex_Mono,
  Noto_Serif_Kannada,
  Noto_Sans_Kannada,
} from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"] });
const plexSans = IBM_Plex_Sans({ variable: "--font-plex-sans", subsets: ["latin"], weight: ["400", "500", "600"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500"] });
const knSerif = Noto_Serif_Kannada({ variable: "--font-kn-serif", subsets: ["kannada"] });
const knSans = Noto_Sans_Kannada({ variable: "--font-kn-sans", subsets: ["kannada"] });

export const metadata: Metadata = {
  title: "Maathadu (ಮಾತಾಡು): speak Kannada with your grandparents",
  description:
    "A pronunciation coach for kids who understand Kannada but are afraid to speak it to their grandparents.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${plexSans.variable} ${plexMono.variable} ${knSerif.variable} ${knSans.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
