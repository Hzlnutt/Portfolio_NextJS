'use client';

import { useEffect, useRef } from 'react';
import { useLenisContext } from './SmoothScroll';

/* ═══════════════════════════════════════════════════════════
   SpaceshipTraveler — "The Traveler" Global Scroll Ship

   A persistent spaceship element (position: fixed) that
   rotates based on scroll direction:
     • Scrolling DOWN → nose points down
     • Scrolling UP   → nose points up
     • Idle           → settles to neutral (slight tilt)

   Uses RAF lerp for smooth, damped rotation. 
   Positioned along right edge, moves vertically based on 
   scroll progress. Hardware-accelerated with will-change.
   ═══════════════════════════════════════════════════════════ */

export default function SpaceshipTraveler() {
  const shipRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({
    currentRotation: 0,
    targetRotation: 0,
    currentY: 50,      /* viewport % */
    targetY: 50,
    lastVelocity: 0,
    glowIntensity: 0,
  });
  const rafRef = useRef(0);

  const { velocity, scrollY } = useLenisContext();

  /* Update targets based on scroll data */
  useEffect(() => {
    const s = stateRef.current;

    /* Rotation based on velocity direction */
    const clampedVelocity = Math.max(-8, Math.min(8, velocity));
    s.targetRotation = clampedVelocity * 18; /* ±144° max */
    s.lastVelocity = velocity;

    /* Y position based on scroll progress (20% → 80% viewport) */
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? scrollY / docHeight : 0;
    s.targetY = 15 + progress * 70; /* 15% to 85% */

    /* Glow intensity based on speed */
    s.glowIntensity = Math.min(1, Math.abs(velocity) / 4);
  }, [velocity, scrollY]);

  /* RAF loop for damped interpolation */
  useEffect(() => {
    const ROTATION_LERP = 0.04;  /* high damping */
    const Y_LERP = 0.03;

    const animate = () => {
      const ship = shipRef.current;
      if (!ship) return;
      const s = stateRef.current;

      /* Lerp rotation */
      s.currentRotation += (s.targetRotation - s.currentRotation) * ROTATION_LERP;

      /* Lerp Y position */
      s.currentY += (s.targetY - s.currentY) * Y_LERP;

      /* Glow lerp */
      const currentGlow = parseFloat(ship.style.getPropertyValue('--glow') || '0');
      const newGlow = currentGlow + (s.glowIntensity - currentGlow) * 0.08;

      /* Apply transforms */
      ship.style.transform = `translateY(-50%) rotate(${s.currentRotation}deg)`;
      ship.style.top = `${s.currentY}%`;
      ship.style.setProperty('--glow', String(newGlow));

      /* Engine trail opacity */
      const trail = ship.querySelector('.engine-trail') as HTMLElement;
      if (trail) {
        trail.style.opacity = String(0.3 + newGlow * 0.7);
        trail.style.height = `${20 + newGlow * 30}px`;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div
      ref={shipRef}
      className="fixed right-8 z-[50] pointer-events-none hidden lg:block"
      style={{
        top: '50%',
        transform: 'translateY(-50%) rotate(0deg)',
        willChange: 'transform, top',
        transition: 'none',
      }}
    >
      {/* Ship body — SVG rocket */}
      <div className="relative" style={{ width: 28, height: 56 }}>
        <svg
          viewBox="0 0 28 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          style={{
            filter: 'drop-shadow(0 0 8px rgba(124, 110, 240, 0.4))',
          }}
        >
          {/* Main hull */}
          <path
            d="M14 2 C14 2 6 16 6 30 C6 40 8 48 14 52 C20 48 22 40 22 30 C22 16 14 2 14 2Z"
            fill="url(#hull-gradient)"
            stroke="rgba(124, 110, 240, 0.6)"
            strokeWidth="0.8"
          />

          {/* Left fin */}
          <path
            d="M6 36 L1 46 L6 44 Z"
            fill="rgba(124, 110, 240, 0.5)"
            stroke="rgba(124, 110, 240, 0.4)"
            strokeWidth="0.5"
          />

          {/* Right fin */}
          <path
            d="M22 36 L27 46 L22 44 Z"
            fill="rgba(56, 189, 248, 0.5)"
            stroke="rgba(56, 189, 248, 0.4)"
            strokeWidth="0.5"
          />

          {/* Viewport window */}
          <ellipse
            cx="14"
            cy="20"
            rx="3.5"
            ry="4"
            fill="rgba(56, 189, 248, 0.15)"
            stroke="rgba(56, 189, 248, 0.6)"
            strokeWidth="0.8"
          />

          {/* Inner viewport glow */}
          <ellipse
            cx="14"
            cy="19.5"
            rx="2"
            ry="2.5"
            fill="rgba(56, 189, 248, 0.3)"
          />

          {/* Hull detail lines */}
          <line x1="8" y1="30" x2="20" y2="30" stroke="rgba(124, 110, 240, 0.2)" strokeWidth="0.5" />
          <line x1="9" y1="36" x2="19" y2="36" stroke="rgba(124, 110, 240, 0.15)" strokeWidth="0.5" />

          {/* Gradients */}
          <defs>
            <linearGradient id="hull-gradient" x1="14" y1="2" x2="14" y2="52">
              <stop offset="0%" stopColor="rgba(124, 110, 240, 0.3)" />
              <stop offset="40%" stopColor="rgba(20, 22, 34, 0.9)" />
              <stop offset="100%" stopColor="rgba(14, 16, 24, 0.95)" />
            </linearGradient>
          </defs>
        </svg>

        {/* Engine trail — animated glow below ship */}
        <div
          className="engine-trail absolute left-1/2 -translate-x-1/2"
          style={{
            bottom: -20,
            width: 8,
            height: 20,
            background: 'linear-gradient(to bottom, rgba(124, 110, 240, 0.8), rgba(56, 189, 248, 0.4), transparent)',
            borderRadius: '0 0 50% 50%',
            filter: 'blur(3px)',
            opacity: 0.3,
            willChange: 'opacity, height',
          }}
        />

        {/* Side exhaust particles */}
        <div
          className="absolute left-0 -translate-x-1"
          style={{
            bottom: -8,
            width: 3,
            height: 10,
            background: 'linear-gradient(to bottom, rgba(167, 139, 250, 0.4), transparent)',
            borderRadius: '50%',
            filter: 'blur(2px)',
            opacity: 0.2,
          }}
        />
        <div
          className="absolute right-0 translate-x-1"
          style={{
            bottom: -8,
            width: 3,
            height: 10,
            background: 'linear-gradient(to bottom, rgba(56, 189, 248, 0.4), transparent)',
            borderRadius: '50%',
            filter: 'blur(2px)',
            opacity: 0.2,
          }}
        />
      </div>
    </div>
  );
}
