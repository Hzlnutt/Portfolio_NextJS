'use client';

import { useEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AnimatedText from './AnimatedText';

gsap.registerPlugin(ScrollTrigger);

/* ═══════════════════════════════════════════════════════════
   EducationSection — Timeline with Constellation Background

   Canvas particle system draws connected data-point nodes
   resembling IoT network / constellation patterns.
   ═══════════════════════════════════════════════════════════ */

interface Education {
  year: string;
  title: string;
  institution: string;
  description: string;
  icon: string;
}

const educationData: Education[] = [
  {
    year: '2024 — PRESENT',
    title: 'Software Engineering',
    institution: 'SMK Telkom Sidoarjo',
    description:
      'Specializing in IoT systems, full-stack web development, and embedded programming. Building real-world projects connecting hardware to cloud platforms using modern frameworks and microcontrollers.',
    icon: '🎓',
  },
  {
    year: '2021 — 2024',
    title: 'Junior High School',
    institution: 'SMP Cendekia Sidoarjo',
    description:
      'Developed a strong foundation in mathematics, logical reasoning, and algorithmic thinking — the building blocks that fueled my passion for programming and systems engineering.',
    icon: '📚',
  },
];

const skills = [
  { name: 'IoT & Embedded Systems', level: 85 },
  { name: 'Frontend Development', level: 90 },
  { name: 'Backend / APIs', level: 70 },
  { name: 'UI/UX Design', level: 75 },
];

/* ── Constellation Network Canvas ── */
interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  pulse: number;
}

function ConstellationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodesRef = useRef<Node[]>([]);
  const rafRef = useRef(0);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  const initNodes = useCallback((w: number, h: number) => {
    const nodes: Node[] = [];
    const count = 45;
    const colors = [
      'rgba(124, 110, 240, 0.7)',
      'rgba(56, 189, 248, 0.6)',
      'rgba(167, 139, 250, 0.5)',
      'rgba(255, 255, 255, 0.4)',
    ];

    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: 1.5 + Math.random() * 2.5,
        color: colors[i % colors.length],
        pulse: Math.random() * Math.PI * 2,
      });
    }
    nodesRef.current = nodes;
  }, []);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    const nodes = nodesRef.current;
    const mx = mouseRef.current.x;
    const my = mouseRef.current.y;
    const time = Date.now() * 0.001;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(dpr, dpr);

    const CONNECTION_DIST = 130;

    /* Update & draw nodes */
    for (const node of nodes) {
      node.x += node.vx;
      node.y += node.vy;
      node.pulse += 0.02;

      /* Bounce off edges */
      if (node.x < 0 || node.x > w) node.vx *= -1;
      if (node.y < 0 || node.y > h) node.vy *= -1;
      node.x = Math.max(0, Math.min(w, node.x));
      node.y = Math.max(0, Math.min(h, node.y));

      /* Mouse repulsion */
      const dmx = node.x - mx;
      const dmy = node.y - my;
      const distMouse = Math.sqrt(dmx * dmx + dmy * dmy);
      if (distMouse < 120) {
        const force = (120 - distMouse) / 120 * 0.8;
        node.vx += (dmx / distMouse) * force;
        node.vy += (dmy / distMouse) * force;
      }

      /* Damping */
      node.vx *= 0.99;
      node.vy *= 0.99;

      /* Pulsating size */
      const pulseSize = node.size + Math.sin(node.pulse) * 0.5;

      /* Draw node */
      ctx.beginPath();
      ctx.arc(node.x, node.y, pulseSize, 0, Math.PI * 2);
      ctx.fillStyle = node.color;
      ctx.fill();

      /* Glow */
      ctx.beginPath();
      ctx.arc(node.x, node.y, pulseSize * 2.5, 0, Math.PI * 2);
      const glowAlpha = 0.08 + Math.sin(time + node.pulse) * 0.04;
      ctx.fillStyle = node.color.replace(/[\d.]+\)$/, `${glowAlpha})`);
      ctx.fill();
    }

    /* Draw connections */
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < CONNECTION_DIST) {
          const alpha = (1 - dist / CONNECTION_DIST) * 0.15;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(124, 110, 240, ${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    /* Mouse connections — connect to nearby nodes */
    if (mx > 0 && my > 0) {
      for (const node of nodes) {
        const dx = node.x - mx;
        const dy = node.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 160) {
          const alpha = (1 - dist / 160) * 0.3;
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(node.x, node.y);
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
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
      const w = parent.offsetWidth;
      const h = parent.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      if (nodesRef.current.length === 0) initNodes(w, h);
    };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.x = e.clientX - rect.left;
      mouseRef.current.y = e.clientY - rect.top;
    };

    const onLeave = () => {
      mouseRef.current = { x: -1000, y: -1000 };
    };

    resize();
    window.addEventListener('resize', resize);
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseleave', onLeave);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafRef.current);
    };
  }, [animate, initNodes]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0"
      style={{ opacity: 0.7, pointerEvents: 'auto' }}
    />
  );
}

