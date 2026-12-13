import React from "react";
import { PiArrowSquareOutBold, PiHandHeartDuotone } from "react-icons/pi";
import { SupportQr } from "@/components/SupportQr";
import { text } from "@/components/ui/recipes";
import aboutCopy from "@/data/copy/about.json";
import navCopy from "@/data/copy/navigation.json";
import { saweriaQr as s } from "./SaweriaQrCard.styles";

export function SaweriaQrCard() {
  const { support } = aboutCopy;

  return (
    <div className={s.root()}>
      <div className="space-y-1.5">
        <span className={s.badge()}>
          <PiHandHeartDuotone className="h-3.5 w-3.5" /> {support.badge}
        </span>
        <h2 className="font-display text-xl font-bold">{support.heading}</h2>
        <p className={text({ size: "sm" })}>{support.description}</p>
      </div>

      <SupportQr size="lg" />

      <a href={navCopy.footer.supportUrl} target="_blank" rel="noreferrer" className={s.directLink()}>
        {support.directLinkLabel} <PiArrowSquareOutBold className="h-3.5 w-3.5" />
      </a>
    </div>
  );
}
