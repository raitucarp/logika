import React from "react";
import { LAZY_LOADING, NEW_TAB_LINK } from "@/components/ui/attributes";
import navCopy from "@/data/copy/navigation.json";
import { supportQr as s } from "./SupportQr.styles";

const { supportUrl, qrImage, qrAlt } = navCopy.footer;
const QR_SIZE_PX = 290;

/** The Saweria QR code as a static image, linking to the same page for those who cannot scan it. */
export function SupportQr({ size = "sm" }: { readonly size?: "sm" | "lg" }) {
  const frameClassName = s.frame({ size });
  return (
    <a href={supportUrl} {...NEW_TAB_LINK} className={frameClassName}>
      <img src={qrImage} alt={qrAlt} width={QR_SIZE_PX} height={QR_SIZE_PX} loading={LAZY_LOADING} className={s.image()} />
    </a>
  );
}
