"use client";

import React, { useCallback, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { trackActivity } from "@/lib/analytics/activity";
import { RealmAtlas } from "./RealmAtlas";
import { RealmCodex } from "./RealmCodex";
import { WorldMap, type Flight } from "./WorldMap";
import { FIRST_REALM, REALMS, REALMS_BY_ID } from "./world-data";
import type { Realm } from "./world-data";
import { find } from "lodash-es";

const HASH_PREFIX = "#wilayah-";
const subscribeHash = (onChange: VoidFunction) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};
const readHash = () => window.location.hash;
const noHash = () => "";
/** Scrolled to, the map stops below the sticky header. */
const MAP_CLASS_NAME = "scroll-mt-16";
const SCROLL_TO_TOP = { behavior: "smooth", block: "start" } as const;

interface MapSectionProps {
  readonly mapRef: React.RefObject<HTMLElement | null>;
  readonly children: React.ReactNode;
}

const MapSection = ({ mapRef, children }: MapSectionProps) => (
  <section ref={mapRef} className={MAP_CLASS_NAME}>
    {children}
  </section>
);

/**
 * The map page: the full-width map on top, then the notes on the chosen realm and the atlas.
 * The chosen realm lives in the address (#wilayah-<slug>) so a realm can be linked to directly.
 */
export function PetaExperience() {
  const hash = useSyncExternalStore(subscribeHash, readHash, noHash);
  const isLinkedRealm = ({ part: { slug } }: Realm) => `${HASH_PREFIX}${slug}` === hash;
  const linked = find(REALMS, isLinkedRealm);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [askedFlight, setAskedFlight] = useState<Flight | null>(null);
  const mapRef = useRef<HTMLElement>(null);
  const codexRef = useRef<HTMLElement>(null);

  // A realm chosen here wins; before that, a realm named in the address; else the first one.
  const linkedFlight = useMemo(() => (linked ? { id: linked.id, nonce: 0 } : null), [linked]);
  const flight = askedFlight ?? linkedFlight;
  const selectedId = pickedId ?? linked?.id ?? FIRST_REALM.id;

  // Chosen on the map itself, which flies there on its own.
  const select = useCallback((id: string) => {
    setPickedId(id);
    const realm = REALMS_BY_ID[id];
    if (realm) trackActivity("realm_open", { realm: realm.part.realmName, part: realm.part.slug, is_open: realm.live });
    if (realm) window.history.replaceState(null, "", `${HASH_PREFIX}${realm.part.slug}`);
  }, []);

  // Chosen below the map: bring the map back into view and fly there.
  const pick = (id: string) => {
    select(id);
    setAskedFlight({ id, nonce: Date.now() });
    mapRef.current?.scrollIntoView(SCROLL_TO_TOP);
  };
  const showCodex = () => codexRef.current?.scrollIntoView(SCROLL_TO_TOP);
  const selectedRealm = REALMS_BY_ID[selectedId] ?? FIRST_REALM;

  return (
    <>
      <MapSection mapRef={mapRef}>
        <WorldMap selectedId={selectedId} flight={flight} onSelect={select} onCodex={showCodex} />
      </MapSection>
      <RealmCodex ref={codexRef} realm={selectedRealm} onPick={pick} />
      <RealmAtlas selectedId={selectedId} onPick={pick} />
    </>
  );
}
