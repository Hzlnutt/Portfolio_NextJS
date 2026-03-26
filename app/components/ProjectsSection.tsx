'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AnimatedText from './AnimatedText';
import { useLenisContext } from './SmoothScroll';

gsap.registerPlugin(ScrollTrigger);

/* ═══════════════════════════════════════════════════════════
   ProjectsSection — Horizontal Scroll-to-Left

   Uses the safe pattern for Lenis:
     • Tall outer wrapper (height = panelCount × 100vh)
     • position: sticky inner viewport
     • GSAP scrub translates .scroll-track to the left
   
   Card sizing varies per project:
     variant "hero"     — extra wide 700px, tall 440px
     variant "tall"     — narrow 380px, tall 480px
     variant "wide"     — wide 520px, short 320px
     variant "compact"  — small 340px, medium 380px
   
   Warp-speed starfield canvas as background.
   ═══════════════════════════════════════════════════════════ */

/* ── Warp Starfield Canvas ── */
interface WarpStar {
  x: number;
  y: number;
  z: number;
  pz: number;
}

function WarpStarfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<WarpStar[]>([]);
  const rafRef = useRef(0);
  const speedRef = useRef(0.5);

  const initStars = useCallback((count: number) => {
    const stars: WarpStar[] = [];
    for (let i = 0; i < count; i++) {
      const z = Math.random() * 1500 + 200;
      stars.push({
        x: (Math.random() - 0.5) * 2000,
        y: (Math.random() - 0.5) * 2000,
        z,
        pz: z,
      });
    }
    starsRef.current = stars;
  }, []);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    const cx = w / 2;
    const cy = h / 2;
    const speed = speedRef.current;

    /* Semi-transparent clear for trail effect */
    ctx.fillStyle = 'rgba(8, 9, 13, 0.15)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.scale(dpr, dpr);

    for (const star of starsRef.current) {
      star.pz = star.z;
      star.z -= speed * 8;

      if (star.z <= 0) {
        star.z = 1500;
        star.pz = 1500;
        star.x = (Math.random() - 0.5) * 2000;
        star.y = (Math.random() - 0.5) * 2000;
      }

      /* Project to screen */
      const sx = (star.x / star.z) * 400 + cx;
      const sy = (star.y / star.z) * 400 + cy;
      const px = (star.x / star.pz) * 400 + cx;
      const py = (star.y / star.pz) * 400 + cy;

      /* Skip if off-screen */
      if (sx < -10 || sx > w + 10 || sy < -10 || sy > h + 10) continue;

      /* Star brightness based on depth */
      const depth = 1 - star.z / 1500;
      const alpha = depth * 0.8;
      const lineWidth = depth * 2;

      /* Draw streak */
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(sx, sy);

      /* Color based on depth */
      if (depth > 0.7) {
        ctx.strokeStyle = `rgba(124, 110, 240, ${alpha})`;
      } else if (depth > 0.4) {
        ctx.strokeStyle = `rgba(56, 189, 248, ${alpha * 0.8})`;
      } else {
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.5})`;
      }
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.stroke();

      /* Star head glow */
      if (depth > 0.6) {
        ctx.beginPath();
        ctx.arc(sx, sy, depth * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.6})`;
        ctx.fill();
      }
    }

    ctx.restore();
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

    resize();
    initStars(200);
    window.addEventListener('resize', resize);
    rafRef.current = requestAnimationFrame(animate);

    /* Speed up based on scroll progress through section */
    const section = canvas.closest('section');
    if (section) {
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          speedRef.current = 0.3 + self.progress * 2.5;
        },
      });
    }

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, [animate, initStars]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ opacity: 0.4 }}
    />
  );
}

type CardVariant = 'hero' | 'tall' | 'wide' | 'compact';

interface Project {
  id: number;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  description: string;
  longDescription: string;
  tech: string[];
  github: string;
  image: string;
  accent: string;
  variant: CardVariant;
}

const CARD_SIZES: Record<CardVariant, { width: number; height: number }> = {
  hero:    { width: 700, height: 440 },
  tall:    { width: 380, height: 480 },
  wide:    { width: 520, height: 320 },
  compact: { width: 340, height: 380 },
};

