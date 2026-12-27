import type { MetadataRoute } from "next";
import siteCopy from "@/data/copy/site.json";
import navigationCopy from "@/data/copy/navigation.json";

export const dynamic = "force-static";

const APP_ROOT = "/";
/** Category names from the W3C manifest list that app stores read; not shown to readers. */
const CATEGORIES = ["education", "books"];

/** Web app manifest; icons are rendered by scripts/brand/render-icons.mjs. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: APP_ROOT,
    name: siteCopy.siteName,
    short_name: navigationCopy.brand.name,
    description: siteCopy.description,
    start_url: APP_ROOT,
    scope: APP_ROOT,
    display: "standalone",
    background_color: siteCopy.themeColors.light,
    // Light paper is the default theme. The theme-color meta tags already switch to deep nila for dark mode, but the
    // manifest takes one colour only, and a dark bar over the light splash looked broken.
    theme_color: siteCopy.themeColors.light,
    categories: CATEGORIES,
    lang: "id",
    orientation: "any",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
