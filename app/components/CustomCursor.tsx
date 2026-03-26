'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    /* Hide on touch devices */
    if (window.matchMedia('(pointer: coarse)').matches) {
      dot.style.display = 'none';
      ring.style.display = 'none';
      return;
    }

    const xDot = gsap.quickTo(dot, 'x', { duration: 0.15, ease: 'power2.out' });
    const yDot = gsap.quickTo(dot, 'y', { duration: 0.15, ease: 'power2.out' });
    const xRing = gsap.quickTo(ring, 'x', { duration: 0.55, ease: 'power4.out' });
    const yRing = gsap.quickTo(ring, 'y', { duration: 0.55, ease: 'power4.out' });

    const onMove = (e: MouseEvent) => {
      xDot(e.clientX);
      yDot(e.clientY);
      xRing(e.clientX);
      yRing(e.clientY);
    };

    const onEnterInteractive = () => {
      gsap.to(ring, { scale: 1.8, opacity: 0.5, duration: 0.4, ease: 'expo.out' });
      gsap.to(dot, { scale: 0.5, duration: 0.4, ease: 'expo.out' });
    };

    const onLeaveInteractive = () => {
      gsap.to(ring, { scale: 1, opacity: 1, duration: 0.4, ease: 'expo.out' });
      gsap.to(dot, { scale: 1, duration: 0.4, ease: 'expo.out' });
    };

    window.addEventListener('mousemove', onMove);

    const interactives = document.querySelectorAll('a, button, [role="button"], .magnetic-button');
    interactives.forEach((el) => {
      el.addEventListener('mouseenter', onEnterInteractive);
      el.addEventListener('mouseleave', onLeaveInteractive);
    });

    return () => {
      window.removeEventListener('mousemove', onMove);
      interactives.forEach((el) => {
        el.removeEventListener('mouseenter', onEnterInteractive);
        el.removeEventListener('mouseleave', onLeaveInteractive);
      });
    };
  }, []);

  return (
    <>
      {/* Inner dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 mix-blend-difference"
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          background: '#fff',
        }}
      />
      {/* Outer ring */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 pointer-events-none z-[9998] -translate-x-1/2 -translate-y-1/2"
        style={{
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          border: '1px solid rgba(124, 110, 240, 0.5)',
        }}
      />
    </>
  );
}
