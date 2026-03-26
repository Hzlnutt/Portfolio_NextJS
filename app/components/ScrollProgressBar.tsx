'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* ═══════════════════════════════════════════════════════════
   ScrollProgressBar — Thin horizontal progress indicator
   
   Fixed at the very top of the viewport (z-9999).
   Fills left-to-right based on total page scroll progress.
   Gradient from accent-primary → accent-secondary.
   ═══════════════════════════════════════════════════════════ */

export default function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!barRef.current || !glowRef.current) return;

    const ctx = gsap.context(() => {
      /* Both bar and glow track the same scaleX */
      const targets = [barRef.current, glowRef.current];
      targets.forEach((el) => {
        if (!el) return;
        gsap.to(el, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.3,
          },
        });
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[9999] pointer-events-none"
      style={{ height: '3px' }}
    >
      {/* Main progress line */}
      <div
        ref={barRef}
        className="h-full w-full origin-left"
        style={{
          transform: 'scaleX(0)',
          background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary), var(--accent-tertiary))',
          willChange: 'transform',
        }}
      />
      {/* Neon glow effect — tracks the same scaleX */}
      <div
        ref={glowRef}
        className="absolute top-0 left-0 right-0 origin-left"
        style={{
          height: '8px',
          transform: 'scaleX(0)',
          background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary), var(--accent-tertiary))',
          boxShadow: '0 0 8px rgba(56, 189, 248, 0.6), 0 0 16px rgba(56, 189, 248, 0.3), 0 0 32px rgba(124, 110, 240, 0.2)',
          filter: 'blur(4px)',
          opacity: 0.7,
          willChange: 'transform',
        }}
      />
    </div>
  );
}
