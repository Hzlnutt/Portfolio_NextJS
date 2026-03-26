'use client';

import { useEffect, useRef, useCallback, useState } from 'react';

/* ═══════════════════════════════════════════════════════════════
   LANYARD BADGE — Realistic 2D Canvas Lanyard

   Features:
   • Flat woven strap (16px wide, NOT a single thread)
   • Woven fabric texture with diagonal pattern
   • Metal clip connector between strap and card
   • ID badge card with photo placeholder
   • Verlet physics for natural rope swing
   • Drag-to-fling interaction
   • Drop entrance animation on viewport enter
   • Responsive: fits container properly
   ═══════════════════════════════════════════════════════════════ */

interface Point {
  x: number;
  y: number;
  ox: number;
  oy: number;
  pinned: boolean;
}

/* ── Dimensions ── */
const CANVAS_W = 320;
const CANVAS_H = 450;          /* taller canvas to avoid bottom clipping */

/* Rope config — shorter for fitting in viewport */
const SEGMENTS    = 20;
const SEG_LENGTH  = 10;
const STRAP_WIDTH = 16;        /* wide flat strap */
const ITERATIONS  = 14;        /* more constraint iterations = stiffer & smoother */
const GRAVITY     = 0.35;
const DAMPING     = 0.993;     /* higher = less energy loss = smoother drift */
const FRICTION    = 0.998;     /* higher = less air drag */
const DRAG_DAMPING = 0.82;    /* lerp factor for dragged point toward mouse */
const NEIGHBOR_SPREAD = 0.15; /* how much neighbors follow the dragged point */

/* Badge card dimensions */
const BADGE_W     = 180;
const BADGE_H     = 230;
const BADGE_R     = 12;
const PHOTO_SIZE  = 72;

/* Anchor */
const ANCHOR_X = CANVAS_W / 2;
const ANCHOR_Y = 12;

