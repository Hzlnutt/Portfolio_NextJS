'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

/* ═══════════════════════════════════════════════════════════
   ReadinessContext — Synchronised loading orchestrator.

   Components register themselves and signal when ready.
   The Preloader waits until all registered components
   have reported readiness before playing its exit animation.
   ═══════════════════════════════════════════════════════════ */

interface ReadinessState {
  /** Has the hero orbit initialised and icons appeared? */
  heroReady: boolean;
  /** Signal that the hero orbit is ready */
  setHeroReady: () => void;
}

const ReadinessContext = createContext<ReadinessState>({
  heroReady: false,
  setHeroReady: () => {},
});

export function ReadinessProvider({ children }: { children: ReactNode }) {
  const [heroReady, setHeroReadyState] = useState(false);

  const setHeroReady = useCallback(() => {
    setHeroReadyState(true);
  }, []);

  return (
    <ReadinessContext.Provider value={{ heroReady, setHeroReady }}>
      {children}
    </ReadinessContext.Provider>
  );
}

export function useReadiness() {
  return useContext(ReadinessContext);
}
