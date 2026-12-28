import React from "react";
import { get } from "lodash-es";
import { LAZY_LOADING, NEW_TAB_LINK } from "@/components/ui/attributes";
import navigationCopy from "@/data/copy/navigation.json";
import siteAlts from "@/data/image-alts/site.json";
import { imageAltKeyOf } from "@/lib/image-alts/image-alt-key";
import { supportQr as supportQrStyles } from "./SupportQr.styles";

const { supportUrl, qrImage } = navigationCopy.footer;
/** Described in the same place as every other site picture, so it reads the same in the footer and on Tentang. */
const qrAlt: string = get(siteAlts, [imageAltKeyOf(qrImage)?.name ?? qrImage], "");
const QR_SIZE_PIXELS = 370;

interface SupportQrProps {
  readonly size?: "sm" | "lg";
}

const QrImage = () => (
  <img
    src={qrImage}
    alt={qrAlt}
    title={qrAlt}
    width={QR_SIZE_PIXELS}
    height={QR_SIZE_PIXELS}
    loading={LAZY_LOADING}
    className={supportQrStyles.image()}
  />
);

type QrLinkProps = React.PropsWithChildren<{ readonly className: string }>;

const QrLink = ({ className, children }: QrLinkProps) => (
  <a href={supportUrl} {...NEW_TAB_LINK} className={className}>
    {children}
  </a>
);

/** The Saweria QR code as a static image, linking to the same page for those who cannot scan it. */
export function SupportQr({ size = "sm" }: SupportQrProps) {
  const frameClassName = supportQrStyles.frame({ size });
  return (
    <QrLink className={frameClassName}>
      <QrImage />
    </QrLink>
  );
}
