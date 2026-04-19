"use client";

import { useCallback, useEffect, useRef } from "react";
import { persistEncounter } from "@/app/encounters/actions";
import { useSessionStore } from "@/store/session";
import type { EncounterData } from "@/types";

export function useQueuedEncounterPersist(encounterId: string, sessionId: string) {
  const setEncounter = useSessionStore((state) => state.setEncounter);
  const pendingRef = useRef<EncounterData | null>(null);
  const inFlightRef = useRef<Promise<void> | null>(null);

  const flush = useCallback(() => {
    if (inFlightRef.current || !pendingRef.current) {
      return;
    }

    const next = pendingRef.current;
    pendingRef.current = null;

    inFlightRef.current = persistEncounter(encounterId, sessionId, next)
      .catch((error) => {
        console.error("Failed to save encounter", error);
      })
      .finally(() => {
        inFlightRef.current = null;
        if (pendingRef.current) {
          flush();
        }
      });
  }, [encounterId, sessionId]);

  const applyOptimisticUpdate = useCallback(
    (updater: (current: EncounterData) => EncounterData | null) => {
      const current = useSessionStore.getState().encounter;
      if (!current || current.id !== encounterId) {
        return null;
      }

      const next = updater(current);
      if (!next) {
        return null;
      }

      setEncounter(next);
      pendingRef.current = next;
      flush();
      return next;
    },
    [encounterId, flush, setEncounter]
  );

  const resetQueue = useCallback(() => {
    pendingRef.current = null;
  }, []);

  useEffect(() => {
    pendingRef.current = null;
    inFlightRef.current = null;
  }, [encounterId]);

  return { applyOptimisticUpdate, resetQueue };
}
