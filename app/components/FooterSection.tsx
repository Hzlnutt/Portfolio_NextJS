'use client';

import { useEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AnimatedText from './AnimatedText';
import MagneticButton from './MagneticButton';
import LanyardBadge from './LanyardBadge';

gsap.registerPlugin(ScrollTrigger);

const socialLinks = [
  { label: 'GitHub', href: 'https://github.com/Hzlnutt/', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg> },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/timothysiadari/', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg> },
  { label: 'Instagram', href: 'https://www.instagram.com/timothysiadari', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg> },
  { label: 'Email', href: 'mailto:rajasiadari01@gmail.com', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg> },
];

/* ── Shooting Stars Background ── */
function ShootingStars() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const time = Date.now();

    ctx.clearRect(0, 0, w, h);

    /* Shooting stars — periodic */
    for (let i = 0; i < 5; i++) {
      const cycle = 4000 + i * 1500;
      const phase = (time % cycle) / cycle;
      if (phase > 0.3) continue; /* Only visible 30% of the time */
      const progress = phase / 0.3;

      const seed = i * 3571;
      const startX = (seed * 13) % w;
      const startY = (seed * 7) % (h * 0.4);
      const angle = 0.3 + (i * 0.15);
      const length = 60 + i * 20;

      const x = startX + Math.cos(angle) * progress * 400;
      const y = startY + Math.sin(angle) * progress * 400;
      const tailX = x - Math.cos(angle) * length * (1 - progress * 0.5);
      const tailY = y - Math.sin(angle) * length * (1 - progress * 0.5);

      const grad = ctx.createLinearGradient(tailX, tailY, x, y);
      grad.addColorStop(0, 'rgba(124, 110, 240, 0)');
      grad.addColorStop(0.7, `rgba(124, 110, 240, ${0.3 * (1 - progress)})`);
      grad.addColorStop(1, `rgba(255, 255, 255, ${0.6 * (1 - progress)})`);

      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(x, y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      /* Head glow */
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${0.8 * (1 - progress)})`;
      ctx.fill();
    }

    /* Floating code snippets (faint text) */
    ctx.font = '10px monospace';
    const snippets = ['const x = 42;', '<IoT />', 'npm run build', '() => {}', 'async/await'];
    for (let i = 0; i < snippets.length; i++) {
      const seed = i * 4919;
      const baseX = (seed * 11) % w;
      const baseY = (seed * 19) % h;
      const drift = Math.sin(time * 0.0003 + i * 2) * 20;
      const alpha = 0.04 + Math.sin(time * 0.001 + i) * 0.02;
      ctx.fillStyle = `rgba(124, 110, 240, ${alpha})`;
      ctx.fillText(snippets[i], baseX, baseY + drift);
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
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener('resize', resize);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, [animate]);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
}

export default function FooterSection() {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!footerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.footer-content',
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.4,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 85%',
            end: 'top 20%',
            toggleActions: 'play none none reverse',
          },
        },
      );

      /* Staggered social links */
      gsap.utils.toArray<HTMLElement>('.social-link').forEach((el, i) => {
        gsap.fromTo(el,
          { y: 20, opacity: 0, scale: 0.95 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.8,
            ease: 'expo.out',
            delay: i * 0.1,
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              end: 'top 20%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      });
    }, footerRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer id="contact" ref={footerRef} className="relative py-20 md:py-28" style={{ overflow: 'visible' }}>
      {/* Shooting stars + floating code */}
      <ShootingStars />

      {/* Top border gradient */}
      <div
        className="absolute inset-x-0 top-0 h-px"
        style={{
          background: 'linear-gradient(90deg, transparent, var(--accent-primary), var(--accent-secondary), transparent)',
          opacity: 0.3,
        }}
      />

      <div className="footer-content relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 mb-20">
          {/* Left: CTA + socials */}
          <div className="flex flex-col justify-between">
            <div>
              <AnimatedText animation="fadeUp">
                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-6">
                  Let&apos;s build
                  <br />
                  something{' '}
                  <span className="gradient-text">groundbreaking</span>
                </h2>
              </AnimatedText>

              <AnimatedText animation="fadeUp" delay={0.2}>
                <p
                  className="text-base max-w-md mb-10 leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Open to IoT projects, full-stack collaborations, and
                  building the next generation of connected systems.
                </p>
              </AnimatedText>

              <AnimatedText animation="fadeUp" delay={0.35}>
                <MagneticButton
                  className="relative inline-flex items-center gap-3 px-8 py-4 rounded-full font-bold text-sm tracking-wide text-white overflow-hidden"
                  strength={0.2}
                >
                  <span
                    className="absolute inset-0 rounded-full -z-10"
                    style={{
                      background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                    }}
                  />
                  GET IN TOUCH
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M17 7H7M17 7v10" />
                  </svg>
                </MagneticButton>
              </AnimatedText>
            </div>

            {/* Social links — magnetic with staggered fade-in */}
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {socialLinks.map((link) => (
                <MagneticButton
                  key={link.label}
                  as="div"
                  strength={0.25}
                  className="social-link"
                > 
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 p-4 rounded-xl transition-all duration-500"
                    style={{
                      background: 'rgba(14, 16, 24, 0.4)',
                      border: '1px solid var(--border-color)',
                    }}
                    data-cursor-hover
                  >
                    <span
                      className="w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-500 group-hover:scale-110"
                      style={{
                        background: 'rgba(124, 110, 240, 0.08)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      {link.icon}
                    </span>
                    <span className="text-sm font-medium group-hover:text-[var(--accent-primary)] transition-colors duration-500">
                      {link.label}
                    </span>
                    <svg
                      className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-all duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M17 7H7M17 7v10" />
                    </svg>
                  </a>
                </MagneticButton>
              ))}
            </div>
          </div>

          {/* Right: Lanyard badge — responsive container */}
          <div className="flex items-start justify-center pt-4" style={{ overflow: 'visible' }}>
            <LanyardBadge />
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="flex flex-col md:flex-row justify-between items-center gap-4 pt-8 border-t"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <span className="font-technical text-[10px] tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
            © {new Date().getFullYear()} — DESIGNED & BUILT WITH ♥
          </span>
          <span className="font-technical text-[10px] tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
            NEXT.JS &middot; IOT &middot; GSAP &middot; ESP32 &middot; LENIS
          </span>
        </div>
      </div>
    </footer>
  );
}
