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
import { ConsentCard } from "@/components/privacy/ConsentCard";
import { SITE_METADATA, SITE_VIEWPORT } from "@/data/copy/site-metadata";
import { AnalyticsTag } from "@/components/analytics/AnalyticsTag";
import { JsonLinkedData } from "@/components/seo/JsonLinkedData";
import { EARLY_SCRIPT } from "@/lib/analytics/early-scripts";
import { WEBSITE_JSON_LINKED_DATA } from "@/lib/seo/json-linked-data";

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

/** Applies the saved mode, palette and font before the first paint, so a dark reader never sees a light flash. */
const SAVED_THEME_SCRIPT = {
  __html: `(function(){try{var raw=localStorage.getItem('logika-theme-settings-v1');if(!raw)return;var t=JSON.parse(raw);var r=document.documentElement;if(t.mode){r.setAttribute('data-mode',t.mode);if(t.mode==='dark')r.classList.add('dark');}if(t.palette)r.setAttribute('data-palette',t.palette);if(t.font)r.setAttribute('data-font',t.font);}catch(e){}})();`,
};

const FONT_CLASS_NAMES = [
  fraunces.variable,
  jakarta.variable,
  newsreader.variable,
  syne.variable,
  bricolage.variable,
  cormorant.variable,
  jetbrains.variable,
].join(" ");

const DOCUMENT_LANGUAGE = "id";
/** The theme script sets attributes on <html> before React starts, so React must accept the difference. */
const ACCEPTS_EARLY_THEME = true;
const BODY_CLASS_NAME = "antialiased selection:bg-amber-300/40";
const CONTENT_CLASS_NAME = "relative z-10";

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: Readonly<RootLayoutProps>) {
  return (
    <html lang={DOCUMENT_LANGUAGE} className={FONT_CLASS_NAMES} suppressHydrationWarning={ACCEPTS_EARLY_THEME}>
      <head>
        <script dangerouslySetInnerHTML={SAVED_THEME_SCRIPT} />
        <script dangerouslySetInnerHTML={EARLY_SCRIPT} />
      </head>
      <body className={BODY_CLASS_NAME}>
        <JsonLinkedData data={WEBSITE_JSON_LINKED_DATA} />
        <Providers>
          <AmbientBackdrop />
          <div className={CONTENT_CLASS_NAME}>{children}</div>
        </Providers>
        <ConsentCard />
        <AnalyticsTag />
      </body>
    </html>
  );
}
