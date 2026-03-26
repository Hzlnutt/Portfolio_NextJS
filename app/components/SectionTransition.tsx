'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* ═══════════════════════════════════════════════════════════
   SectionTransition — Smooth visual bridges between sections

   Variants:
     "lineExpand"    — Horizontal line expands with a label
     "parallaxImage" — Full-width image with parallax + overlay
     "gradientWipe"  — Gradient color sweep with text
     "zoomBlur"      — Circle zooms out with blur
   ═══════════════════════════════════════════════════════════ */

type TransitionVariant = 'lineExpand' | 'parallaxImage' | 'gradientWipe' | 'zoomBlur' | 'zoomSplit' | 'zoomSweep';

interface SectionTransitionProps {
  variant?: TransitionVariant;
  label?: string;
  imageSrc?: string;
  accentColor?: string;
}

/* ── LINE EXPAND ─────────────────────────────────────────── */
function LineExpand({ label }: { label?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      /* Center line grows */
      gsap.fromTo(
        '.le-line',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 85%',
            end: 'center center',
            scrub: 1.5,
          },
        },
      );

      /* Label fades in */
      if (label) {
        gsap.fromTo(
          '.le-label',
          { opacity: 0, y: 12, filter: 'blur(4px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 1,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: ref.current,
              start: 'top 60%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      }

      /* Side dots expand */
      gsap.fromTo(
        '.le-dot',
        { scale: 0, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          stagger: 0.1,
          ease: 'back.out(3)',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 65%',
            end: 'center center',
            scrub: 1,
          },
        },
      );
    }, ref);
    return () => ctx.revert();
  }, [label]);

  return (
    <div ref={ref} className="relative py-20 md:py-28 flex items-center justify-center overflow-hidden">
      {/* Main line */}
      <div className="le-line absolute h-px w-[80%] origin-center"
           style={{ background: 'linear-gradient(90deg, transparent, var(--accent-primary), var(--accent-secondary), transparent)' }} />

      {/* End dots */}
      <div className="le-dot absolute left-[10%] w-2 h-2 rounded-full"
           style={{ background: 'var(--accent-primary)', boxShadow: '0 0 12px var(--accent-primary)' }} />
      <div className="le-dot absolute right-[10%] w-2 h-2 rounded-full"
           style={{ background: 'var(--accent-secondary)', boxShadow: '0 0 12px var(--accent-secondary)' }} />

      {/* Center diamond */}
      <div className="le-dot relative z-10 w-3 h-3 rotate-45"
           style={{ background: 'var(--accent-primary)', boxShadow: '0 0 16px var(--accent-primary)' }} />

      {/* Label */}
      {label && (
        <span className="le-label absolute top-full mt-3 font-technical text-xs md:text-sm tracking-[0.35em] uppercase"
              style={{ color: 'var(--text-tertiary)' }}>
          {label}
        </span>
      )}
    </div>
  );
}

