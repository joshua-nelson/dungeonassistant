"use client";

import { useEffect, useState } from "react";

function getElapsedSeconds(startedAt: string) {
  return Math.max(0, Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000));
}

export function useSessionClock(startedAt: string, isActive: boolean) {
  const [elapsedSeconds, setElapsedSeconds] = useState(() => getElapsedSeconds(startedAt));

  useEffect(() => {
    setElapsedSeconds(getElapsedSeconds(startedAt));

    if (!isActive) {
      return;
    }

    const id = window.setInterval(() => {
      setElapsedSeconds(getElapsedSeconds(startedAt));
    }, 1000);

    return () => window.clearInterval(id);
  }, [startedAt, isActive]);

  return elapsedSeconds;
}
