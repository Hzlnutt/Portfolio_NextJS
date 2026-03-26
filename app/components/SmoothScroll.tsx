'use client';

import { useEffect, useRef, ReactNode, createContext, useContext, useMemo } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface LenisContextType {
  lenis: Lenis | null;
  /** Use these refs for per-frame values — reading them does NOT trigger re-renders */
  velocityRef: React.RefObject<number>;
  scrollYRef: React.RefObject<number>;
  /* Keep legacy state getters for components that already consume them */
  velocity: number;
  scrollY: number;
}

const LenisContext = createContext<LenisContextType>({
  lenis: null,
  velocityRef: { current: 0 },
  scrollYRef: { current: 0 },
  velocity: 0,
  scrollY: 0,
});

export const useLenisContext = () => useContext(LenisContext);

interface SmoothScrollProps {
  children: ReactNode;
}

export default function SmoothScroll({ children }: SmoothScrollProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const rafCallbackRef = useRef<((time: number) => void) | null>(null);
  const velocityRef = useRef(0);
  const scrollYRef = useRef(0);

  useEffect(() => {
    const lenisInstance = new Lenis({
      /* ── Darkroom-style heavy, luxurious scroll ── */
      lerp: 0.05,
      duration: 1.6,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenisInstance;

    /* Update ScrollTrigger and store values in refs (no React re-render) */
    lenisInstance.on('scroll', (e: Lenis) => {
      ScrollTrigger.update();
      velocityRef.current = e.velocity;
      scrollYRef.current = e.scroll;
    });

    rafCallbackRef.current = (time: number) => {
      lenisInstance.raf(time * 1000);
    };

    gsap.ticker.add(rafCallbackRef.current);
    gsap.ticker.lagSmoothing(0);

    return () => {
      if (rafCallbackRef.current) {
        gsap.ticker.remove(rafCallbackRef.current);
      }
      lenisInstance.destroy();
      lenisRef.current = null;
    };
  }, []);

  /* Stable context value — lenis instance, refs never change identity */
  const contextValue = useMemo(
    () => ({
      lenis: lenisRef.current,
      velocityRef,
      scrollYRef,
      get velocity() { return velocityRef.current; },
      get scrollY() { return scrollYRef.current; },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  /* Update lenis reference in context after mount */
  useEffect(() => {
    if (lenisRef.current) {
      (contextValue as { lenis: Lenis | null }).lenis = lenisRef.current;
    }
  });

  return (
    <LenisContext.Provider value={contextValue}>
      {children}
    </LenisContext.Provider>
  );
}
