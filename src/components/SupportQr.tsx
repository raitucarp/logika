import React from "react";
import { LAZY_LOADING, NEW_TAB_LINK } from "@/components/ui/attributes";
import navigationCopy from "@/data/copy/navigation.json";
import { supportQr as supportQrStyles } from "./SupportQr.styles";

const { supportUrl, qrImage, qrAlt } = navigationCopy.footer;
const QR_SIZE_PIXELS = 290;

interface SupportQrProps {
  readonly size?: "sm" | "lg";
}

/** The Saweria QR code as a static image, linking to the same page for those who cannot scan it. */
export function SupportQr({ size = "sm" }: SupportQrProps) {
  const frameClassName = supportQrStyles.frame({ size });
  return (
    <a href={supportUrl} {...NEW_TAB_LINK} className={frameClassName}>
      <img
        src={qrImage}
        alt={qrAlt}
        width={QR_SIZE_PIXELS}
        height={QR_SIZE_PIXELS}
        loading={LAZY_LOADING}
        className={supportQrStyles.image()}
      />
    </a>
  );
}