/* ── PARALLAX IMAGE ──────────────────────────────────────── */
function ParallaxImage({ imageSrc, label }: { imageSrc?: string; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      /* Clip-path reveal from center */
      gsap.fromTo(
        '.pi-image',
        { clipPath: 'inset(50% 20% 50% 20%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 80%',
            end: 'center center',
            scrub: 1.5,
          },
        },
      );

      /* Parallax on inner content */
      gsap.fromTo(
        '.pi-inner',
        { yPercent: -15 },
        {
          yPercent: 15,
          ease: 'none',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.5,
          },
        },
      );

      /* Overlay text */
      if (label) {
        gsap.fromTo(
          '.pi-label',
          { opacity: 0, scale: 0.9, filter: 'blur(8px)' },
          {
            opacity: 1,
            scale: 1,
            filter: 'blur(0px)',
            duration: 1.6,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: ref.current,
              start: 'top 50%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      }
    }, ref);
    return () => ctx.revert();
  }, [imageSrc, label]);

  return (
    <div ref={ref} className="relative h-[50vh] md:h-[60vh] overflow-hidden">
      {/* Image area */}
      <div className="pi-image absolute inset-0 overflow-hidden">
        <div className="pi-inner absolute inset-[-15%]"
             style={{
               background: imageSrc
                 ? `url(${imageSrc}) center/cover no-repeat`
                 : 'linear-gradient(135deg, var(--surface-1) 0%, var(--surface-2) 40%, var(--surface-1) 100%)',
             }}>
          {/* Abstract pattern when no image */}
          {!imageSrc && (
            <div className="absolute inset-0">
              {/* Grid lines */}
              <div className="absolute inset-0 opacity-[0.03]"
                   style={{
                     backgroundImage: 'linear-gradient(to right, var(--accent-primary) 1px, transparent 1px), linear-gradient(to bottom, var(--accent-primary) 1px, transparent 1px)',
                     backgroundSize: '60px 60px',
                   }} />
              {/* Floating orbs */}
              <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] rounded-full opacity-20"
                   style={{ background: 'radial-gradient(circle, var(--accent-primary), transparent 70%)', filter: 'blur(60px)' }} />
              <div className="absolute bottom-1/4 right-1/3 w-[250px] h-[250px] rounded-full opacity-15"
                   style={{ background: 'radial-gradient(circle, var(--accent-secondary), transparent 70%)', filter: 'blur(60px)' }} />
            </div>
          )}
        </div>
      </div>

      {/* Dark overlay */}
      <div className="absolute inset-0"
           style={{ background: 'rgba(8, 9, 13, 0.5)' }} />

      {/* Top + bottom fade */}
      <div className="absolute inset-x-0 top-0 h-24"
           style={{ background: 'linear-gradient(to bottom, var(--background), transparent)' }} />
      <div className="absolute inset-x-0 bottom-0 h-24"
           style={{ background: 'linear-gradient(to top, var(--background), transparent)' }} />

      {/* Center label */}
      {label && (
        <div className="pi-label absolute inset-0 flex items-center justify-center z-10">
          <span className="font-technical text-sm md:text-lg tracking-[0.35em] uppercase"
                style={{ color: 'var(--accent-secondary)' }}>
            {label}
          </span>
        </div>
      )}
    </div>
  );
}

/* ── GRADIENT WIPE ───────────────────────────────────────── */
function GradientWipe({ label, accentColor }: { label?: string; accentColor?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const color = accentColor || 'var(--accent-primary)';

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      /* Gradient sweep */
      gsap.fromTo(
        '.gw-gradient',
        { xPercent: -100, opacity: 0 },
        {
          xPercent: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 85%',
            end: 'center center',
            scrub: 1.5,
          },
        },
      );

      /* Then fade out */
      gsap.to(
        '.gw-gradient',
        {
          xPercent: 100,
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: ref.current,
            start: 'center center',
            end: 'bottom 15%',
            scrub: 1.5,
          },
        },
      );

      /* Label */
      if (label) {
        gsap.fromTo(
          '.gw-label',
          { opacity: 0, letterSpacing: '0.1em' },
          {
            opacity: 1,
            letterSpacing: '0.5em',
            ease: 'none',
            scrollTrigger: {
              trigger: ref.current,
              start: 'top 70%',
              end: 'bottom 30%',
              scrub: 1.5,
            },
          },
        );
      }
    }, ref);
    return () => ctx.revert();
  }, [label, color]);

  return (
    <div ref={ref} className="relative py-16 md:py-24 overflow-hidden">
      {/* Moving gradient */}
      <div className="gw-gradient absolute inset-0 pointer-events-none"
           style={{
             background: `linear-gradient(90deg, transparent 0%, ${color}08 20%, ${color}15 50%, ${color}08 80%, transparent 100%)`,
           }} />

      {/* Subtle top/bottom lines */}
      <div className="absolute top-0 left-[10%] right-[10%] h-px"
           style={{ background: `linear-gradient(90deg, transparent, ${color}22, transparent)` }} />
      <div className="absolute bottom-0 left-[10%] right-[10%] h-px"
           style={{ background: `linear-gradient(90deg, transparent, ${color}22, transparent)` }} />

      {/* Label */}
      {label && (
        <div className="relative flex items-center justify-center py-6">
          <span className="gw-label font-technical text-xs md:text-base tracking-[0.3em] uppercase"
                style={{ color: 'var(--text-tertiary)' }}>
            {label}
          </span>
        </div>
      )}
    </div>
  );
}

