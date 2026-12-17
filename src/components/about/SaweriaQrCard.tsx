import React from "react";
import { PiArrowSquareOutBold, PiHandHeartDuotone } from "react-icons/pi";
import { SupportQr } from "@/components/SupportQr";
import { text } from "@/components/ui/recipes";
import aboutCopy from "@/data/copy/about.json";
import navCopy from "@/data/copy/navigation.json";
import { saweriaQr as s } from "./SaweriaQrCard.styles";

const { badge, heading, description, directLinkLabel } = aboutCopy.support;
const { supportUrl } = navCopy.footer;

export function SaweriaQrCard() {
  const descriptionClassName = text({ size: "sm" });
  return (
    <div className={s.root()}>
      <div className="space-y-1.5">
        <span className={s.badge()}>
          <PiHandHeartDuotone className="h-3.5 w-3.5" /> {badge}
        </span>
        <h2 className="font-display text-xl font-bold">{heading}</h2>
        <p className={descriptionClassName}>{description}</p>
      </div>

      <SupportQr size="lg" />

      <a href={supportUrl} target="_blank" rel="noreferrer" className={s.directLink()}>
        {directLinkLabel} <PiArrowSquareOutBold className="h-3.5 w-3.5" />
      </a>
    </div>
  );
}