/* Mobile-friendly card sizes — capped at 80vw */
const CARD_SIZES_MOBILE: Record<CardVariant, { width: string; height: number }> = {
  hero:    { width: 'min(700px, 80vw)', height: 360 },
  tall:    { width: 'min(380px, 80vw)', height: 420 },
  wide:    { width: 'min(520px, 80vw)', height: 280 },
  compact: { width: 'min(340px, 80vw)', height: 340 },
};

const projects: Project[] = [
  {
    id: 1,
    title: 'SPYDR',
    subtitle: 'Hexapod Robot',
    category: 'IoT & Robotics',
    year: '2024',
    description: 'Six-legged Arduino-powered robot with IoT remote control and multi-axis servo coordination.',
    longDescription:
      'A fully custom-built hexapod robot with six articulated legs, each driven by precision servo motors coordinated through an Arduino microcontroller. The mechanical design was engineered from scratch — from chassis fabrication to kinematic gait algorithms — enabling smooth, insect-like locomotion. Integrated IoT connectivity allows real-time remote control and sensor telemetry, turning SPYDR into a versatile platform for robotics experimentation and autonomous navigation research.',
    tech: ['Arduino', 'Servo PWM', 'IoT', 'C++'],
    github: '',
    image: '/projects/spydr.jpeg',
    accent: '#7c6ef0',
    variant: 'hero',
  },
  {
    id: 2,
    title: 'FLOOD SENSE',
    subtitle: 'Flood Detection Dashboard',
    category: 'IoT & Web',
    year: '2025',
    description: 'Real-time flood monitoring system with ESP32 ultrasonic sensors and a Laravel web dashboard.',
    longDescription:
      'An end-to-end flood detection and early-warning system built around ESP32 microcontrollers and HC-SR04 ultrasonic sensors deployed at flood-prone locations. Water-level readings are transmitted in real time to a Laravel-powered backend that stores, processes, and visualizes the data through an intuitive dashboard. The system features configurable alert thresholds, historical trend analysis, and push notifications — providing communities and disaster-response teams with actionable intelligence for flood mitigation.',
    tech: ['ESP32', 'Ultrasonic', 'Laravel', 'MySQL'],
    github: 'https://github.com/Hzlnutt/ProjectDTPIoT',
    image: '/projects/floodsense.jpeg',
    accent: '#38bdf8',
    variant: 'tall',
  },
  {
    id: 3,
    title: 'TERRAPONIX',
    subtitle: 'Smart Greenhouse',
    category: 'IoT & Agriculture',
    year: '2025',
    description: 'IoT-driven smart greenhouse monitoring climate and soil quality with ESP32, DHT22 & pH sensors.',
    longDescription:
      'A precision-agriculture IoT system designed for smart greenhouse environments. ESP32 nodes equipped with DHT22 temperature-humidity sensors and analog pH probes continuously monitor microclimate conditions and soil acidity. All telemetry streams into a centralized dashboard for real-time visualization, historical logging, and threshold-based automated alerts. Terraponix empowers farmers to make data-driven decisions — optimizing crop yield, reducing resource waste, and enabling sustainable food production through technology.',
    tech: ['ESP32', 'DHT22', 'pH Sensor', 'IoT'],
    github: 'https://github.com/Rawnreff/TerraponixApp',
    image: '/projects/terraponix.jpeg',
    accent: '#22c55e',
    variant: 'wide',
  },
  {
    id: 4,
    title: 'NUTRICOMM',
    subtitle: 'Digital Nutrition Garden',
    category: 'IoT & Health',
    year: '2025',
    description: 'Digital nutrition garden platform promoting healthy, self-sufficient families through IoT-driven farming.',
    longDescription:
      'Nutricomm reimagines the traditional nutrition garden as a digitally-enhanced ecosystem for family food security. The platform combines IoT-based environmental monitoring with educational content on sustainable agriculture, guiding families to grow nutrient-rich produce at home. Through a mobile-friendly interface, users can track plant health, receive care recommendations, and log harvest data — fostering healthier eating habits and community-driven food independence powered by accessible technology.',
    tech: ['IoT', 'ESP32', 'Mobile App', 'Laravel'],
    github: 'https://github.com/Hzlnutt/Nutricomm0',
    image: '/projects/nutricomm.jpeg',
    accent: '#f59e0b',
    variant: 'compact',
  },
  {
    id: 5,
    title: 'FRESHLOKAL',
    subtitle: 'Local Marketplace',
    category: 'Full Stack Web',
    year: '2024',
    description: 'Laravel-based marketplace connecting local producers with consumers to digitalize UMKM product sales.',
    longDescription:
      'A full-stack web marketplace built with the Laravel framework, designed to bridge the gap between local producers and consumers. FreshLokal digitalizes the marketing and distribution of UMKM (small & medium enterprise) products — providing vendors with storefront management, order tracking, and product cataloging tools. Consumers benefit from a clean, searchable interface to discover fresh, locally-sourced goods. The platform aims to level the playing field for small businesses in an increasingly digital economy.',
    tech: ['Laravel', 'PHP', 'MySQL', 'Tailwind'],
    github: 'https://github.com/Hzlnutt/FreshLokal',
    image: '/projects/freshlokal.png',
    accent: '#f472b6',
    variant: 'tall',
  },
  {
    id: 6,
    title: 'CVISION',
    subtitle: 'AI CV Analyzer',
    category: 'AI & Web',
    year: '2025',
    description: 'AI-powered platform that analyzes CV quality and suitability to help build stronger digital portfolios.',
    longDescription:
      'CVision is an intelligent web platform that leverages artificial intelligence to evaluate and score Curriculum Vitae documents. Users upload their CV and receive detailed, actionable feedback on structure, content quality, keyword relevance, and overall competitiveness. The system identifies gaps, suggests improvements, and benchmarks against industry standards — helping job seekers and professionals craft compelling digital portfolios that stand out. Built to democratize access to career guidance through the power of AI.',
    tech: ['AI / ML', 'Python', 'Laravel', 'NLP'],
    github: 'https://github.com/naufalavila/CVision',
    image: '/projects/cvision.png',
    accent: '#a78bfa',
    variant: 'hero',
  },
];

