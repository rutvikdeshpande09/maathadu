import type { Metadata } from "next";
import { Newsreader, Inter, Noto_Serif_Kannada, Noto_Sans_Kannada } from "next/font/google";
import "./globals.css";

const serif = Newsreader({ variable: "--f-serif", subsets: ["latin"], style: ["normal", "italic"] });
const sans = Inter({ variable: "--f-sans", subsets: ["latin"] });
const knSerif = Noto_Serif_Kannada({ variable: "--f-kn-serif", subsets: ["kannada"] });
const knSans = Noto_Sans_Kannada({ variable: "--f-kn-sans", subsets: ["kannada"] });

export const metadata: Metadata = {
  title: "Maathadu (ಮಾತಾಡು): a quiet place to practice speaking Kannada",
  description:
    "A calm pronunciation coach for kids who understand Kannada but freeze when they have to speak it to their grandparents. No accounts. Nothing stored.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${knSerif.variable} ${knSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
