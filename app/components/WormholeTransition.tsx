'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* ═══════════════════════════════════════════════════════════
   WormholeTransition — A dramatic zoom-through portal effect
   between Education and Projects sections.
   
   Features:
   - Concentric rings that expand outward on scroll
   - Central vortex glow that intensifies
   - Parallax depth layers
   - Text that fades and scales
   ═══════════════════════════════════════════════════════════ */

export default function WormholeTransition() {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrapperRef.current) return;

    const ctx = gsap.context(() => {
      const rings = gsap.utils.toArray<HTMLElement>('.wh-ring');
      const particles = gsap.utils.toArray<HTMLElement>('.wh-particle');

      /* ── Rings expand + rotate on scroll ── */
      rings.forEach((ring, i) => {
        const startRotation = i * 25;
        gsap.fromTo(
          ring,
          {
            scale: 0.15 + i * 0.05,
            opacity: 0,
            rotation: startRotation,
          },
          {
            scale: 3 + i * 0.6,
            opacity: 0,
            rotation: startRotation + 180,
            ease: 'none',
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.5,
            },
          },
        );

        /* Peak opacity around center of scroll */
        gsap.fromTo(
          ring,
          { opacity: 0 },
          {
            opacity: 0.35 - i * 0.04,
            ease: 'power2.inOut',
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: 'top 75%',
              end: 'center center',
              scrub: 1.5,
            },
          },
        );
      });

      /* ── Particles fly outward ── */
      particles.forEach((p, i) => {
        const angle = (i / particles.length) * Math.PI * 2;
        const distance = 300 + Math.random() * 200;
        gsap.fromTo(
          p,
          { x: 0, y: 0, opacity: 0, scale: 0 },
          {
            x: Math.cos(angle) * distance,
            y: Math.sin(angle) * distance,
            opacity: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: 'top 60%',
              end: 'bottom 40%',
              scrub: 1.5,
            },
          },
        );
        /* Peak opacity */
        gsap.fromTo(
          p,
          { opacity: 0 },
          {
            opacity: 0.8,
            ease: 'none',
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: 'top 60%',
              end: 'center center',
              scrub: 1.5,
            },
          },
        );
      });

      /* ── Central glow intensifies then fades ── */
      gsap.fromTo(
        '.wh-core',
        { scale: 0.3, opacity: 0 },
        {
          scale: 2,
          opacity: 0.5,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: 'top 70%',
            end: 'bottom 30%',
            scrub: 1.5,
          },
        },
      );

      /* ── Label sequence ── */
      gsap.fromTo(
        '.wh-label-top',
        { opacity: 0, y: 30, filter: 'blur(6px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 1.2,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: 'top 55%',
            toggleActions: 'play none none reverse',
          },
        },
      );

      gsap.fromTo(
        '.wh-label-bottom',
        { opacity: 0, y: -20, filter: 'blur(6px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 1.2,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: 'top 45%',
            toggleActions: 'play none none reverse',
          },
        },
      );
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapperRef} className="relative h-[70vh] md:h-[80vh] flex items-center justify-center overflow-hidden">
      {/* Concentric rings — oval shaped */}
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          className="wh-ring absolute"
          style={{
            width: `${180 + i * 20}px`,
            height: `${120 + i * 14}px`,
            border: `1px solid ${
              i % 3 === 0
                ? 'var(--accent-primary)'
                : i % 3 === 1
                ? 'var(--accent-secondary)'
                : 'var(--accent-tertiary)'
            }`,
            borderRadius: '50%',
            opacity: 0,
          }}
        />
      ))}

      {/* Particles */}
      {[...Array(16)].map((_, i) => (
        <div
          key={`p-${i}`}
          className="wh-particle absolute w-1 h-1 rounded-full"
          style={{
            background: i % 2 === 0 ? 'var(--accent-primary)' : 'var(--accent-secondary)',
            boxShadow: `0 0 6px ${i % 2 === 0 ? 'var(--accent-primary)' : 'var(--accent-secondary)'}`,
            opacity: 0,
          }}
        />
      ))}

      {/* Core glow */}
      <div
        className="wh-core absolute w-40 h-40 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(124,110,240,0.4) 0%, rgba(56,189,248,0.15) 40%, transparent 70%)',
          filter: 'blur(40px)',
          opacity: 0,
        }}
      />

      {/* Labels */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 z-10 pointer-events-none">
        <span className="wh-label-top font-technical text-xs md:text-base tracking-[0.35em] uppercase"
              style={{ color: 'var(--accent-secondary)' }}>
          Loading Projects
        </span>
        <div className="w-8 h-px" style={{ background: 'var(--accent-primary)', opacity: 0.4 }} />
        <span className="wh-label-bottom font-technical text-xs md:text-base tracking-[0.3em] uppercase"
              style={{ color: 'var(--text-tertiary)' }}>
          Selected Works Ahead
        </span>
      </div>

      {/* Top/bottom fades */}
      <div className="absolute inset-x-0 top-0 h-32"
           style={{ background: 'linear-gradient(to bottom, var(--background), transparent)' }} />
      <div className="absolute inset-x-0 bottom-0 h-32"
           style={{ background: 'linear-gradient(to top, var(--background), transparent)' }} />
    </div>
  );
}
