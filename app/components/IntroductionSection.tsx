'use client';

import { useEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* ═══════════════════════════════════════════════════════════
   IntroductionSection — Pinned Scrollytelling About

   Uses position: sticky + tall wrapper (NO pin:true — breaks
   with Lenis smooth scroll). The wrapper's scroll progress
   drives a single master timeline that sequentially reveals
   each story block.

   Pattern:
     • Tall outer wrapper (drives scroll distance)
     • Sticky inner viewport (100vh)
     • Master timeline scrub reveals blocks in sequence
   ═══════════════════════════════════════════════════════════ */

const stats = [
  { value: '10+', label: 'PROJECTS COMPLETED' },
  { value: '2+', label: 'YEARS EXPERIENCE' },
  { value: '12+', label: 'TECHNOLOGIES' },
];

const infoCards = [
  {
    label: 'STATUS',
    value: 'Available for work',
    color: '#22c55e',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
      </svg>
    ),
  },
  {
    label: 'LOCATION',
    value: 'Sidoarjo, Indonesia',
    color: 'var(--accent-secondary)',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
  {
    label: 'FOCUS',
    value: 'IoT & Full-Stack Development',
    color: 'var(--accent-primary)',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" />
      </svg>
    ),
  },
];

/* Scrollytelling text blocks */
const storyBlocks = [
  {
    heading: 'Who I Am',
    text: "I'm Timothy — a Junior IoT Engineer & Software Developer based in Sidoarjo, Indonesia. I architect scalable systems that connect hardware to the cloud, building robust software solutions along the way.",
  },
  {
    heading: 'What I Do',
    text: "From programming ESP32 microcontrollers and designing MQTT-based sensor networks, to crafting performant web applications with React and Next.js — I thrive at the intersection where physical devices meet elegant digital interfaces.",
  },
  {
    heading: 'My Philosophy',
    text: "Technology should feel intuitive, elegant, and meaningful. I believe in engineering solutions that not only work flawlessly but also deliver experiences that delight users. Every line of code and every circuit I design serves a purpose.",
  },
];

/* ── Starfield Background ── */
function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const time = Date.now() * 0.0001;
    const mx = mouseRef.current.x;
    const my = mouseRef.current.y;

    for (let i = 0; i < 120; i++) {
      const seed = i * 7919;
      const baseX = (seed * 13) % w;
      const baseY = (seed * 17) % h;
      const depth = (i % 3) + 1;
      const parallaxX = mx * depth * 0.015;
      const parallaxY = my * depth * 0.015;
      const x = (baseX + parallaxX + Math.sin(time * depth + i) * 3) % w;
      const y = (baseY + parallaxY + Math.cos(time * depth * 0.7 + i) * 2) % h;
      const size = depth === 3 ? 1.5 : depth === 2 ? 1 : 0.6;
      const alpha = 0.15 + Math.sin(time * 3 + i * 0.5) * 0.1;

      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fillStyle =
        i % 5 === 0
          ? `rgba(124, 110, 240, ${alpha})`
          : i % 7 === 0
          ? `rgba(56, 189, 248, ${alpha})`
          : `rgba(255, 255, 255, ${alpha * 0.6})`;
      ctx.fill();
    }

    rafRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.offsetWidth * dpr;
      canvas.height = parent.offsetHeight * dpr;
      canvas.style.width = `${parent.offsetWidth}px`;
      canvas.style.height = `${parent.offsetHeight}px`;
    };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.x = e.clientX - rect.left - rect.width / 2;
      mouseRef.current.y = e.clientY - rect.top - rect.height / 2;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, [animate]);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" style={{ opacity: 0.6 }} />;
}

