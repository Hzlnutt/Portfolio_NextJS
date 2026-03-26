'use client';

import { useEffect, useRef, useCallback } from 'react';

export default function GlobalDistortion() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const rafRef = useRef<number>(0);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const m = mouseRef.current;
    m.x += (m.targetX - m.x) * 0.06;
    m.y += (m.targetY - m.y) * 0.06;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    /* Subtle radial glow that follows cursor */
    const gradient = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 350);
    gradient.addColorStop(0, 'rgba(124, 110, 240, 0.03)');
    gradient.addColorStop(0.5, 'rgba(56, 189, 248, 0.015)');
    gradient.addColorStop(1, 'transparent');

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    rafRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseRef.current.targetX = e.clientX;
      mouseRef.current.targetY = e.clientY;
    };

    window.addEventListener('mousemove', onMove);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, [animate]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[2]"
      aria-hidden="true"
    />
  );
}
