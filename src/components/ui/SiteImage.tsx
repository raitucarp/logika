"use client";

import React from "react";
import { useImageAlt } from "@/components/ImageAlts";

type SiteImageProps = Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "alt"> & {
  readonly source?: string;
  /** Said when no description is written for this image yet, usually its title. */
  readonly fallbackAlt: string;
};

/** A site illustration whose text alternative is the written description from `src/data/image-alts/`. */
export function SiteImage({ source, fallbackAlt, ...imageProps }: SiteImageProps) {
  const alt = useImageAlt(source ?? "", fallbackAlt);
  return <img src={source} alt={alt} title={alt} {...imageProps} />;
}
