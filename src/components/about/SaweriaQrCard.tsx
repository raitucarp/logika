import React from "react";
import { PiArrowSquareOutBold, PiHandHeartDuotone } from "react-icons/pi";
import { SupportQr } from "@/components/SupportQr";
import { ICON_SIZES, NEW_TAB_LINK } from "@/components/ui/attributes";
import { heading, text } from "@/components/ui/recipes";
import aboutCopy from "@/data/copy/about.json";
import navigationCopy from "@/data/copy/navigation.json";
import { saweriaQr as saweriaQrStyles } from "./SaweriaQrCard.styles";

const { badge, heading: headingText, description, directLinkLabel } = aboutCopy.support;
const { supportUrl } = navigationCopy.footer;

const CLASS_NAMES = {
  intro: "space-y-1.5",
  heading: heading({ level: "xl" }),
  description: text({ size: "sm" }),
} as const;
const QR_SIZE = "lg";

/** Why support helps, in a badge, a heading and a short line. */
const SupportIntro = () => (
  <div className={CLASS_NAMES.intro}>
    <span className={saweriaQrStyles.badge()}>
      <PiHandHeartDuotone className={ICON_SIZES.sm} /> {badge}
    </span>
    <h2 className={CLASS_NAMES.heading}>{headingText}</h2>
    <p className={CLASS_NAMES.description}>{description}</p>
  </div>
);

/** The same support page for readers who cannot scan the code. */
const DirectSupportLink = () => (
  <a href={supportUrl} {...NEW_TAB_LINK} className={saweriaQrStyles.directLink()}>
    {directLinkLabel} <PiArrowSquareOutBold className={ICON_SIZES.sm} />
  </a>
);

interface QrCardFrameProps {
  readonly children: React.ReactNode;
}

const QrCardFrame = ({ children }: QrCardFrameProps) => <div className={saweriaQrStyles.root()}>{children}</div>;

export function SaweriaQrCard() {
  return (
    <QrCardFrame>
      <SupportIntro />
      <SupportQr size={QR_SIZE} />
      <DirectSupportLink />
    </QrCardFrame>
  );
}
