'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLenisContext } from './SmoothScroll';

gsap.registerPlugin(ScrollTrigger);

const navItems = [
  { label: 'HOME', href: '#hero' },
  { label: 'ABOUT', href: '#about' },
  { label: 'PROJECTS', href: '#projects' },
  { label: 'FAQ', href: '#faq' },
  { label: 'CONTACT', href: '#contact' },
];

export default function Navigation() {
  const pillRef = useRef<HTMLElement>(null);
  const lastScrollY = useRef(0);
  const [hidden, setHidden] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('#hero');
  const [pastHero, setPastHero] = useState(false);
  const { lenis } = useLenisContext();

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target && lenis) {
        lenis.scrollTo(target as HTMLElement, {
          duration: 3.5,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      }
      setIsOpen(false);
    },
    [lenis],
  );

  /* ── Auto-hide on scroll down, reappear on scroll up ── */
  useEffect(() => {
    if (!pillRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(pillRef.current, {
        y: -60,
        opacity: 0,
        duration: 1.2,
        ease: 'expo.out',
        delay: 2.0,
      });

      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          const currentY = self.scroll();
          const direction = currentY > lastScrollY.current ? 'down' : 'up';
          const delta = Math.abs(currentY - lastScrollY.current);

          setPastHero(currentY > window.innerHeight * 0.5);

          if (delta > 8) {
            setHidden(direction === 'down' && currentY > 200);
          }
          lastScrollY.current = currentY;
        },
      });

      const sectionIds = ['#hero', '#about', '#education', '#projects', '#faq', '#contact'];
      sectionIds.forEach((id) => {
        const el = document.querySelector(id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top center',
          end: 'bottom center',
          onEnter: () => setActiveSection(id),
          onEnterBack: () => setActiveSection(id),
        });
      });
    }, pillRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!pillRef.current) return;
    gsap.to(pillRef.current, {
      y: hidden ? -100 : 0,
      duration: 0.5,
      ease: hidden ? 'power2.in' : 'expo.out',
      overwrite: 'auto',
    });
  }, [hidden]);

  return (
    <>
      <nav
        ref={pillRef}
        className="fixed left-1/2 -translate-x-1/2 z-[100]"
        style={{ top: 'max(20px, env(safe-area-inset-top, 20px))' }}
      >
        <div
          className="relative flex items-center gap-1 px-2 py-2 rounded-full transition-all duration-700"
          style={{
            background: pastHero ? 'rgba(8, 9, 13, 0.85)' : 'rgba(8, 9, 13, 0.5)',
            backdropFilter: 'blur(20px) saturate(1.4)',
            WebkitBackdropFilter: 'blur(20px) saturate(1.4)',
            border: '1px solid rgba(124, 110, 240, 0.12)',
            boxShadow: pastHero
              ? '0 4px 30px rgba(0,0,0,0.4), 0 0 0 1px rgba(124,110,240,0.06) inset'
              : '0 2px 20px rgba(0,0,0,0.2)',
          }}
        >
          <a
            href="#hero"
            onClick={(e) => handleNavClick(e, '#hero')}
            className="flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full transition-colors duration-500 hover:bg-white/5"
            data-cursor-hover
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: 'var(--accent-primary)', boxShadow: '0 0 8px var(--accent-primary)' }}
            />
          </a>

          <div className="w-px h-4 mx-1 hidden md:block" style={{ background: 'rgba(124,110,240,0.15)' }} />

          <div className="hidden md:flex items-center gap-0.5">
            {navItems.map((item) => {
              const isActive = activeSection === item.href;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className="relative font-technical text-[10px] tracking-wider px-3.5 py-1.5 rounded-full transition-all duration-500"
                  style={{
                    color: isActive ? '#fff' : 'var(--text-secondary)',
                    background: isActive ? 'rgba(124,110,240,0.15)' : 'transparent',
                  }}
                  data-cursor-hover
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                      style={{ background: 'var(--accent-primary)' }}
                    />
                  )}
                </a>
              );
            })}
          </div>

          <div className="w-px h-4 mx-1 hidden md:block" style={{ background: 'rgba(124,110,240,0.15)' }} />

          <a
            href="#contact"
            onClick={(e) => handleNavClick(e, '#contact')}
            className="hidden md:inline-flex items-center gap-1.5 font-technical text-[10px] tracking-wider px-4 py-1.5 rounded-full transition-all duration-500 hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, rgba(124,110,240,0.2), rgba(56,189,248,0.15))',
              border: '1px solid rgba(124,110,240,0.25)',
              color: 'var(--accent-primary)',
            }}
            data-cursor-hover
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#22c55e' }} />
            LET&apos;S TALK
          </a>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden relative w-8 h-8 flex flex-col justify-center items-center gap-1"
            data-cursor-hover
            aria-label="Toggle menu"
          >
            <span className={`w-4 h-px bg-white transition-all duration-500 ${isOpen ? 'rotate-45 translate-y-[3px]' : ''}`} />
            <span className={`w-4 h-px bg-white transition-all duration-500 ${isOpen ? 'opacity-0' : ''}`} />
            <span className={`w-4 h-px bg-white transition-all duration-500 ${isOpen ? '-rotate-45 -translate-y-[3px]' : ''}`} />
          </button>
        </div>
      </nav>

      <div
        className={`fixed inset-0 z-[99] transition-all duration-700 md:hidden ${
          isOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        }`}
        style={{ background: 'rgba(8,9,13,0.96)', backdropFilter: 'blur(30px)' }}
      >
        <div className="flex flex-col items-center justify-center h-full gap-8">
          {navItems.map((item, index) => (
            <a
              key={item.label}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              className="text-3xl font-bold tracking-tight transition-all duration-500"
              style={{
                color: activeSection === item.href ? 'var(--accent-primary)' : 'var(--foreground)',
                transitionDelay: isOpen ? `${index * 80}ms` : '0ms',
                opacity: isOpen ? 1 : 0,
                transform: isOpen ? 'translateY(0)' : 'translateY(30px)',
              }}
              data-cursor-hover
            >
              {item.label}
            </a>
          ))}

          <a
            href="#contact"
            className="mt-8 font-technical text-sm tracking-wider px-6 py-3 rounded-full transition-all duration-500"
            onClick={(e) => handleNavClick(e, '#contact')}
            style={{
              border: '1px solid var(--accent-primary)',
              color: 'var(--accent-primary)',
              opacity: isOpen ? 1 : 0,
              transform: isOpen ? 'translateY(0)' : 'translateY(30px)',
              transitionDelay: isOpen ? `${navItems.length * 80}ms` : '0ms',
            }}
            data-cursor-hover
          >
            LET&apos;S TALK
          </a>
        </div>
      </div>
    </>
  );
}
