"use client";

import dynamic from "next/dynamic";
import type * as InteractiveLabModule from "./InteractiveLabFormat";
import type * as RemotionMathModule from "./RemotionMathFormat";
import type * as AssemblyModule from "./interactive/AssemblyFormat";
import type * as GameShellModule from "@/components/games/IsometricGameShell";

/*
 * Formats built on three.js or Remotion. Every format of a topic is one route, and a route downloads the code of
 * every Client Component it imports, so a poem page used to download the 3D labs, the dioramas, the games and the
 * animations as well. Loaded through `dynamic()`, each is still rendered into the page when it is built, but its
 * code is downloaded only by the pages that show it.
 */

const pickInteractiveLabFormat = ({ InteractiveLabFormat }: typeof InteractiveLabModule) => InteractiveLabFormat;
const pickRemotionMathFormat = ({ RemotionMathFormat }: typeof RemotionMathModule) => RemotionMathFormat;
const pickAssemblyFormat = ({ AssemblyFormat }: typeof AssemblyModule) => AssemblyFormat;
const pickIsometricGameShell = ({ IsometricGameShell }: typeof GameShellModule) => IsometricGameShell;

export const LazyInteractiveLabFormat = dynamic(() => import("./InteractiveLabFormat").then(pickInteractiveLabFormat));
export const LazyRemotionMathFormat = dynamic(() => import("./RemotionMathFormat").then(pickRemotionMathFormat));
export const LazyAssemblyFormat = dynamic(() => import("./interactive/AssemblyFormat").then(pickAssemblyFormat));
export const LazyIsometricGameShell = dynamic(() =>
  import("@/components/games/IsometricGameShell").then(pickIsometricGameShell)
);
