'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AnimatedText from './AnimatedText';

gsap.registerPlugin(ScrollTrigger);

/* ═══════════════════════════════════════════════════════════
   Personal FAQ — Accordion Section
   
   Replaces the Articles section. Answers personal questions
   about Timothy's journey, choices, and goals.
   ═══════════════════════════════════════════════════════════ */

interface FAQItem {
  question: string;
  answer: string;
  tag: string;
  index: string;
}

const faqItems: FAQItem[] = [
  {
    question: 'Why did you choose SMK Telkom Sidoarjo?',
    answer:
      'SMK Telkom Sidoarjo is one of the best vocational schools in Indonesia for technology. The curriculum is industry-aligned, the facilities are cutting-edge, and the community is incredibly passionate about innovation. It felt like the perfect environment to dive deep into software engineering while also getting hands-on experience with IoT and embedded systems. The school\'s connection to Telkom Indonesia also opens doors to real-world industry exposure.',
    tag: 'EDUCATION',
    index: '01',
  },
  {
    question: 'Why IoT & Software Engineering?',
    answer:
      'I\'ve always been fascinated by the idea of making physical things come alive through code. IoT sits at that perfect intersection — it combines hardware tinkering with software craftsmanship. On the software side, I love the creative freedom of building beautiful, performant web experiences. Together, they let me work on projects that range from programming microcontrollers to designing pixel-perfect UIs. It\'s the diversity that keeps me excited every day.',
    tag: 'PASSION',
    index: '02',
  },
  {
    question: 'Why Next.js as your primary framework?',
    answer:
      'Next.js gives me everything I need in a single framework: server-side rendering for SEO, static generation for speed, API routes for backend logic, and an incredible developer experience. The App Router with React Server Components is a game-changer for building performant applications. Plus, the ecosystem around it — Vercel, Turbopack, the middleware system — makes deploying and scaling projects seamless. It lets me focus on creating great experiences instead of fighting infrastructure.',
    tag: 'TECHNOLOGY',
    index: '03',
  },
  {
    question: 'What are your goals for the future?',
    answer:
      'Short-term, I want to master full-stack development and build projects that genuinely help people. I\'m particularly interested in creating accessible IoT dashboards and creative coding tools. Long-term, I aspire to work at the intersection of design engineering and emerging technologies — think smart environments, spatial computing, and AI-enhanced interfaces. I want to build technology that feels like magic but is grounded in solid engineering.',
    tag: 'VISION',
    index: '04',
  },
  {
    question: 'How do you approach learning new technologies?',
    answer:
      'I follow a "build to learn" philosophy. Instead of watching tutorials passively, I pick a project idea and figure out the technology through building it. I start with the official documentation, then dive into open-source codebases for real-world patterns. I also believe in learning in public — sharing my progress, writing about my discoveries, and contributing to the community. Every bug I encounter becomes a lesson, and every project becomes a portfolio piece.',
    tag: 'METHOD',
    index: '05',
  },
];

/* ── Accordion Item ── */
function AccordionItem({ item, isOpen, onToggle }: { item: FAQItem; isOpen: boolean; onToggle: () => void }) {
  const answerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!answerRef.current || !contentRef.current) return;
    const height = isOpen ? contentRef.current.scrollHeight : 0;
    gsap.to(answerRef.current, {
      height,
      duration: 0.6,
      ease: 'expo.out',
    });
    gsap.to(contentRef.current, {
      opacity: isOpen ? 1 : 0,
      y: isOpen ? 0 : -10,
      duration: 0.4,
      ease: 'expo.out',
      delay: isOpen ? 0.1 : 0,
    });
  }, [isOpen]);

  return (
    <div
      className="faq-item border-b py-6 md:py-8 group"
      style={{ borderColor: 'var(--border-color)' }}
    >
      <button
        onClick={onToggle}
        className="w-full text-left flex items-start justify-between gap-6"
        data-cursor-hover
      >
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <span
            className="font-technical text-[11px] tabular-nums mt-1 shrink-0"
            style={{ color: 'var(--text-tertiary)' }}
          >
            {item.index}
          </span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <span
                className="font-technical text-[9px] tracking-[0.15em] uppercase px-2.5 py-1 rounded-full shrink-0"
                style={{
                  color: 'var(--accent-secondary)',
                  background: 'rgba(56, 189, 248, 0.06)',
                  border: '1px solid rgba(56, 189, 248, 0.12)',
                }}
              >
                {item.tag}
              </span>
            </div>
            <h3
              className="text-lg md:text-xl lg:text-2xl font-bold tracking-tight leading-tight transition-colors duration-500"
              style={{ color: isOpen ? '#fff' : 'var(--foreground)' }}
            >
              {item.question}
            </h3>
          </div>
        </div>

        {/* Toggle icon */}
        <div
          className="shrink-0 mt-1 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500"
          style={{
            border: '1px solid var(--border-color)',
            background: isOpen ? 'rgba(124,110,240,0.1)' : 'transparent',
          }}
        >
          <svg
            className="w-4 h-4 transition-transform duration-500"
            style={{
              color: isOpen ? 'var(--accent-primary)' : 'var(--text-tertiary)',
              transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
            }}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </div>
      </button>

      {/* Answer */}
      <div ref={answerRef} className="overflow-hidden" style={{ height: 0 }}>
        <div ref={contentRef} className="pt-4 pl-0 md:pl-[52px]" style={{ opacity: 0 }}>
          <p
            className="text-sm md:text-base leading-relaxed max-w-2xl"
            style={{ color: 'var(--text-secondary)' }}
          >
            {item.answer}
          </p>
        </div>
      </div>

      {/* Hover accent line */}
      <div
        className="mt-4 h-px w-0 group-hover:w-full transition-all duration-700 ease-out"
        style={{
          background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary), transparent)',
        }}
      />
    </div>
  );
}

export default function ArticlesSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('.faq-item');
      items.forEach((item, i) => {
        gsap.fromTo(
          item,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: 'expo.out',
            delay: i * 0.08,
            scrollTrigger: {
              trigger: item,
              start: 'top 90%',
              end: 'top 20%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleToggle = useCallback((index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  }, []);

  return (
    <section id="faq" ref={sectionRef} className="relative py-28 md:py-36">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="mb-20">
          <AnimatedText animation="fadeUp">
            <div className="flex items-center gap-4 mb-8">
              <span
                className="font-technical text-[10px] tracking-[0.3em] uppercase"
                style={{ color: 'var(--accent-primary)' }}
              >
                004 — Personal FAQ
              </span>
              <div className="flex-1 h-px" style={{ background: 'var(--border-color)' }} />
            </div>
          </AnimatedText>

          <AnimatedText animation="fadeUp" delay={0.1}>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
                Get to <span className="gradient-text">Know Me</span>
              </h2>
              <p
                className="text-sm max-w-xs leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                Answers to questions people often ask about my journey, choices, and what drives me forward.
              </p>
            </div>
          </AnimatedText>
        </div>

        {/* FAQ List */}
        <div className="border-t" style={{ borderColor: 'var(--border-color)' }}>
          {faqItems.map((item, index) => (
            <AccordionItem
              key={item.index}
              item={item}
              isOpen={openIndex === index}
              onToggle={() => handleToggle(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
