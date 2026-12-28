import {
  Fraunces,
  Plus_Jakarta_Sans,
  Newsreader,
  Syne,
  Bricolage_Grotesque,
  Cormorant_Garamond,
  JetBrains_Mono,
} from "next/font/google";
import { Providers } from "@/components/Providers";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { ConsentCard } from "@/components/privacy/ConsentCard";
import { AnalyticsTag } from "@/components/analytics/AnalyticsTag";
import { JsonLinkedData } from "@/components/seo/JsonLinkedData";
import { EARLY_SCRIPT } from "@/lib/analytics/early-scripts";
import { WEBSITE_JSON_LINKED_DATA } from "@/lib/seo/json-linked-data";
import { join } from "lodash-es";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap" });
/*
 * Syne, Bricolage and Cormorant serve only the "geometris" and "naskah" presets a reader picks by hand; the
 * default "editorial" never uses them. They stay declared, so a chosen preset still loads them on demand, but
 * they are not preloaded: that keeps about 113 KB off every first visit. The cost is a brief fallback font for
 * those readers. Font loader options must be written out in each call, so `preload` cannot be shared.
 */
const syne = Syne({ subsets: ["latin"], variable: "--font-syne", display: "swap", preload: false });
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
  preload: false,
});
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
  preload: false,
});
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

/** Applies the saved mode, palette and font before the first paint, so a dark reader never sees a light flash. */
const SAVED_THEME_SCRIPT = {
  __html: `(function(){try{var raw=localStorage.getItem('logika-theme-settings-v1');if(!raw)return;var t=JSON.parse(raw);var r=document.documentElement;if(t.mode){r.setAttribute('data-mode',t.mode);if(t.mode==='dark')r.classList.add('dark');}if(t.palette)r.setAttribute('data-palette',t.palette);if(t.font)r.setAttribute('data-font',t.font);}catch(e){}})();`,
};

const FONT_CLASS_NAMES = join(
  [
    fraunces.variable,
    jakarta.variable,
    newsreader.variable,
    syne.variable,
    bricolage.variable,
    cormorant.variable,
    jetbrains.variable,
  ],
  " "
);

const DOCUMENT_LANGUAGE = "id";
/** The theme script sets attributes on <html> before React starts, so React must accept the difference. */
const ACCEPTS_EARLY_THEME = true;
const BODY_CLASS_NAME = "antialiased selection:bg-amber-300/40";
const CONTENT_CLASS_NAME = "relative z-10";

interface RootDocumentProps {
  readonly children: React.ReactNode;
}

/** The two scripts that must run before the page paints: the saved theme, then the early setup. */
const EarlyScripts = () => (
  <head>
    <script dangerouslySetInnerHTML={SAVED_THEME_SCRIPT} />
    <script dangerouslySetInnerHTML={EARLY_SCRIPT} />
  </head>
);

const PageContent = ({ children }: RootDocumentProps) => <div className={CONTENT_CLASS_NAME}>{children}</div>;

const DocumentBody = ({ children }: RootDocumentProps) => <body className={BODY_CLASS_NAME}>{children}</body>;

const HtmlDocument = ({ children }: RootDocumentProps) => (
  <html lang={DOCUMENT_LANGUAGE} className={FONT_CLASS_NAMES} suppressHydrationWarning={ACCEPTS_EARLY_THEME}>
    {children}
  </html>
);

/**
 * The whole document around a page: fonts, the early scripts, providers, backdrop, consent and analytics. The root
 * layout and the global 404 page share it, because the 404 page does not render inside the root layout.
 */
export function RootDocument({ children }: RootDocumentProps) {
  return (
    <HtmlDocument>
      <EarlyScripts />
      <DocumentBody>
        <JsonLinkedData data={WEBSITE_JSON_LINKED_DATA} />
        <Providers>
          <AmbientBackdrop />
          <PageContent>{children}</PageContent>
        </Providers>
        <ConsentCard />
        <AnalyticsTag />
      </DocumentBody>
    </HtmlDocument>
  );
}