/* ── ZOOM BLUR ───────────────────────────────────────────── */
function ZoomBlur({ label }: { label?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      const rings = gsap.utils.toArray<HTMLElement>('.zb-ring');

      rings.forEach((ring, i) => {
        gsap.fromTo(
          ring,
          { scale: 0.1, opacity: 0, rotation: i * 45 },
          {
            scale: 3 + i * 0.5,
            opacity: 0,
            rotation: i * 45 + 120,
            ease: 'none',
            scrollTrigger: {
              trigger: ref.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.5,
            },
          },
        );

        /* Peak opacity at mid-scroll */
        gsap.fromTo(
          ring,
          { opacity: 0 },
          {
            opacity: 0.25,
            ease: 'none',
            scrollTrigger: {
              trigger: ref.current,
              start: 'top 80%',
              end: 'center center',
              scrub: 1.5,
            },
          },
        );
      });

      /* Central glow pulse */
      gsap.fromTo(
        '.zb-glow',
        { scale: 0.5, opacity: 0 },
        {
          scale: 1.5,
          opacity: 0.3,
          ease: 'none',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 70%',
            end: 'bottom 30%',
            scrub: 1.5,
          },
        },
      );

      /* Label */
      if (label) {
        gsap.fromTo(
          '.zb-label',
          { opacity: 0, y: 20, filter: 'blur(8px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 1.4,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: ref.current,
              start: 'top 55%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      }
    }, ref);
    return () => ctx.revert();
  }, [label]);

  return (
    <div ref={ref} className="relative h-[50vh] md:h-[60vh] flex items-center justify-center overflow-hidden">
      {/* Expanding rings */}
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className="zb-ring absolute rounded-full"
          style={{
            width: 120,
            height: 80,
            border: `1px solid ${i % 2 === 0 ? 'var(--accent-primary)' : 'var(--accent-secondary)'}`,
            borderRadius: '50%',
            opacity: 0,
          }}
        />
      ))}

      {/* Central glow */}
      <div className="zb-glow absolute w-32 h-32 rounded-full"
           style={{
             background: 'radial-gradient(circle, rgba(124,110,240,0.3) 0%, transparent 70%)',
             filter: 'blur(30px)',
           }} />

      {/* Label */}
      {label && (
        <span className="zb-label relative z-10 font-technical text-xs md:text-base tracking-[0.35em] uppercase"
              style={{ color: 'var(--text-tertiary)' }}>
          {label}
        </span>
      )}
    </div>
  );
}

/* ── ZOOM SPLIT ──────────────────────────────────────────────
   Epic horizontal curtain split reveal:
   Two halves of the screen pull apart left/right as the
   label text zooms in from scale 0.5 → 40 with rotation.
   A bright scan-line runs along the split seam.
   Uses sticky + tall wrapper for Lenis compatibility.
   ─────────────────────────────────────────────────────────── */
