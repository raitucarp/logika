"use client";

import React, { createContext, useContext } from "react";
import { lookUpImageAlt, type ImageAlts } from "@/lib/image-alts/image-alt-key";

const NO_ALTS: ImageAlts = {};

const ImageAltsContext = createContext<ImageAlts>(NO_ALTS);

interface ImageAltsProviderProps {
  readonly alts: ImageAlts;
  readonly children: React.ReactNode;
}

/** Hands a page's written text alternatives to the client pictures inside it. */
export function ImageAltsProvider({ alts, children }: ImageAltsProviderProps) {
  return <ImageAltsContext.Provider value={alts}>{children}</ImageAltsContext.Provider>;
}

/** The written text alternative of a picture inside an `ImageAltsProvider`, or the fallback. */
export function useImageAlt(source: string, fallback: string): string {
  const alts = useContext(ImageAltsContext);
  return lookUpImageAlt(alts, source, fallback);
}
