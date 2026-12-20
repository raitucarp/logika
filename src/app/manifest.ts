import type { MetadataRoute } from "next";
import siteCopy from "@/data/copy/site.json";
import navigationCopy from "@/data/copy/navigation.json";

export const dynamic = "force-static";

/** Web app manifest; icons are rendered by scripts/brand/render-icons.mjs. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteCopy.siteName,
    short_name: navigationCopy.brand.name,
    description: siteCopy.description,
    start_url: "/",
    display: "standalone",
    background_color: siteCopy.themeColors.light,
    theme_color: siteCopy.themeColors.dark,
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