export default function LanyardBadge() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointsRef = useRef<Point[]>([]);
  const rafRef = useRef(0);
  const hasDroppedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragging = useRef<{ active: boolean; pointIdx: number; offX: number; offY: number; targetX: number; targetY: number }>({
    active: false, pointIdx: -1, offX: 0, offY: 0, targetX: 0, targetY: 0,
  });

  /* ── Load profile image ── */
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = '/profile.jpeg';
    img.onload = () => { imgRef.current = img; setImgLoaded(true); };
    img.onerror = () => { imgRef.current = null; setImgLoaded(true); };
  }, []);

  /* ── Initialise rope — compressed at anchor ── */
  const initRope = useCallback(() => {
    const pts: Point[] = [];
    for (let i = 0; i <= SEGMENTS; i++) {
      const y = ANCHOR_Y + i * 1.2;
      pts.push({ x: ANCHOR_X, y, ox: ANCHOR_X, oy: y, pinned: i === 0 });
    }
    pointsRef.current = pts;
  }, []);

  /* ── Drop entrance ── */
  const triggerDrop = useCallback(() => {
    if (hasDroppedRef.current) return;
    hasDroppedRef.current = true;
    const pts = pointsRef.current;
    for (let i = 1; i <= SEGMENTS; i++) {
      const t = i / SEGMENTS;
      const delay = i * 20;
      setTimeout(() => {
        if (!pts[i]) return;
        pts[i].oy = pts[i].y - (2.5 + t * 3.5);
        pts[i].x += (Math.random() - 0.5) * 2 * t;
      }, delay);
    }
  }, []);

  /* ── Physics ── */
  const simulate = useCallback(() => {
    const pts = pointsRef.current;
    const drag = dragging.current;

    /* Smooth drag interpolation — lerp dragged point toward cursor */
    if (drag.active && drag.pointIdx > 0 && drag.pointIdx < pts.length) {
      const dp = pts[drag.pointIdx];
      dp.x += (drag.targetX - dp.x) * DRAG_DAMPING;
      dp.y += (drag.targetY - dp.y) * DRAG_DAMPING;
      dp.ox = dp.x;
      dp.oy = dp.y;

      /* Spread influence to neighbors smoothly */
      for (let d = 1; d <= 3; d++) {
        const f = NEIGHBOR_SPREAD * (1 - d / 4);
        if (drag.pointIdx - d > 0) {
          const n = pts[drag.pointIdx - d];
          n.x += (dp.x - n.x) * f;
          n.y += (dp.y - n.y) * f;
        }
        if (drag.pointIdx + d < pts.length) {
          const n = pts[drag.pointIdx + d];
          n.x += (dp.x - n.x) * f;
          n.y += (dp.y - n.y) * f;
        }
      }
    }

    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p.pinned) continue;
      /* Skip velocity update for actively dragged point */
      if (drag.active && i === drag.pointIdx) continue;
      const vx = (p.x - p.ox) * DAMPING;
      const vy = (p.y - p.oy) * DAMPING;
      p.ox = p.x;
      p.oy = p.y;
      p.x += vx * FRICTION;
      p.y += vy * FRICTION + GRAVITY;
    }
    for (let iter = 0; iter < ITERATIONS; iter++) {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist === 0) continue;
        const diff = (SEG_LENGTH - dist) / dist / 2;
        const ox = dx * diff, oy = dy * diff;
        if (!a.pinned) { a.x -= ox; a.y -= oy; }
        if (!b.pinned) { b.x += ox; b.y += oy; }
      }
      pts[0].x = ANCHOR_X;
      pts[0].y = ANCHOR_Y;
    }
    for (const p of pts) {
      if (p.pinned) continue;
      p.x = Math.max(10, Math.min(CANVAS_W - 10, p.x));
      p.y = Math.max(10, Math.min(CANVAS_H - 10, p.y));
    }
  }, []);

  /* ── Render ── */
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pts = pointsRef.current;
    if (pts.length < 2) return;

    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== CANVAS_W * dpr || canvas.height !== CANVAS_H * dpr) {
      canvas.width = CANVAS_W * dpr;
      canvas.height = CANVAS_H * dpr;
      ctx.scale(dpr, dpr);
    }
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    /* ── Anchor clip (metal ring) ── */
    ctx.save();
    ctx.beginPath();
    ctx.arc(ANCHOR_X, ANCHOR_Y, 10, 0, Math.PI * 2);
    const ringGrad = ctx.createRadialGradient(ANCHOR_X - 2, ANCHOR_Y - 2, 1, ANCHOR_X, ANCHOR_Y, 10);
    ringGrad.addColorStop(0, '#a0a0a8');
    ringGrad.addColorStop(0.5, '#6b6b78');
    ringGrad.addColorStop(1, '#3a3a44');
    ctx.fillStyle = ringGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,200,210,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    /* Inner hole */
    ctx.beginPath();
    ctx.arc(ANCHOR_X, ANCHOR_Y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#08090d';
    ctx.fill();

    /* ── Flat woven strap ──
       Draw as a filled polygon along the rope path with STRAP_WIDTH */
    const leftEdge: { x: number; y: number }[] = [];
    const rightEdge: { x: number; y: number }[] = [];

    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      let nx: number, ny: number;

      if (i === 0) {
        nx = pts[1].x - p.x;
        ny = pts[1].y - p.y;
      } else if (i === pts.length - 1) {
        nx = p.x - pts[i - 1].x;
        ny = p.y - pts[i - 1].y;
      } else {
        nx = pts[i + 1].x - pts[i - 1].x;
        ny = pts[i + 1].y - pts[i - 1].y;
      }

      const len = Math.sqrt(nx * nx + ny * ny) || 1;
      const perpX = -ny / len;
      const perpY = nx / len;
      const hw = STRAP_WIDTH / 2;

      leftEdge.push({ x: p.x + perpX * hw, y: p.y + perpY * hw });
      rightEdge.push({ x: p.x - perpX * hw, y: p.y - perpY * hw });
    }

    /* Draw strap body */
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(leftEdge[0].x, leftEdge[0].y);
    for (let i = 1; i < leftEdge.length; i++) {
      const prev = leftEdge[i - 1];
      const curr = leftEdge[i];
      const mx = (prev.x + curr.x) / 2;
      const my = (prev.y + curr.y) / 2;
      ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
    }
    ctx.lineTo(leftEdge[leftEdge.length - 1].x, leftEdge[leftEdge.length - 1].y);

    /* Connect to right edge (reverse) */
    ctx.lineTo(rightEdge[rightEdge.length - 1].x, rightEdge[rightEdge.length - 1].y);
    for (let i = rightEdge.length - 2; i >= 0; i--) {
      const next = rightEdge[i + 1];
      const curr = rightEdge[i];
      const mx = (next.x + curr.x) / 2;
      const my = (next.y + curr.y) / 2;
      ctx.quadraticCurveTo(next.x, next.y, mx, my);
    }
    ctx.lineTo(rightEdge[0].x, rightEdge[0].y);
    ctx.closePath();

    /* Strap gradient */
    const last = pts[pts.length - 1];
    const strapGrad = ctx.createLinearGradient(ANCHOR_X, ANCHOR_Y, last.x, last.y);
    strapGrad.addColorStop(0, '#5b4fc7');
    strapGrad.addColorStop(0.3, '#6c5ce7');
    strapGrad.addColorStop(0.7, '#7c6ef0');
    strapGrad.addColorStop(1, '#8b7ff5');
    ctx.fillStyle = strapGrad;
    ctx.fill();

    /* Strap edge shadow (left) */
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();

    /* ── Woven texture — diagonal lines across the strap ── */
    ctx.save();
    ctx.globalAlpha = 0.12;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i], p1 = pts[i + 1];
      const dx = p1.x - p0.x, dy = p1.y - p0.y;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const perpX = -dy / len, perpY = dx / len;
      const hw = STRAP_WIDTH / 2;

      /* Draw 2-3 diagonal lines per segment */
      for (let j = 0; j < 3; j++) {
        const t = j / 3;
        const sx = p0.x + dx * t;
        const sy = p0.y + dy * t;
        ctx.beginPath();
        ctx.moveTo(sx + perpX * hw * 0.8, sy + perpY * hw * 0.8);
        ctx.lineTo(
          sx - perpX * hw * 0.8 + dx * 0.15,
          sy - perpY * hw * 0.8 + dy * 0.15,
        );
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    /* ── Strap highlight (center shine) ── */
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
      else {
        const prev = pts[i - 1];
        const mx = (prev.x + pts[i].x) / 2;
        const my = (prev.y + pts[i].y) / 2;
        ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
      }
    }
    ctx.lineTo(last.x, last.y);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    /* ── Metal clip (between strap end and badge card) ── */
    const tail = pts[pts.length - 1];
    const prev2 = pts[pts.length - 3] || pts[pts.length - 2];
    const angle = Math.atan2(tail.y - prev2.y, tail.x - prev2.x) - Math.PI / 2;

    ctx.save();
    ctx.translate(tail.x, tail.y);
    ctx.rotate(angle);

    /* Metal clip body */
    const clipW = 24, clipH = 18;
    const clipX = -clipW / 2, clipY = -4;

    /* Clip gradient (metallic) */
    const clipGrad = ctx.createLinearGradient(clipX, clipY, clipX + clipW, clipY + clipH);
    clipGrad.addColorStop(0, '#8a8a96');
    clipGrad.addColorStop(0.3, '#c0c0cc');
    clipGrad.addColorStop(0.5, '#e0e0ea');
    clipGrad.addColorStop(0.7, '#c0c0cc');
    clipGrad.addColorStop(1, '#7a7a86');
    ctx.fillStyle = clipGrad;

    roundedRect(ctx, clipX, clipY, clipW, clipH, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 0.5;
    ctx.stroke();

    /* Clip slot */
    ctx.fillStyle = '#3a3a44';
    ctx.fillRect(-4, clipY + 3, 8, 3);

    /* ── Badge card ── */
    const cardX = -BADGE_W / 2;
    const cardY = clipY + clipH + 2;

    /* Card shadow */
    ctx.shadowColor = 'rgba(124, 110, 240, 0.2)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 6;

    /* Card background */
    roundedRect(ctx, cardX, cardY, BADGE_W, BADGE_H, BADGE_R);
    const cardBg = ctx.createLinearGradient(cardX, cardY, cardX + BADGE_W, cardY + BADGE_H);
    cardBg.addColorStop(0, '#111320');
    cardBg.addColorStop(0.5, '#151729');
    cardBg.addColorStop(1, '#191c30');
    ctx.fillStyle = cardBg;
    ctx.fill();

    /* Card border */
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(124, 110, 240, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();

    /* ── Card top accent bar ── */
    const barY = cardY + 1;
    const barGrad = ctx.createLinearGradient(cardX + 2, 0, cardX + BADGE_W - 2, 0);
    barGrad.addColorStop(0, 'rgba(124, 110, 240, 0)');
    barGrad.addColorStop(0.3, 'rgba(124, 110, 240, 0.8)');
    barGrad.addColorStop(0.7, 'rgba(56, 189, 248, 0.8)');
    barGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    ctx.moveTo(cardX + BADGE_R, barY);
    ctx.lineTo(cardX + BADGE_W - BADGE_R, barY);
    ctx.lineTo(cardX + BADGE_W - BADGE_R, barY + 2.5);
    ctx.lineTo(cardX + BADGE_R, barY + 2.5);
    ctx.closePath();
    ctx.fill();

    /* ── Photo area — circular with border ── */
    const photoX = 0;
    const photoY = cardY + 40 + PHOTO_SIZE / 2;
    const photoR = PHOTO_SIZE / 2;

    /* Photo border glow */
    ctx.beginPath();
    ctx.arc(photoX, photoY, photoR + 3, 0, Math.PI * 2);
    const photoBorderGrad = ctx.createLinearGradient(photoX - photoR, photoY - photoR, photoX + photoR, photoY + photoR);
    photoBorderGrad.addColorStop(0, 'rgba(124, 110, 240, 0.5)');
    photoBorderGrad.addColorStop(1, 'rgba(56, 189, 248, 0.5)');
    ctx.strokeStyle = photoBorderGrad;
    ctx.lineWidth = 2;
    ctx.stroke();

    /* Photo background */
    ctx.beginPath();
    ctx.arc(photoX, photoY, photoR, 0, Math.PI * 2);
    ctx.fillStyle = '#1a1d2e';
    ctx.fill();

    /* Photo image or placeholder if not loaded */
    if (imgRef.current) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(photoX, photoY, photoR - 1, 0, Math.PI * 2);
      ctx.clip();
      /* Draw image centered on the person — crop from center-top */
      const imgW = imgRef.current.naturalWidth;
      const imgH = imgRef.current.naturalHeight;
      const drawSize = photoR * 2 - 2;
      /* Source crop: take a square from the right-center where the person is */
      const srcSize = Math.min(imgW, imgH);
      const srcX = imgW * 0.55 - srcSize / 2; /* shift right to center on person */
      const srcY = imgH * 0.08;                /* shift slightly down from top */
      ctx.drawImage(
        imgRef.current,
        Math.max(0, srcX), Math.max(0, srcY), srcSize, srcSize,
        photoX - photoR + 1, photoY - photoR + 1, drawSize, drawSize,
      );
      ctx.restore();
    } else {
      /* Fallback: user icon */
      ctx.save();
      ctx.translate(photoX, photoY);
      ctx.strokeStyle = 'rgba(124, 110, 240, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -6, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-18, 22);
      ctx.quadraticCurveTo(-18, 6, 0, 6);
      ctx.quadraticCurveTo(18, 6, 18, 22);
      ctx.stroke();
      ctx.restore();
    }

    /* ── Name ── */
    const nameY = photoY + photoR + 22;
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 15px "Geist", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TIMOTHY', 0, nameY);

    /* ── Role ── */
    ctx.fillStyle = '#7c6ef0';
    ctx.font = '500 9px "Geist Mono", monospace';
    ctx.fillText('IOT ENGINEER & DEVELOPER', 0, nameY + 18);

    /* ── Divider ── */
    const divY = nameY + 32;
    ctx.beginPath();
    ctx.moveTo(-BADGE_W / 2 + 24, divY);
    ctx.lineTo(BADGE_W / 2 - 24, divY);
    const divGrad = ctx.createLinearGradient(-BADGE_W / 2 + 24, 0, BADGE_W / 2 - 24, 0);
    divGrad.addColorStop(0, 'rgba(124, 110, 240, 0)');
    divGrad.addColorStop(0.5, 'rgba(124, 110, 240, 0.3)');
    divGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.strokeStyle = divGrad;
    ctx.lineWidth = 1;
    ctx.stroke();

    /* ── Location ── */
    ctx.fillStyle = 'rgba(148, 163, 184, 0.6)';
    ctx.font = '400 8px "Geist Mono", monospace';
    ctx.fillText('SIDOARJO, INDONESIA', 0, divY + 16);

    /* ── Bottom accent glow ── */
    const glowY = cardY + BADGE_H - 4;
    const bottomGrad = ctx.createLinearGradient(cardX + 30, 0, cardX + BADGE_W - 30, 0);
    bottomGrad.addColorStop(0, 'rgba(124, 110, 240, 0)');
    bottomGrad.addColorStop(0.5, 'rgba(124, 110, 240, 0.4)');
    bottomGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = bottomGrad;
    ctx.fillRect(cardX + 30, glowY, BADGE_W - 60, 2);

    ctx.restore();
  }, [imgLoaded]);

  /* ── Loop ── */
  const loop = useCallback(() => {
    simulate();
    draw();
    rafRef.current = requestAnimationFrame(loop);
  }, [simulate, draw]);

  /* ── Pointer handlers ── */
  const getCanvasCoords = useCallback((e: MouseEvent | Touch) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (CANVAS_W / rect.width),
      y: (e.clientY - rect.top) * (CANVAS_H / rect.height),
    };
  }, []);

  const findClosest = useCallback((mx: number, my: number) => {
    const pts = pointsRef.current;
    let best = -1, minD = 35;
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i].x - mx, dy = pts[i].y - my;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < minD) { minD = d; best = i; }
    }
    return best;
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    const { x, y } = getCanvasCoords(e.nativeEvent);
    const idx = findClosest(x, y);
    if (idx >= 0) {
      dragging.current = {
        active: true,
        pointIdx: idx,
        offX: x - pointsRef.current[idx].x,
        offY: y - pointsRef.current[idx].y,
        targetX: pointsRef.current[idx].x,
        targetY: pointsRef.current[idx].y,
      };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    }
  }, [getCanvasCoords, findClosest]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging.current.active) return;
    const { x, y } = getCanvasCoords(e.nativeEvent);
    /* Update target — physics loop will lerp toward it */
    dragging.current.targetX = x - dragging.current.offX;
    dragging.current.targetY = y - dragging.current.offY;
  }, [getCanvasCoords]);

  const handlePointerUp = useCallback(() => {
    dragging.current = { active: false, pointIdx: -1, offX: 0, offY: 0, targetX: 0, targetY: 0 };
  }, []);

  /* ── Lifecycle ── */
  useEffect(() => {
    initRope();
    rafRef.current = requestAnimationFrame(loop);

    const container = containerRef.current;
    if (container) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setTimeout(triggerDrop, 250);
              observer.disconnect();
            }
          });
        },
        { threshold: 0.1 },
      );
      observer.observe(container);
      return () => { observer.disconnect(); cancelAnimationFrame(rafRef.current); };
    }
    return () => cancelAnimationFrame(rafRef.current);
  }, [initRope, loop, triggerDrop]);

  return (
    <div
      ref={containerRef}
      className="relative select-none w-full flex items-center justify-center"
      style={{ maxWidth: CANVAS_W, maxHeight: CANVAS_H }}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-auto max-w-[260px] sm:max-w-[320px]"
        style={{
          maxHeight: CANVAS_H,
          aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
          cursor: 'grab',
          touchAction: 'none',
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      />
    </div>
  );
}

/* ── Utility ── */
function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}