function SkillBar({ name, level, index }: { name: string; level: number; index: number }) {
  const barRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!barRef.current || !fillRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        fillRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.4,
          ease: 'expo.out',
          delay: index * 0.1,
          scrollTrigger: {
            trigger: barRef.current,
            start: 'top 90%',
            end: 'top 20%',
            toggleActions: 'play none none reverse',
          },
        },
      );
    }, barRef);
    return () => ctx.revert();
  }, [index]);

  return (
    <div ref={barRef} className="mb-4">
      <div className="flex justify-between mb-1.5">
        <span className="font-technical text-[11px]">{name}</span>
        <span className="font-technical text-[10px]" style={{ color: 'var(--accent-primary)' }}>{level}%</span>
      </div>
      <div className="h-1 rounded-full overflow-hidden" style={{ background: 'var(--surface-2)' }}>
        <div
          ref={fillRef}
          className="h-full rounded-full origin-left"
          style={{
            width: `${level}%`,
            background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
            transform: 'scaleX(0)',
          }}
        />
      </div>
    </div>
  );
}

export default function EducationSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current || !timelineRef.current) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.edu-card');

      /* Staggered reveal — bi-directional */
      cards.forEach((card, i) => {
        gsap.fromTo(
          card,
          { y: 60, opacity: 0, filter: 'blur(4px)', x: i % 2 === 0 ? -30 : 30 },
          {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            x: 0,
            duration: 1.2,
            ease: 'expo.out',
            delay: i * 0.15,
            scrollTrigger: {
              trigger: card,
              start: 'top 85%',
              end: 'top 20%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      });

      /* Timeline dots pulse */
      const dots = gsap.utils.toArray<HTMLElement>('.edu-dot');
      dots.forEach((dot, i) => {
        gsap.fromTo(
          dot,
          { scale: 0, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.6,
            ease: 'back.out(3)',
            delay: i * 0.2,
            scrollTrigger: {
              trigger: dot,
              start: 'top 80%',
              end: 'top 20%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      });

      /* Vertical line grow */
      gsap.fromTo(
        '.edu-line',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timelineRef.current,
            start: 'top 70%',
            end: 'bottom 40%',
            scrub: 1.5,
          },
        },
      );

      /* Floating nebulae parallax */
      gsap.utils.toArray<HTMLElement>('.nebula-orb').forEach((orb, i) => {
        gsap.to(orb, {
          yPercent: -30 - i * 10,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 2,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="education" ref={sectionRef} className="section-wrapper relative py-28 md:py-36 overflow-hidden">
      {/* Constellation network background */}
      <div className="absolute inset-0 pointer-events-none">
        <ConstellationCanvas />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="mb-20 border-b pb-6" style={{ borderColor: 'var(--border-color)' }}>
          <AnimatedText animation="fadeUp">
            <span className="font-technical text-[10px] tracking-[0.3em] uppercase"
                  style={{ color: 'var(--accent-primary)' }}>
              002 — Education
            </span>
          </AnimatedText>
        </div>

        <AnimatedText animation="fadeUp" delay={0.15}>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-16 leading-tight">
            Academic <span className="gradient-text">Journey</span>
          </h2>
        </AnimatedText>

        {/* Timeline */}
        <div ref={timelineRef} className="relative max-w-3xl mx-auto">
          {/* Central line */}
          <div
            className="edu-line absolute left-[11px] md:left-1/2 top-0 bottom-0 w-px origin-top"
            style={{ background: 'linear-gradient(to bottom, var(--accent-primary), var(--accent-secondary))' }}
          />

          {educationData.map((edu, index) => {
            const isEven = index % 2 === 0;

            return (
              <div
                key={edu.year}
                className={`edu-card relative flex flex-col md:flex-row items-start md:items-center mb-20 last:mb-0 ${
                  isEven ? 'md:flex-row' : 'md:flex-row-reverse'
                }`}
              >
                {/* Dot */}
                <div
                  className="edu-dot absolute left-[7px] md:left-1/2 md:-translate-x-1/2 top-2 w-[11px] h-[11px] rounded-full z-10"
                  style={{
                    background: 'var(--accent-primary)',
                    boxShadow: '0 0 16px var(--accent-primary), 0 0 32px rgba(124,110,240,0.3)',
                  }}
                />

                {/* Card */}
                <div
                  className={`glass-card ml-8 md:ml-0 p-6 rounded-2xl flex-1 group hover:border-[rgba(124,110,240,0.25)] transition-all duration-700 ${
                    isEven ? 'md:mr-[calc(50%+2rem)]' : 'md:ml-[calc(50%+2rem)]'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xl">{edu.icon}</span>
                    <span
                      className="font-technical text-[10px] tracking-[0.2em] px-3 py-1 rounded-full"
                      style={{
                        color: 'var(--accent-secondary)',
                        background: 'rgba(56, 189, 248, 0.08)',
                        border: '1px solid rgba(56, 189, 248, 0.15)',
                      }}
                    >
                      {edu.year}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold mb-1 group-hover:text-white transition-colors duration-500">{edu.title}</h3>
                  <p className="text-sm mb-3" style={{ color: 'var(--accent-tertiary)' }}>
                    {edu.institution}
                  </p>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {edu.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Skill Bars */}
        <div className="mt-24 max-w-3xl mx-auto">
          <AnimatedText animation="fadeUp">
            <h3 className="text-2xl font-bold mb-8 tracking-tight">
              Core <span className="gradient-text">Skills</span>
            </h3>
          </AnimatedText>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-2">
            {skills.map((skill, i) => (
              <SkillBar key={skill.name} name={skill.name} level={skill.level} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
