"use client";

import React, { useCallback, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { RealmAtlas } from "./RealmAtlas";
import { RealmCodex } from "./RealmCodex";
import { WorldMap, type Flight } from "./WorldMap";
import { FIRST_REALM, REALMS, REALMS_BY_ID } from "./world-data";

const HASH_PREFIX = "#wilayah-";
const subscribeHash = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};
const readHash = () => window.location.hash;
const noHash = () => "";

/**
 * The map page: the full-width map on top, then the notes on the chosen realm and the atlas.
 * The chosen realm lives in the address (#wilayah-<slug>) so a realm can be linked to directly.
 */
export function PetaExperience() {
  const hash = useSyncExternalStore(subscribeHash, readHash, noHash);
  const linked = REALMS.find((r) => `${HASH_PREFIX}${r.part.slug}` === hash);
  const [picked, setPicked] = useState<string | null>(null);
  const [asked, setAsked] = useState<Flight | null>(null);
  const mapRef = useRef<HTMLElement>(null);
  const codexRef = useRef<HTMLElement>(null);

  // A realm chosen here wins; before that, a realm named in the address; else the first one.
  const linkedFlight = useMemo(() => (linked ? { id: linked.id, nonce: 0 } : null), [linked]);
  const flight = asked ?? linkedFlight;
  const selectedId = picked ?? linked?.id ?? FIRST_REALM.id;

  // Chosen on the map itself, which flies there on its own.
  const select = useCallback((id: string) => {
    setPicked(id);
    const realm = REALMS_BY_ID[id];
    if (realm) window.history.replaceState(null, "", `${HASH_PREFIX}${realm.part.slug}`);
  }, []);

  // Chosen below the map: bring the map back into view and fly there.
  const pick = (id: string) => {
    select(id);
    setAsked({ id, nonce: Date.now() });
    mapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <section ref={mapRef} className="scroll-mt-16">
        <WorldMap
          selectedId={selectedId}
          flight={flight}
          onSelect={select}
          onCodex={() => codexRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
        />
      </section>
      <RealmCodex ref={codexRef} realm={REALMS_BY_ID[selectedId] ?? FIRST_REALM} onPick={pick} />
      <RealmAtlas selectedId={selectedId} onPick={pick} />
    </>
  );
}
