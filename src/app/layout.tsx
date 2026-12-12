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
import { SITE_JSON_LD, SITE_METADATA, SITE_VIEWPORT } from "@/data/copy/site-metadata";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap" });
const syne = Syne({ subsets: ["latin"], variable: "--font-syne", display: "swap" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export const metadata = SITE_METADATA;
export const viewport = SITE_VIEWPORT;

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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_JSON_LD) }}
        />
        <Providers>
          <AmbientBackdrop />
          <div className="relative z-10">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
