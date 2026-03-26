'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useReadiness } from './ReadinessContext';

/* ═══════════════════════════════════════════════════════════
   Tech Stack — each icon orbits on a tilted elliptical path
   with safe-zone radius to never overlap center text
   ═══════════════════════════════════════════════════════════ */

interface TechIcon {
  name: string;
  color: string;
  description: string;
  svg: string;
}

const techIcons: TechIcon[] = [
  { name: 'React', color: '#61DAFB', description: 'UI component library for building interactive interfaces',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="2.5" fill="#61DAFB"/><ellipse cx="16" cy="16" rx="11" ry="4.2" stroke="#61DAFB" stroke-width="1.2"/><ellipse cx="16" cy="16" rx="11" ry="4.2" stroke="#61DAFB" stroke-width="1.2" transform="rotate(60 16 16)"/><ellipse cx="16" cy="16" rx="11" ry="4.2" stroke="#61DAFB" stroke-width="1.2" transform="rotate(120 16 16)"/></svg>` },
  { name: 'Next.js', color: '#ffffff', description: 'Full-stack React framework for production apps',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#000" stroke="#fff" stroke-width="0.8"/><path d="M12 10v12l10-12" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 10v8" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>` },
  { name: 'JavaScript', color: '#F7DF1E', description: 'Dynamic programming language for the web',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="2" y="2" width="28" height="28" rx="3" fill="#F7DF1E"/><text x="16" y="24" text-anchor="middle" font-size="15" font-weight="bold" font-family="Arial,sans-serif" fill="#323330">JS</text></svg>` },
  { name: 'TypeScript', color: '#3178C6', description: 'Typed superset of JavaScript for safer code',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="2" y="2" width="28" height="28" rx="3" fill="#3178C6"/><text x="16" y="24" text-anchor="middle" font-size="15" font-weight="bold" font-family="Arial,sans-serif" fill="#fff">TS</text></svg>` },
  { name: 'HTML5', color: '#E34F26', description: 'Standard markup language for web pages',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M5 3h22l-2 22-9 3-9-3-2-22z" fill="#E34F26"/><path d="M16 5.5v21l6.5-2.2 1.7-18.8H16z" fill="#EF652A"/><text x="16" y="22" text-anchor="middle" font-size="11" font-weight="bold" font-family="Arial,sans-serif" fill="#fff">5</text></svg>` },
  { name: 'CSS3', color: '#1572B6', description: 'Stylesheet language for designing web layouts',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M5 3h22l-2 22-9 3-9-3-2-22z" fill="#1572B6"/><path d="M16 5.5v21l6.5-2.2 1.7-18.8H16z" fill="#33A9DC"/><text x="16" y="22" text-anchor="middle" font-size="11" font-weight="bold" font-family="Arial,sans-serif" fill="#fff">3</text></svg>` },
  { name: 'Node.js', color: '#339933', description: 'JavaScript runtime for server-side development',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 2 29 9.5v13L16 30 3 22.5v-13L16 2z" fill="#339933"/><text x="16" y="21" text-anchor="middle" font-size="11" font-weight="bold" font-family="Arial,sans-serif" fill="#fff">N</text></svg>` },
  { name: 'MongoDB', color: '#47A248', description: 'NoSQL document database for modern apps',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 2s-7 7-7 14 7 14 7 14 7-7 7-14S16 2 16 2z" fill="#47A248" opacity="0.9"/><line x1="16" y1="10" x2="16" y2="26" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><circle cx="16" cy="11" r="1.5" fill="#B8E6B8"/></svg>` },
  { name: 'PHP', color: '#777BB4', description: 'Server-side scripting language for web dev',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><ellipse cx="16" cy="16" rx="14" ry="9" fill="#777BB4"/><text x="16" y="20" text-anchor="middle" font-size="11" font-weight="bold" font-family="Arial,sans-serif" fill="#fff">php</text></svg>` },
  { name: 'Tailwind CSS', color: '#06B6D4', description: 'Utility-first CSS framework for rapid UI',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none"><path d="M10 13c1.2-4 4-5.5 8-3.5 2.2 1.1 3.8.4 4.8-1.2.6 4.5-2 7-6 6.2-2.4-.5-3.8.5-4.8 2.5" stroke="#06B6D4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 21c1.2-4 4-5.5 8-3.5 2.2 1.1 3.8.4 4.8-1.2.6 4.5-2 7-6 6.2-2.4-.5-3.8.5-4.8 2.5" stroke="#06B6D4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>` },
  { name: 'Python', color: '#3776AB', description: 'Versatile language for IoT, AI & automation',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="3" width="26" height="26" rx="5" fill="#3776AB"/><text x="16" y="22" text-anchor="middle" font-size="11" font-weight="bold" font-family="Arial,sans-serif" fill="#FFD43B">Py</text></svg>` },
  { name: 'Git', color: '#F05032', description: 'Version control system for tracking changes',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M29.7 15.3 16.7 2.3a1.2 1.2 0 0 0-1.7 0L12.4 4.9l3 3a1.8 1.8 0 0 1 2.3 2.3l2.8 2.8a1.8 1.8 0 1 1-1.1 1l-2.6-2.6v6.8a1.8 1.8 0 1 1-1.4 0V11.1a1.8 1.8 0 0 1-1-2.4L11.5 5.8 2.4 14.9a1.2 1.2 0 0 0 0 1.7l13 13a1.2 1.2 0 0 0 1.7 0l12.6-12.6a1.2 1.2 0 0 0 0-1.7z" fill="#F05032"/></svg>` },
];

/* ── Safe-zone radius: minimum orbit distance from center (in vw) ── */
const SAFE_ZONE_VW = 18;

function FloatingIcon({ icon, index, total }: { icon: TechIcon; index: number; total: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!ref.current) return;

    const angle = (index / total) * Math.PI * 2;
    const band = index % 3;

    /* Orbit radii — inner band starts OUTSIDE safe zone */
    const baseRx = band === 0 ? SAFE_ZONE_VW + 6 : band === 1 ? SAFE_ZONE_VW + 16 : SAFE_ZONE_VW + 27;
    const baseRy = band === 0 ? 16 : band === 1 ? 24 : 34;

    const rx = baseRx + Math.sin(index * 1.7) * 3;
    const ry = baseRy + Math.cos(index * 2.3) * 2;

    const baseDuration = band === 0 ? 35 : band === 1 ? 50 : 65;
    const duration = baseDuration + index * 3.7;
    const tilt = band === 0 ? 12 : band === 1 ? -8 : 4;

    const iconEl = ref.current;
    const obj = { t: angle };

    gsap.to(obj, {
      t: angle + Math.PI * 2 * (index % 2 === 0 ? 1 : -1),
      duration,
      repeat: -1,
      ease: 'none',
      onUpdate: () => {
        const tiltRad = (tilt * Math.PI) / 180;
        const cx = rx * Math.cos(obj.t);
        const cy = ry * Math.sin(obj.t);
        const x = cx * Math.cos(tiltRad) - cy * Math.sin(tiltRad);
        const y = cx * Math.sin(tiltRad) + cy * Math.cos(tiltRad);
        const floatY = Math.sin(obj.t * 2.5) * 1.2;
        iconEl.style.transform = `translate(${x}vw, ${y + floatY}vh)`;
      },
    });

    gsap.fromTo(
      iconEl,
      { opacity: 0, scale: 0.3 },
      { opacity: 1, scale: 1, duration: 1.5, delay: 1.0 + index * 0.12, ease: 'power3.out' },
    );

    return () => {
      gsap.killTweensOf(obj);
      gsap.killTweensOf(iconEl);
    };
  }, [index, total]);

  return (
    <div ref={ref} className="absolute top-1/2 left-1/2" style={{ opacity: 0, zIndex: hovered ? 50 : 10 }}>
      <div
        className="relative flex items-center justify-center transition-transform duration-500 ease-out"
        style={{ width: 38, height: 38, transform: hovered ? 'scale(1.5)' : 'scale(1)', cursor: 'pointer' }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div
          className="w-full h-full"
          dangerouslySetInnerHTML={{ __html: icon.svg }}
          style={{
            filter: hovered
              ? `drop-shadow(0 0 20px ${icon.color}bb) brightness(1.2)`
              : `drop-shadow(0 0 8px ${icon.color}44)`,
            opacity: hovered ? 1 : 0.6,
            transition: 'filter 0.4s ease, opacity 0.4s ease',
          }}
        />

        {hovered && (
          <div
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 pointer-events-none"
            style={{ opacity: 1, animation: 'fadeIn 0.3s ease' }}
          >
            <div
              className="relative px-3 py-2 rounded-lg text-center whitespace-nowrap"
              style={{
                background: 'rgba(14, 16, 24, 0.92)',
                backdropFilter: 'blur(12px)',
                border: `1px solid ${icon.color}33`,
                boxShadow: `0 4px 24px ${icon.color}22`,
              }}
            >
              <div className="font-bold text-xs mb-0.5" style={{ color: icon.color }}>{icon.name}</div>
              <div className="text-[10px] leading-tight max-w-[180px]" style={{ color: 'var(--text-secondary)' }}>
                {icon.description}
              </div>
              <div
                className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0"
                style={{ borderLeft: '5px solid transparent', borderRight: '5px solid transparent', borderTop: '5px solid rgba(14, 16, 24, 0.92)' }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Hero Section
   ═══════════════════════════════════════════════════════════ */
export default function HeroSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { setHeroReady } = useReadiness();

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'expo.out' },
        delay: 1.8,
        onComplete: () => setHeroReady(),
      });

      tl.fromTo('.hero-greeting', { opacity: 0, y: 20, filter: 'blur(4px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.2 }, 0);

      tl.fromTo('.hero-name-letter', { opacity: 0, y: 60, rotateX: -60 },
        { opacity: 1, y: 0, rotateX: 0, duration: 1.2, stagger: 0.04 }, 0.1);

      tl.fromTo('.hero-role', { opacity: 0, y: 20, filter: 'blur(4px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.2 }, 0.4);

      tl.fromTo('.hero-divider', { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0.6);

      tl.fromTo('.hero-description', { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 1 }, 0.8);

      tl.fromTo('.orbit-ellipse', { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 2, stagger: 0.15, ease: 'power2.out' }, 0.5);

      tl.fromTo('.hero-scroll-indicator', { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 1 }, 1.2);

      tl.fromTo('.hero-corner', { opacity: 0 },
        { opacity: 1, duration: 0.8, stagger: 0.08 }, 1.0);
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const nameLetters = 'Timothy'.split('');

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="section-wrapper relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Ambient radial glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="w-[100vw] h-[100vh] rounded-full opacity-[0.04]"
          style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 50%, var(--accent-primary), transparent)' }}
        />
      </div>

      {/* Elliptical orbit guides — hidden on mobile */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none hidden md:flex">
        <div className="orbit-ellipse absolute border rounded-full"
          style={{ width: `${(SAFE_ZONE_VW + 6) * 2}vw`, height: '32vh', borderColor: 'rgba(124,110,240,0.05)', transform: 'rotate(12deg)' }} />
        <div className="orbit-ellipse absolute border rounded-full"
          style={{ width: `${(SAFE_ZONE_VW + 16) * 2}vw`, height: '48vh', borderColor: 'rgba(56,189,248,0.04)', transform: 'rotate(-8deg)' }} />
        <div className="orbit-ellipse absolute border rounded-full"
          style={{ width: `${(SAFE_ZONE_VW + 27) * 2}vw`, height: '68vh', borderColor: 'rgba(167,139,250,0.03)', transform: 'rotate(4deg)' }} />
      </div>

      {/* Floating tech icons — hidden on small screens for performance */}
      <div className="absolute inset-0 hidden md:block">
        {techIcons.map((icon, i) => (
          <FloatingIcon key={icon.name} icon={icon} index={i} total={techIcons.length} />
        ))}
      </div>

      {/* Center content */}
      <div className="relative z-20 text-center px-6 max-w-3xl mx-auto">
        {/* Greeting */}
        <div className="hero-greeting mb-4">
          <span
            className="inline-flex items-center gap-3 font-technical text-xs tracking-[0.2em]"
            style={{ color: 'var(--accent-secondary)' }}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: 'var(--accent-secondary)' }} />
              <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: 'var(--accent-secondary)' }} />
            </span>
            Hello, I&apos;m
          </span>
        </div>

        {/* Name — staggered letter reveal */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[1.05] mb-4"
            style={{ perspective: '600px' }}>
          {nameLetters.map((letter, i) => (
            <span
              key={i}
              className="hero-name-letter inline-block gradient-text"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {letter}
            </span>
          ))}
        </h1>

        {/* Role */}
        <p className="hero-role text-base sm:text-lg md:text-xl font-light tracking-wide mb-6"
           style={{ color: 'var(--text-secondary)' }}>
          Junior{' '}
          <span style={{ color: 'var(--accent-primary)' }} className="font-medium">IoT Engineer</span>
          {' '}&{' '}
          <span style={{ color: 'var(--accent-secondary)' }} className="font-medium">Software Developer</span>
        </p>

        {/* Divider */}
        <div className="hero-divider mx-auto mb-5"
          style={{ width: '60px', height: '1px', background: 'linear-gradient(90deg, transparent, var(--accent-primary), transparent)', transformOrigin: 'center' }} />

        {/* Description */}
        <p className="hero-description text-xs md:text-sm max-w-md mx-auto font-technical leading-relaxed"
           style={{ color: 'var(--text-tertiary)' }}>
          Architecting scalable systems · Connecting hardware to cloud ·
          Building robust software solutions
        </p>
      </div>

      {/* Scroll to Explore — animated mouse icon */}
      <div className="hero-scroll-indicator absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3">
        {/* Mouse outline */}
        <div
          className="relative flex items-start justify-center"
          style={{ width: 24, height: 38 }}
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{
              border: '1.5px solid rgba(124, 110, 240, 0.4)',
            }}
          />
          {/* Scroll wheel dot — animated */}
          <div
            className="absolute top-[8px] left-1/2 -translate-x-1/2 w-[3px] h-[6px] rounded-full"
            style={{
              background: 'var(--accent-primary)',
              animation: 'mouseScroll 2s ease-in-out infinite',
            }}
          />
        </div>
        <span className="font-technical text-[9px] tracking-[0.3em] uppercase" style={{ color: 'var(--text-tertiary)' }}>
          Scroll to Explore
        </span>
      </div>

      {/* Corner decorations */}
      <div className="hero-corner absolute top-4 left-4 md:top-8 md:left-8 font-technical text-[8px] md:text-[9px] hidden sm:block" style={{ color: 'var(--text-tertiary)' }}>
        <div>SIDOARJO, ID</div>
        <div>LAT: −7.45°</div>
      </div>

      <div className="hero-corner absolute top-4 right-4 md:top-8 md:right-8 font-technical text-[8px] md:text-[9px] text-right hidden sm:block" style={{ color: 'var(--text-tertiary)' }}>
        <div>VERSION: 2.0.0</div>
        <div>STATUS: <span style={{ color: 'var(--accent-primary)' }}>ONLINE</span></div>
      </div>

      <div className="hero-corner absolute bottom-4 left-4 md:bottom-8 md:left-8 font-technical text-[8px] md:text-[9px] hidden sm:block" style={{ color: 'var(--text-tertiary)' }}>
        <div>© 2026</div>
      </div>

      <div className="hero-corner absolute bottom-4 right-4 md:bottom-8 md:right-8 font-technical text-[8px] md:text-[9px] hidden sm:block" style={{ color: 'var(--accent-primary)' }}>
        <div>001 / 006</div>
      </div>
    </section>
  );
}