/* ── Project Modal ── */
function ProjectModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const { lenis } = useLenisContext();

  useEffect(() => {
    if (!project || !overlayRef.current || !contentRef.current) return;
    document.body.style.overflow = 'hidden';
    /* Stop Lenis so scroll doesn't move behind the modal */
    lenis?.stop();

    const tl = gsap.timeline();
    tl.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' });
    tl.fromTo(
      contentRef.current,
      { y: 40, opacity: 0, scale: 0.96 },
      { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out' },
      0.1,
    );

    return () => {
      document.body.style.overflow = '';
      lenis?.start();
    };
  }, [project, lenis]);

  const handleClose = useCallback(() => {
    if (!overlayRef.current || !contentRef.current) { onClose(); return; }
    const tl = gsap.timeline({ onComplete: onClose });
    tl.to(contentRef.current, { y: 20, opacity: 0, scale: 0.98, duration: 0.3, ease: 'power2.in' });
    tl.to(overlayRef.current, { opacity: 0, duration: 0.3, ease: 'power2.in' }, 0.05);
  }, [onClose]);

  if (!project) return null;

  /* Render via portal on document.body so it's outside the Lenis scroll container */
  return createPortal(
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8"
      style={{ background: 'rgba(8, 9, 13, 0.7)', backdropFilter: 'blur(20px)' }}
      onClick={(e) => e.target === overlayRef.current && handleClose()}
    >
      <div
        ref={contentRef}
        className="relative w-full max-w-4xl max-h-[85vh] overflow-y-auto rounded-2xl"
        style={{
          background: 'rgba(14, 16, 24, 0.95)',
          border: `1px solid ${project.accent}20`,
          boxShadow: `0 0 80px ${project.accent}10`,
        }}
      >
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 hover:bg-white/10"
          style={{ border: '1px solid rgba(255,255,255,0.1)' }}
          data-cursor-hover
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        {/* 50/50 split */}
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: visual — project image */}
          <div
            className="relative aspect-square md:aspect-auto md:min-h-[400px] overflow-hidden"
            style={{ background: 'linear-gradient(145deg, var(--surface-1), var(--surface-2))' }}
          >
            {/* Project image */}
            <img
              src={project.image}
              alt={project.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
            {/* Accent overlay */}
            <div
              className="absolute inset-0 opacity-20"
              style={{ background: `radial-gradient(ellipse at 30% 60%, ${project.accent}60, transparent 70%)` }}
            />
            {/* Subtle vignette */}
            <div
              className="absolute inset-0"
              style={{ background: 'radial-gradient(ellipse at center, transparent 50%, rgba(8,9,13,0.4) 100%)' }}
            />
          </div>

          {/* Right: content */}
          <div className="p-8 md:p-10 flex flex-col justify-center">
            <span
              className="font-technical text-[9px] tracking-[0.2em] uppercase mb-4 inline-block px-3 py-1 rounded-full w-fit"
              style={{ color: project.accent, background: `${project.accent}10`, border: `1px solid ${project.accent}20` }}
            >
              {project.category} · {project.year}
            </span>
            <h3 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">{project.title}</h3>
            <p className="text-lg mb-6" style={{ color: 'var(--text-secondary)' }}>{project.subtitle}</p>
            <p className="text-sm leading-relaxed mb-8" style={{ color: 'var(--text-secondary)' }}>{project.longDescription}</p>

            {/* Tech stack */}
            <div className="mb-8">
              <span className="font-technical text-[9px] tracking-[0.15em] uppercase mb-3 block" style={{ color: 'var(--text-tertiary)' }}>
                Tech Stack
              </span>
              <div className="flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <span
                    key={t}
                    className="font-technical text-[10px] px-3 py-1 rounded-full"
                    style={{ background: 'var(--surface-2)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* GitHub button — only shown when repo link exists */}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-technical text-[11px] tracking-wider px-6 py-3 rounded-full transition-all duration-500 hover:scale-105 w-fit"
                style={{
                  background: `linear-gradient(135deg, ${project.accent}20, ${project.accent}10)`,
                  border: `1px solid ${project.accent}30`,
                  color: project.accent,
                }}
                data-cursor-hover
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                </svg>
                VIEW ON GITHUB
              </a>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ── Main Section ── */
export default function ProjectsSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    if (!sectionRef.current || !trackRef.current) return;

    const ctx = gsap.context(() => {
      const track = trackRef.current!;
      const totalScrollWidth = track.scrollWidth - window.innerWidth;

      /* Horizontal scroll driven by vertical scroll (scrub) */
      gsap.to(track, {
        x: -totalScrollWidth,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: () => `+=${totalScrollWidth}`,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      /* Progress bar */
      gsap.to('.projects-progress', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: () => `+=${totalScrollWidth}`,
          scrub: 1,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const num = (n: number) => String(n).padStart(2, '0');

  /* Calculate total wrapper height based on track width */
  const PANEL_COUNT = projects.length;
  const wrapperH = `${PANEL_COUNT * 100}vh`;

  return (
    <section id="projects" ref={sectionRef} className="relative" style={{ height: wrapperH }}>
      {/* Sticky viewport */}
      <div className="sticky top-0 h-screen w-screen overflow-hidden">
        {/* Warp starfield background */}
        <WarpStarfield />

        {/* Header overlay — top left */}
        <div className="absolute top-8 left-8 z-20 pointer-events-none">
          <AnimatedText animation="fadeUp">
            <div className="flex items-center gap-4 mb-4 pointer-events-auto">
              <span
                className="font-technical text-[10px] tracking-[0.3em] uppercase"
                style={{ color: 'var(--accent-primary)' }}
              >
                003 — Selected Works
              </span>
            </div>
          </AnimatedText>
          <AnimatedText animation="fadeUp" delay={0.1}>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight leading-[1.1] pointer-events-auto">
              Featured <span className="gradient-text">Projects</span>
            </h2>
          </AnimatedText>
        </div>

        {/* Progress indicator — top right */}
        <div className="absolute top-10 right-8 z-20 pointer-events-none">
          <span className="font-technical text-[10px] tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
            SCROLL →
          </span>
        </div>

        {/* Horizontal track */}
        <div
          ref={trackRef}
          className="flex items-center gap-4 md:gap-8 h-full pl-4 md:pl-8 pr-[20vw]"
          style={{ width: 'fit-content', paddingTop: '120px' }}
        >
          {/* Spacer so header doesn't overlap first card */}
          <div className="shrink-0 w-[30vw] md:w-[18vw]" aria-hidden />

          {projects.map((project) => {
            const size = CARD_SIZES[project.variant];
            const mobileSize = CARD_SIZES_MOBILE[project.variant];

            return (
              <div
                key={project.id}
                className="project-card group shrink-0 cursor-pointer"
                style={{
                  width: isMobile ? mobileSize.width : size.width,
                  height: isMobile ? mobileSize.height : size.height,
                }}
                onClick={() => setSelectedProject(project)}
                data-cursor-hover
              >
                <div
                  className="relative w-full h-full rounded-2xl overflow-hidden transition-all duration-700 hover:scale-[1.03]"
                  style={{
                    background: 'var(--surface-1)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  {/* Visual background — project image */}
                  <div className="absolute inset-0 overflow-hidden">
                    <div
                      className="absolute inset-0 transition-transform duration-[1200ms] ease-out group-hover:scale-[1.08]"
                    >
                      {/* Project image */}
                      <img
                        src={project.image}
                        alt={project.title}
                        className="absolute inset-0 w-full h-full object-cover"
                      />

                      {/* Accent gradient overlay */}
                      <div
                        className="absolute inset-0 opacity-30 group-hover:opacity-20 transition-opacity duration-700"
                        style={{
                          background: `linear-gradient(145deg, ${project.accent}30, rgba(8,9,13,0.6))`,
                        }}
                      />

                      {/* Subtle noise/grid texture */}
                      <div
                        className="absolute inset-0 opacity-[0.04]"
                        style={{
                          backgroundImage:
                            'linear-gradient(to right, rgba(124,110,240,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(124,110,240,0.5) 1px, transparent 1px)',
                          backgroundSize: project.variant === 'hero' ? '50px 50px' : '35px 35px',
                        }}
                      />
                    </div>
                  </div>

                  {/* Hover glow */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none rounded-2xl"
                    style={{ boxShadow: `inset 0 0 60px ${project.accent}12, 0 0 40px ${project.accent}08` }}
                  />

                  {/* Category badge */}
                  <div className="absolute top-4 left-4 z-10">
                    <span
                      className="font-technical text-[9px] tracking-wider px-2.5 py-1 rounded-full backdrop-blur-sm"
                      style={{
                        border: `1px solid ${project.accent}30`,
                        color: project.accent,
                        background: 'rgba(8,9,13,0.6)',
                      }}
                    >
                      {project.category}
                    </span>
                  </div>

                  {/* Year badge — top right */}
                  <div className="absolute top-4 right-4 z-10">
                    <span
                      className="font-technical text-[9px] tracking-wider"
                      style={{ color: 'var(--text-tertiary)' }}
                    >
                      {project.year}
                    </span>
                  </div>

                  {/* Bottom content overlay */}
                  <div className="absolute inset-x-0 bottom-0 z-10">
                    {/* Gradient fade */}
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background: `linear-gradient(to top, rgba(8,9,13,0.92) 0%, rgba(8,9,13,0.6) 50%, transparent 100%)`,
                      }}
                    />
                    <div className={`relative p-5 ${project.variant === 'hero' ? 'md:p-7' : 'md:p-5'}`}>
                      <h3
                        className={`font-bold tracking-tight leading-tight mb-1 group-hover:text-white transition-colors duration-500 ${
                          project.variant === 'hero' ? 'text-2xl md:text-3xl' : 'text-lg md:text-xl'
                        }`}
                      >
                        {project.title}
                      </h3>
                      <span
                        className="text-sm font-medium block mb-2"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {project.subtitle}
                      </span>

                      {/* Description — only on hero/wide variants */}
                      {(project.variant === 'hero' || project.variant === 'wide') && (
                        <p
                          className="text-[12px] leading-relaxed mb-3 line-clamp-2"
                          style={{ color: 'var(--text-secondary)', opacity: 0.75 }}
                        >
                          {project.description}
                        </p>
                      )}

                      {/* Tech pills */}
                      <div className="flex flex-wrap gap-1.5">
                        {project.tech.slice(0, project.variant === 'compact' ? 2 : 4).map((t) => (
                          <span
                            key={t}
                            className="font-technical text-[8px] px-2 py-0.5 rounded-full"
                            style={{
                              background: 'rgba(14,16,24,0.7)',
                              color: 'var(--text-secondary)',
                              border: '1px solid var(--border-color)',
                            }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      {/* View hint */}
                      <div className="mt-3 flex items-center gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500">
                        <span className="font-technical text-[10px] tracking-wider" style={{ color: project.accent }}>
                          VIEW DETAILS
                        </span>
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke={project.accent} strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M17 7H7M17 7v10" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom progress bar */}
        <div className="absolute bottom-8 left-8 right-8 z-20 pointer-events-none">
          <div className="h-px w-full" style={{ background: 'var(--border-color)' }}>
            <div
              className="projects-progress h-full origin-left"
              style={{
                background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
                transform: 'scaleX(0)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Modal */}
      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}
