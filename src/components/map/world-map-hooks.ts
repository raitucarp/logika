import { useEffect, useMemo, type RefObject } from "react";
import { fromPairs, filter, map } from "lodash-es";
import { useAtomValue } from "jotai";
import { gamificationAtom } from "@/store/atoms";
import type { useMapCamera } from "./useMapCamera";
import { REALMS, realmProgress, type Realm } from "./world-data";

/** A realm card wider than this share of the map pushes the camera's aim above it. */
const WIDE_CARD_SHARE = 0.4;

type CameraApi = ReturnType<typeof useMapCamera>["api"];

const checkLive = ({ live: isLive }: Realm) => isLive;

/** Share of formats done in each open realm, recomputed when the learner finishes one. */
export function useRealmProgress() {
  const { completedKeys } = useAtomValue(gamificationAtom);
  return useMemo(() => {
    const liveRealms = filter(REALMS, checkLive);
    const createRealmProgressEntry = ({ id, part }: Realm): [string, number] => [
      id,
      realmProgress(part, completedKeys),
    ];
    return fromPairs(map(liveRealms, createRealmProgressEntry));
  }, [completedKeys]);
}

/** Where the realm card takes much of the map's width (phones, tablets), aim the camera above it. */
export function useCardInset(
  frameRef: RefObject<HTMLDivElement | null>,
  cardSlotRef: RefObject<HTMLDivElement | null>,
  api: CameraApi
) {
  const watchCardInset = () => {
    const { current: frame } = frameRef;
    const { current: cardSlot } = cardSlotRef;
    if (!frame || !cardSlot) return;
    const measure = () => {
      const frameBox = frame.getBoundingClientRect();
      const cardBox = cardSlot.getBoundingClientRect();
      const isWideCard = cardBox.width > frameBox.width * WIDE_CARD_SHARE;
      api.setInset(isWideCard ? frameBox.bottom - cardBox.top : 0);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(cardSlot);
    return () => observer.disconnect();
  };
  useEffect(watchCardInset, [frameRef, cardSlotRef, api]);
}
