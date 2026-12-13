import React from "react";
import navCopy from "@/data/copy/navigation.json";
import { supportQr as s } from "./SupportQr.styles";

/** The Saweria QR code as a static image, linking to the same page for those who cannot scan it. */
export function SupportQr({ size = "sm" }: { size?: "sm" | "lg" }) {
  const { footer } = navCopy;

  return (
    <a href={footer.supportUrl} target="_blank" rel="noreferrer" className={s.frame({ size })}>
      <img
        src={footer.qrImage}
        alt={footer.qrAlt}
        width={290}
        height={290}
        loading="lazy"
        className={s.image()}
      />
    </a>
  );
}