export default function IntroductionSection() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const scrollWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrapperRef.current || !scrollWrapperRef.current) return;

    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray<HTMLElement>('.story-block');
      const totalBlocks = blocks.length;

      /* ── Master timeline driven by wrapper's scroll progress ──
         The scroll wrapper is tall (300vh). As it scrolls through,
         we use its progress [0→1] to sequentially show/hide blocks.
         Blocks stack in the same position (absolute) and cross-fade. */
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: scrollWrapperRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
        },
      });

      blocks.forEach((block, i) => {
        const startAt = i / totalBlocks;
        const endAt = (i + 1) / totalBlocks;
        const duration = endAt - startAt;

        /* Fade in */
        tl.fromTo(block,
          { opacity: 0, y: 40, filter: 'blur(6px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: duration * 0.35, ease: 'power2.out' },
          startAt,
        );

        /* Fade out (except the last block stays visible) */
        if (i < totalBlocks - 1) {
          tl.to(block,
            { opacity: 0, y: -30, filter: 'blur(4px)', duration: duration * 0.35, ease: 'power2.in' },
            startAt + duration * 0.65,
          );
        }
      });

      /* ── Stats — fade in near the end ── */
      const statsEl = gsap.utils.toArray<HTMLElement>('.intro-stat');
      statsEl.forEach((el, i) => {
        tl.fromTo(el,
          { y: 25, opacity: 0, scale: 0.9 },
          { y: 0, opacity: 1, scale: 1, duration: 0.08, ease: 'expo.out' },
          0.78 + i * 0.03,
        );
      });

      /* ── Info cards ── */
      gsap.utils.toArray<HTMLElement>('.intro-card').forEach((el, i) => {
        gsap.fromTo(
          el,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: 'expo.out',
            delay: 0.3 + i * 0.15,
            scrollTrigger: {
              trigger: scrollWrapperRef.current,
              start: 'top 60%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      });

      /* ── Profile image parallax ── */
      const img = wrapperRef.current?.querySelector('.intro-image');
      if (img) {
        gsap.to(img, {
          yPercent: -8,
          ease: 'none',
          scrollTrigger: {
            trigger: scrollWrapperRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.5,
          },
        });
      }

      /* ── Section label ── */
      gsap.fromTo(
        '.intro-label',
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 1.2,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: scrollWrapperRef.current,
            start: 'top 70%',
            toggleActions: 'play none none reverse',
          },
        },
      );
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={wrapperRef} className="relative" style={{ background: 'var(--background)' }}>
      {/* Starfield */}
      <Starfield />

      {/* Tall wrapper — drives the scroll distance */}
      <div ref={scrollWrapperRef} className="relative" style={{ minHeight: '300vh' }}>
        {/* Sticky viewport */}
        <div className="sticky top-0 min-h-screen flex items-center">
          <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 py-20">
            {/* Section label */}
            <div className="intro-label mb-10">
              <span
                className="font-technical text-[10px] tracking-[0.3em] uppercase"
                style={{ color: 'var(--accent-primary)' }}
              >
                001 — About Me
              </span>
            </div>

            {/* Two-column layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
              {/* LEFT — Profile visual (stays pinned via sticky parent) */}
              <div className="flex flex-col items-center lg:items-start gap-6">
                {/* Profile image */}
                <div
                  className="intro-image relative w-full max-w-sm aspect-[3/4] rounded-2xl overflow-hidden"
                  style={{
                    background: 'var(--surface-2)',
                    border: '1px solid rgba(124,110,240,0.1)',
                    willChange: 'transform',
                  }}
                >
                  <div className="absolute inset-0">
                    {/* Profile photo */}
                    <img
                      src="/profile.jpeg"
                      alt="Timothy"
                      className="absolute inset-0 w-full h-full object-cover"
                      style={{ objectPosition: 'center 15%' }}
                    />
                    {/* Subtle accent overlay */}
                    <div
                      className="absolute inset-0 opacity-20"
                      style={{
                        background:
                          'radial-gradient(ellipse at 30% 20%, var(--accent-primary) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, var(--accent-secondary) 0%, transparent 50%)',
                      }}
                    />
                    {/* Grid texture */}
                    <div
                      className="absolute inset-0 opacity-[0.03]"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, var(--foreground) 1px, transparent 1px), linear-gradient(to bottom, var(--foreground) 1px, transparent 1px)',
                        backgroundSize: '40px 40px',
                      }}
                    />
                  </div>
                  <div className="absolute top-3 left-3 w-6 h-6 border-l border-t" style={{ borderColor: 'var(--accent-primary)', opacity: 0.4 }} />
                  <div className="absolute top-3 right-3 w-6 h-6 border-r border-t" style={{ borderColor: 'var(--accent-primary)', opacity: 0.4 }} />
                  <div className="absolute bottom-3 left-3 w-6 h-6 border-l border-b" style={{ borderColor: 'var(--accent-secondary)', opacity: 0.4 }} />
                  <div className="absolute bottom-3 right-3 w-6 h-6 border-r border-b" style={{ borderColor: 'var(--accent-secondary)', opacity: 0.4 }} />
                  {/* Bottom gradient fade */}
                  <div
                    className="absolute inset-x-0 bottom-0 h-16"
                    style={{ background: 'linear-gradient(to top, rgba(8,9,13,0.7), transparent)' }}
                  />
                </div>

                {/* Info cards */}
                <div className="w-full max-w-sm flex flex-col gap-3">
                  {infoCards.map((card) => (
                    <div
                      key={card.label}
                      className="intro-card flex items-center gap-4 px-5 py-4 rounded-xl"
                      style={{ background: 'var(--surface-1)', border: '1px solid rgba(124,110,240,0.06)' }}
                    >
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: `${card.color}15`, color: card.color }}
                      >
                        {card.icon}
                      </div>
                      <div>
                        <div className="font-technical text-[9px] tracking-[0.15em] uppercase mb-0.5" style={{ color: 'var(--text-tertiary)' }}>
                          {card.label}
                        </div>
                        <div className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>{card.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* RIGHT — Scrollytelling text blocks
                   Blocks stack in same position, fading in/out via timeline */}
              <div className="relative min-h-[260px]">
                {storyBlocks.map((block, i) => (
                  <div
                    key={i}
                    className="story-block"
                    style={{
                      position: i === 0 ? 'relative' : 'absolute',
                      top: i === 0 ? undefined : 0,
                      left: i === 0 ? undefined : 0,
                      right: i === 0 ? undefined : 0,
                      opacity: 0,
                      willChange: 'transform, opacity',
                    }}
                  >
                    <h3
                      className="text-2xl md:text-3xl font-bold tracking-tight mb-4"
                      style={{
                        background: 'linear-gradient(135deg, var(--foreground) 0%, var(--accent-primary) 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                      }}
                    >
                      {block.heading}
                    </h3>
                    <p className="text-base md:text-lg leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {block.text}
                    </p>
                  </div>
                ))}

                {/* Stats — appear after all story blocks */}
                <div className="grid grid-cols-3 gap-3 sm:gap-6 mt-10">
                  {stats.map((stat) => (
                    <div key={stat.label} className="intro-stat" style={{ opacity: 0 }}>
                      <div className="text-xl sm:text-2xl md:text-4xl font-bold gradient-text mb-1">{stat.value}</div>
                      <div className="font-technical text-[8px] sm:text-[9px] md:text-[10px] tracking-[0.1em] sm:tracking-[0.15em]" style={{ color: 'var(--text-tertiary)' }}>
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
