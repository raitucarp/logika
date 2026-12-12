"use client";

import React, { useState } from "react";
import {
  PiCoffeeDuotone,
  PiArrowSquareOutBold,
  PiHeartDuotone,
  PiQrCodeDuotone,
} from "react-icons/pi";
import { iconTile, text } from "@/components/ui/recipes";
import aboutCopy from "@/data/copy/about.json";
import { cn } from "@/lib/utils";
import { saweriaQr as s } from "./SaweriaQrCard.styles";

export function SaweriaQrCard() {
  const { support } = aboutCopy;
  const [showLiveQr, setShowLiveQr] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);

  return (
    <div className={s.root()}>
      <div className="space-y-1.5">
        <span className={s.badge()}>
          <PiCoffeeDuotone className="h-3.5 w-3.5" /> {support.badge}
        </span>
        <h2 className="font-display text-xl font-bold">{support.heading}</h2>
        <p className={text({ size: "sm" })}>{support.description}</p>
      </div>

      {showLiveQr && !qrFailed ? (
        <div className="w-full max-w-[290px] space-y-2">
          <div className={s.qrFrame()}>
            <iframe
              src={support.saweriaQrUrl}
              title={support.iframeTitle}
              onError={() => setQrFailed(true)}
              className="h-[300px] w-full rounded-xl border-0"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>
          <button type="button" onClick={() => setShowLiveQr(false)} className={s.hideButton()}>
            {support.qrHideLabel}
          </button>
        </div>
      ) : (
        <div className={s.fallback()}>
          <div className={cn(iconTile({ tone: "gold", size: "lg" }), "h-14 w-14")}>
            <PiQrCodeDuotone className="h-8 w-8" />
          </div>
          <div className="font-display text-base font-bold">{support.fallbackTitle}</div>
          <p className={text({ size: "sm" })}>{support.fallbackMessage}</p>
          <div className={s.actions()}>
            <a href={support.saweriaQrUrl} target="_blank" rel="noreferrer" className={s.action({ tone: "primary" })}>
              {support.fallbackButtonLabel} <PiArrowSquareOutBold className="h-3.5 w-3.5" />
            </a>
            {!qrFailed && (
              <button type="button" onClick={() => setShowLiveQr(true)} className={s.action({ tone: "outline" })}>
                <PiQrCodeDuotone className="h-3.5 w-3.5" /> {support.qrShowLabel}
              </button>
            )}
          </div>
        </div>
      )}

      <a href={support.saweriaQrUrl} target="_blank" rel="noreferrer" className={s.directLink()}>
        <PiHeartDuotone className="h-4 w-4" /> {support.directLinkLabel}
        <PiArrowSquareOutBold className="h-3.5 w-3.5" />
      </a>
    </div>
  );
}
