import type { Metadata, Viewport } from "next";
import {
  Fraunces,
  Plus_Jakarta_Sans,
  Newsreader,
  Syne,
  Bricolage_Grotesque,
  Cormorant_Garamond,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});
const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});
const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  display: "swap",
});
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://logika.raitucarp.name"),
  title: {
    default: "Logika — Almanak Interaktif Open Logic Berbahasa Indonesia",
    template: "%s · Logika",
  },
  description:
    "Pelajari logika formal, teori himpunan, dan fondasi matematika dari Open Logic Project melalui 16 format pengalaman: landing page awam, lab interaktif 3D, cerpen Nusantara, fabel anak, puisi, dialog Sokrates, hingga animasi Remotion.",
  keywords: [
    "logika",
    "open logic project",
    "teori himpunan",
    "ekstensionalitas",
    "himpunan bagian",
    "himpunan kuasa",
    "belajar logika bahasa indonesia",
    "matematika interaktif",
  ],
  authors: [{ name: "Logika Project" }],
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://logika.raitucarp.name",
    siteName: "Logika — Almanak Open Logic",
    title: "Logika — Almanak Interaktif Open Logic Berbahasa Indonesia",
    description:
      "Satu konsep logika, enam belas pintu pemahaman: dari ilustrasi awam, simulasi interaktif, sastra Indonesia, fabel anak, hingga animasi matematis.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Logika — Almanak Open Logic",
    description:
      "Jelajahi seluruh semesta logika formal lewat 16 format interaktif, peta dunia RPG, dan pohon keahlian.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F3EA" },
    { media: "(prefers-color-scheme: dark)", color: "#12171F" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const fontClasses = [
    fraunces.variable,
    jakarta.variable,
    newsreader.variable,
    syne.variable,
    bricolage.variable,
    cormorant.variable,
    jetbrains.variable,
  ].join(" ");

  return (
    <html lang="id" className={fontClasses} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var raw=localStorage.getItem('logika-theme-settings-v1');if(!raw)return;var t=JSON.parse(raw);var r=document.documentElement;if(t.mode){r.setAttribute('data-mode',t.mode);if(t.mode==='dark')r.classList.add('dark');}if(t.palette)r.setAttribute('data-palette',t.palette);if(t.font)r.setAttribute('data-font',t.font);}catch(e){}})();`,
          }}
        />
      </head>
      <body className="antialiased selection:bg-amber-300/40">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Logika — Almanak Open Logic",
              url: "https://logika.raitucarp.name",
              inLanguage: "id",
              description:
                "Ensiklopedia interaktif berbahasa Indonesia berbasis Open Logic Project dengan 16 format pembelajaran per topik.",
            }),
          }}
        />
        <Providers>
          <AmbientBackdrop />
          <div className="relative z-10">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
