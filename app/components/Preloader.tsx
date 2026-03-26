'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useReadiness } from './ReadinessContext';

/**
 * Preloader — Cinematic title reveal sequence.
 * Two curtain halves split apart while masked text is revealed
 * with staggered letter animation, then the whole thing dissolves.
 *
 * Now waits for heroReady signal before playing exit animation.
 */
export default function Preloader() {
  const [isVisible, setIsVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const exitTlRef = useRef<gsap.core.Timeline | null>(null);
  const introCompleteRef = useRef(false);
  const { heroReady } = useReadiness();

  /* Intro animation — always plays immediately */
  useEffect(() => {
    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      const introTl = gsap.timeline({
        onComplete: () => {
          introCompleteRef.current = true;
        },
      });

      /* 1. Stagger letters in */
      introTl.fromTo(
        '.preloader-letter',
        { y: 60, opacity: 0, rotateX: -90 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 0.8,
          stagger: 0.04,
          ease: 'expo.out',
        },
        0.3,
      );

      /* 2. Subtitle fades in */
      introTl.fromTo(
        '.preloader-subtitle',
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' },
        0.8,
      );

      /* 3. Hold briefly */
      introTl.to({}, { duration: 0.6 });

      /* Build exit timeline (paused) — will play when heroReady fires */
      const exitTl = gsap.timeline({
        paused: true,
        onComplete: () => setIsVisible(false),
      });

      /* 4. Letters scatter out */
      exitTl.to('.preloader-letter', {
        y: -40,
        opacity: 0,
        rotateX: 45,
        stagger: 0.02,
        duration: 0.5,
        ease: 'power2.in',
      });

      exitTl.to(
        '.preloader-subtitle',
        { opacity: 0, y: -10, duration: 0.3, ease: 'power2.in' },
        '<',
      );

      /* 5. Curtains split apart */
      exitTl.to('.preloader-curtain-top', {
        yPercent: -100,
        duration: 1,
        ease: 'expo.inOut',
      });

      exitTl.to(
        '.preloader-curtain-bottom',
        {
          yPercent: 100,
          duration: 1,
          ease: 'expo.inOut',
        },
        '<',
      );

      /* 6. Accent line shrinks */
      exitTl.to(
        '.preloader-line',
        { scaleX: 0, duration: 0.6, ease: 'expo.in' },
        '<0.1',
      );

      exitTlRef.current = exitTl;
    }, containerRef);

    return () => ctx.revert();
  }, []);

  /* Play exit animation when heroReady signals AND intro is done */
  useEffect(() => {
    if (!heroReady || !exitTlRef.current) return;

    const tryPlay = () => {
      if (introCompleteRef.current) {
        exitTlRef.current?.play();
      } else {
        /* Intro still running — poll briefly */
        requestAnimationFrame(tryPlay);
      }
    };
    tryPlay();
  }, [heroReady]);

  if (!isVisible) return null;

  const name = 'TIMOTHY';

  return (
    <div ref={containerRef} className="fixed inset-0 z-[9999] pointer-events-none">
      {/* Top curtain */}
      <div
        className="preloader-curtain-top absolute inset-x-0 top-0 h-1/2"
        style={{ background: 'var(--background, #08090d)' }}
      />
      {/* Bottom curtain */}
      <div
        className="preloader-curtain-bottom absolute inset-x-0 bottom-0 h-1/2"
        style={{ background: 'var(--background, #08090d)' }}
      />

      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
        {/* Name letters */}
        <div className="flex overflow-hidden" style={{ perspective: '600px' }}>
          {name.split('').map((char, i) => (
            <span
              key={i}
              className="preloader-letter inline-block text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight"
              style={{
                color: 'var(--foreground, #e8e6e3)',
                transformStyle: 'preserve-3d',
              }}
            >
              {char}
            </span>
          ))}
        </div>

        {/* Accent line */}
        <div
          className="preloader-line mt-4 mb-3 origin-center"
          style={{
            width: '60px',
            height: '1px',
            background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
          }}
        />

        {/* Subtitle */}
        <span
          className="preloader-subtitle font-technical text-[10px] tracking-[0.4em] uppercase"
          style={{ color: 'var(--text-tertiary, #5a5c6e)' }}
        >
          PORTFOLIO 2025
        </span>
      </div>
    </div>
  );
}