function ZoomSplit({ label, accentColor }: { label?: string; accentColor?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const color = accentColor || 'var(--accent-primary)';
  const id = useRef(`zs-${Math.random().toString(36).slice(2, 8)}`).current;

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ref.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.7,
        },
      });

      /* Phase 1 (0–0.40): Text zooms in from small + rotates slightly */
      tl.fromTo(
        `.${id}-text`,
        { scale: 0.6, opacity: 0, rotate: -4, filter: 'blur(6px)' },
        { scale: 1, opacity: 1, rotate: 0, filter: 'blur(0px)', ease: 'power2.out', duration: 0.25 },
        0,
      );

      /* Phase 2 (0.25–0.60): Text continues zooming in massively */
      tl.to(
        `.${id}-text`,
        { scale: 35, ease: 'power2.in', duration: 0.40 },
        0.25,
      );

      /* Phase 2b: Text fades out during big zoom */
      tl.to(
        `.${id}-text`,
        { opacity: 0, ease: 'power1.in', duration: 0.20 },
        0.45,
      );

      /* Phase 2: Scan-line brightens along the center split seam */
      tl.fromTo(
        `.${id}-seam`,
        { opacity: 0, scaleY: 0.3 },
        { opacity: 1, scaleY: 1, ease: 'power2.out', duration: 0.15 },
        0.30,
      );

      /* Phase 3 (0.50–0.85): Curtains split apart */
      tl.to(
        `.${id}-left`,
        { xPercent: -100, ease: 'expo.inOut', duration: 0.40 },
        0.50,
      );
      tl.to(
        `.${id}-right`,
        { xPercent: 100, ease: 'expo.inOut', duration: 0.40 },
        0.50,
      );

      /* Seam glow fades during split */
      tl.to(
        `.${id}-seam`,
        { opacity: 0, scaleX: 3, ease: 'power2.out', duration: 0.25 },
        0.55,
      );

      /* Subtitle fades out early */
      tl.to(
        `.${id}-sub`,
        { opacity: 0, scale: 1.5, ease: 'power1.in', duration: 0.18 },
        0.15,
      );

      /* Ambient glow pulses */
      tl.fromTo(
        `.${id}-glow`,
        { opacity: 0, scale: 0.6 },
        { opacity: 0.3, scale: 1.2, ease: 'power2.out', duration: 0.30 },
        0.05,
      );
      tl.to(
        `.${id}-glow`,
        { opacity: 0, scale: 2, ease: 'power2.in', duration: 0.30 },
        0.50,
      );
    }, ref);
    return () => ctx.revert();
  }, [color, id]);

  return (
    <div ref={ref} className="relative" style={{ height: '300vh' }}>
      <div className="sticky top-0 h-screen overflow-hidden flex items-center justify-center">

        {/* Left curtain half */}
        <div
          className={`${id}-left absolute inset-y-0 left-0 w-1/2`}
          style={{ background: 'var(--background)', zIndex: 2 }}
        />
        {/* Right curtain half */}
        <div
          className={`${id}-right absolute inset-y-0 right-0 w-1/2`}
          style={{ background: 'var(--background)', zIndex: 2 }}
        />

        {/* Center split seam — bright glowing line */}
        <div
          className={`${id}-seam absolute left-1/2 -translate-x-1/2 h-full pointer-events-none`}
          style={{
            width: '2px',
            background: `linear-gradient(180deg, transparent 5%, ${color} 30%, var(--accent-secondary) 70%, transparent 95%)`,
            boxShadow: `0 0 40px 12px ${color}40`,
            zIndex: 4,
            opacity: 0,
          }}
        />

        {/* Ambient glow */}
        <div
          className={`${id}-glow absolute inset-0 flex items-center justify-center pointer-events-none`}
          style={{ zIndex: 1, opacity: 0 }}
        >
          <div
            className="w-[600px] h-[600px] rounded-full"
            style={{
              background: `radial-gradient(circle, ${color}, transparent 65%)`,
              filter: 'blur(100px)',
            }}
          />
        </div>

        {/* Zoom text */}
        <div
          className={`${id}-text relative flex flex-col items-center justify-center`}
          style={{ zIndex: 3, willChange: 'transform', opacity: 0 }}
        >
          <h2
            className="text-[13vw] md:text-[10vw] font-bold tracking-tighter leading-none text-center select-none whitespace-nowrap"
            style={{
              background: `linear-gradient(135deg, var(--foreground) 0%, ${color} 60%, var(--accent-secondary) 100%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {label || 'NEXT'}
          </h2>
        </div>

        {/* Subtitle */}
        <div
          className={`${id}-sub absolute bottom-[20%] left-0 right-0 text-center`}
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
        <div className="absolute top-4 left-4 md:top-8 md:left-8 w-6 h-6 md:w-8 md:h-8 border-l border-t hidden sm:block" style={{ borderColor: color, opacity: 0.2, zIndex: 5 }} />
        <div className="absolute top-4 right-4 md:top-8 md:right-8 w-6 h-6 md:w-8 md:h-8 border-r border-t hidden sm:block" style={{ borderColor: color, opacity: 0.2, zIndex: 5 }} />
        <div className="absolute bottom-4 left-4 md:bottom-8 md:left-8 w-6 h-6 md:w-8 md:h-8 border-l border-b hidden sm:block" style={{ borderColor: 'var(--accent-secondary)', opacity: 0.2, zIndex: 5 }} />
        <div className="absolute bottom-4 right-4 md:bottom-8 md:right-8 w-6 h-6 md:w-8 md:h-8 border-r border-b hidden sm:block" style={{ borderColor: 'var(--accent-secondary)', opacity: 0.2, zIndex: 5 }} />
      </div>
    </div>
  );
}

/* ── ZOOM SWEEP ──────────────────────────────────────────────
   Epic diagonal sweep reveal:
   Text slides in from the left while zooming, then the
   overlay peels away diagonally (polygon clip-path wipe)
   as the text scales massively and dissolves.
   Uses sticky + tall wrapper for Lenis compatibility.
   ─────────────────────────────────────────────────────────── */
function ZoomSweep({ label, accentColor }: { label?: string; accentColor?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const color = accentColor || 'var(--accent-primary)';
  const id = useRef(`zw-${Math.random().toString(36).slice(2, 8)}`).current;

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ref.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.7,
        },
      });

      /* Phase 1 (0–0.30): Text slides in from left + fades in */
      tl.fromTo(
        `.${id}-text`,
        { x: '-30vw', opacity: 0, scale: 0.7, filter: 'blur(8px)' },
        { x: '0vw', opacity: 1, scale: 1, filter: 'blur(0px)', ease: 'power3.out', duration: 0.30 },
        0,
      );

      /* Phase 2 (0.30–0.65): Text zooms in massively */
      tl.to(
        `.${id}-text`,
        { scale: 45, ease: 'power2.in', duration: 0.35 },
        0.30,
      );

      /* Phase 2b: Text fades out */
      tl.to(
        `.${id}-text`,
        { opacity: 0, ease: 'power1.in', duration: 0.18 },
        0.48,
      );

      /* Phase 3 (0.55–0.95): Diagonal sweep wipe — overlay peels away */
      tl.to(
        `.${id}-overlay`,
        {
          clipPath: 'polygon(200% 0%, 200% 0%, 200% 100%, 200% 100%)',
          ease: 'power2.inOut',
          duration: 0.40,
        },
        0.55,
      );

      /* Diagonal sweep accent line */
      tl.fromTo(
        `.${id}-sweep`,
        { xPercent: -120, opacity: 0 },
        { xPercent: 120, opacity: 0, ease: 'none', duration: 0.45 },
        0.50,
      );
      /* Peak brightness in the middle */
      tl.fromTo(
        `.${id}-sweep`,
        { opacity: 0 },
        { opacity: 0.8, ease: 'power2.out', duration: 0.12 },
        0.52,
      );
      tl.to(
        `.${id}-sweep`,
        { opacity: 0, ease: 'power2.in', duration: 0.12 },
        0.78,
      );

      /* Subtitle fades out early */
      tl.to(
        `.${id}-sub`,
        { opacity: 0, x: 40, ease: 'power2.in', duration: 0.15 },
        0.15,
      );

      /* Ambient glow */
      tl.fromTo(
        `.${id}-glow`,
        { opacity: 0, x: -80 },
        { opacity: 0.25, x: 0, ease: 'power2.out', duration: 0.25 },
        0.05,
      );
      tl.to(
        `.${id}-glow`,
        { opacity: 0, x: 80, ease: 'power2.in', duration: 0.25 },
        0.55,
      );
    }, ref);
    return () => ctx.revert();
  }, [color, id]);

  return (
    <div ref={ref} className="relative" style={{ height: '300vh' }}>
      <div className="sticky top-0 h-screen overflow-hidden flex items-center justify-center">

        {/* Full overlay with diagonal clip-path wipe */}
        <div
          className={`${id}-overlay absolute inset-0`}
          style={{
            background: 'var(--background)',
            zIndex: 1,
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
          }}
        />

        {/* Diagonal sweep line — rotated accent bar */}
        <div
          className={`${id}-sweep absolute inset-0 pointer-events-none`}
          style={{
            zIndex: 4,
            opacity: 0,
          }}
        >
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 h-full"
            style={{
              width: '3px',
              background: `linear-gradient(180deg, transparent 5%, ${color} 25%, var(--accent-secondary) 75%, transparent 95%)`,
              boxShadow: `0 0 50px 15px ${color}30`,
              transform: 'rotate(15deg) translateX(-50%)',
              transformOrigin: 'center',
            }}
          />
        </div>

        {/* Ambient glow */}
        <div
          className={`${id}-glow absolute inset-0 flex items-center justify-center pointer-events-none`}
          style={{ zIndex: 2, opacity: 0 }}
        >
          <div
            className="w-[650px] h-[650px] rounded-full"
            style={{
              background: `radial-gradient(ellipse 70% 60% at 40% 50%, ${color}, transparent 65%)`,
              filter: 'blur(100px)',
            }}
          />
        </div>

        {/* Zoom text — enters from left */}
        <div
          className={`${id}-text relative flex flex-col items-center justify-center`}
          style={{ zIndex: 3, willChange: 'transform', opacity: 0 }}
        >
          <h2
            className="text-[13vw] md:text-[10vw] font-bold tracking-tighter leading-none text-center select-none whitespace-nowrap"
            style={{
              background: `linear-gradient(90deg, var(--foreground) 0%, ${color} 45%, var(--accent-secondary) 100%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {label || 'NEXT'}
          </h2>
        </div>

        {/* Subtitle — left-aligned for directional feel */}
        <div
          className={`${id}-sub absolute bottom-[20%] left-0 right-0 text-center`}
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
        <div className="absolute top-4 left-4 md:top-8 md:left-8 w-6 h-6 md:w-8 md:h-8 border-l border-t hidden sm:block" style={{ borderColor: color, opacity: 0.2, zIndex: 5 }} />
        <div className="absolute top-4 right-4 md:top-8 md:right-8 w-6 h-6 md:w-8 md:h-8 border-r border-t hidden sm:block" style={{ borderColor: color, opacity: 0.2, zIndex: 5 }} />
        <div className="absolute bottom-4 left-4 md:bottom-8 md:left-8 w-6 h-6 md:w-8 md:h-8 border-l border-b hidden sm:block" style={{ borderColor: 'var(--accent-secondary)', opacity: 0.2, zIndex: 5 }} />
        <div className="absolute bottom-4 right-4 md:bottom-8 md:right-8 w-6 h-6 md:w-8 md:h-8 border-r border-b hidden sm:block" style={{ borderColor: 'var(--accent-secondary)', opacity: 0.2, zIndex: 5 }} />
      </div>
    </div>
  );
}

/* ── Main export ─────────────────────────────────────────── */
export default function SectionTransition({
  variant = 'lineExpand',
  label,
  imageSrc,
  accentColor,
}: SectionTransitionProps) {
  switch (variant) {
    case 'lineExpand':
      return <LineExpand label={label} />;
    case 'parallaxImage':
      return <ParallaxImage imageSrc={imageSrc} label={label} />;
    case 'gradientWipe':
      return <GradientWipe label={label} accentColor={accentColor} />;
    case 'zoomBlur':
      return <ZoomBlur label={label} />;
    case 'zoomSplit':
      return <ZoomSplit label={label} accentColor={accentColor} />;
    case 'zoomSweep':
      return <ZoomSweep label={label} accentColor={accentColor} />;
    default:
      return <LineExpand label={label} />;
  }
}
