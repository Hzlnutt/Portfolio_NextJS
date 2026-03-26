'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* ═══════════════════════════════════════════════════════════
   AboutZoomTransition — Fullscreen "ABOUT ME" text zoom

   Single master timeline driven by one ScrollTrigger.
   Uses useRef for element targeting (no class selector conflicts).
   force3D + GPU-friendly transforms for 60fps.
   ═══════════════════════════════════════════════════════════ */

export default function AboutZoomTransition() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrapperRef.current || !textRef.current || !subRef.current || !overlayRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,            /* instant scrub — no lag, no desync */
        },
      });

      /* ── Text zoom: scale 1 → 50 over the full duration ── */
      tl.fromTo(
        textRef.current,
        { scale: 1, opacity: 1 },
        { scale: 50, opacity: 1, ease: 'power2.in', force3D: true, duration: 1 },
        0,
      );

      /* ── Text fades out in the last 30% ── */
      tl.to(
        textRef.current,
        { opacity: 0, ease: 'none', duration: 0.30 },
        0.70,
      );

      /* ── Subtitle fades out early (first 30%) ── */
      tl.to(
        subRef.current,
        { opacity: 0, scale: 2, ease: 'none', force3D: true, duration: 0.30 },
        0,
      );

      /* ── Background overlay fades out (60% → 100%) ── */
      tl.to(
        overlayRef.current,
        { opacity: 0, ease: 'none', duration: 0.40 },
        0.60,
      );
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="relative"
      style={{ height: '300vh' }}
    >
      {/* Sticky viewport */}
      <div className="sticky top-0 h-screen overflow-hidden flex items-center justify-center">
        {/* Background overlay */}
        <div
          ref={overlayRef}
          className="absolute inset-0"
          style={{ background: 'var(--background)', zIndex: 1 }}
        />

        {/* Subtle radial glow behind text */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ zIndex: 2 }}
        >
          <div
            className="w-[600px] h-[600px] rounded-full opacity-20"
            style={{
              background: 'radial-gradient(circle, var(--accent-primary), transparent 70%)',
              filter: 'blur(100px)',
            }}
          />
        </div>

        {/* Main zoom text */}
        <div
          ref={textRef}
          className="relative flex flex-col items-center justify-center"
          style={{ zIndex: 3, backfaceVisibility: 'hidden', transform: 'translateZ(0)' }}
        >
          <h2
            className="text-[12vw] md:text-[10vw] font-bold tracking-tighter leading-none text-center select-none"
            style={{
              background: 'linear-gradient(135deg, var(--foreground) 0%, var(--accent-primary) 50%, var(--accent-secondary) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            ABOUT ME
          </h2>
        </div>

        {/* Subtitle — fades out first */}
        <div
          ref={subRef}
          className="absolute bottom-[20%] left-0 right-0 text-center"
          style={{ zIndex: 3 }}
        >
          <span
            className="font-technical text-xs md:text-sm tracking-[0.3em] uppercase"
            style={{ color: 'var(--text-tertiary)' }}
          >
            Scroll to discover
          </span>
        </div>

        {/* Corner accents */}
        <div className="absolute top-4 left-4 md:top-8 md:left-8 w-6 h-6 md:w-8 md:h-8 border-l border-t hidden sm:block" style={{ borderColor: 'var(--accent-primary)', opacity: 0.2, zIndex: 3 }} />
        <div className="absolute top-4 right-4 md:top-8 md:right-8 w-6 h-6 md:w-8 md:h-8 border-r border-t hidden sm:block" style={{ borderColor: 'var(--accent-primary)', opacity: 0.2, zIndex: 3 }} />
        <div className="absolute bottom-4 left-4 md:bottom-8 md:left-8 w-6 h-6 md:w-8 md:h-8 border-l border-b hidden sm:block" style={{ borderColor: 'var(--accent-secondary)', opacity: 0.2, zIndex: 3 }} />
        <div className="absolute bottom-4 right-4 md:bottom-8 md:right-8 w-6 h-6 md:w-8 md:h-8 border-r border-b hidden sm:block" style={{ borderColor: 'var(--accent-secondary)', opacity: 0.2, zIndex: 3 }} />
      </div>
    </div>
  );
}
