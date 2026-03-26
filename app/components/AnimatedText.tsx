'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface AnimatedTextProps {
  children: React.ReactNode;
  className?: string;
  animation?: 'fadeUp' | 'fadeIn' | 'slideLeft' | 'slideRight' | 'scale';
  delay?: number;
  duration?: number;
  stagger?: number;
  splitBy?: 'chars' | 'words' | 'lines' | 'none';
}

export default function AnimatedText({
  children,
  className = '',
  animation = 'fadeUp',
  delay = 0,
  duration = 1.2,
  stagger = 0.04,
  splitBy = 'none',
}: AnimatedTextProps) {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!elementRef.current) return;

    const element = elementRef.current;
    let targets: Element[] | HTMLElement = [element];

    if (splitBy !== 'none' && typeof children === 'string') {
      const text = children;
      let splitContent = '';

      if (splitBy === 'chars') {
        splitContent = text
          .split('')
          .map((char) => `<span class="inline-block">${char === ' ' ? '&nbsp;' : char}</span>`)
          .join('');
      } else if (splitBy === 'words') {
        splitContent = text
          .split(' ')
          .map((word) => `<span class="inline-block">${word}&nbsp;</span>`)
          .join('');
      }

      element.innerHTML = splitContent;
      targets = Array.from(element.children) as Element[];
    }

    /* ── Physics-based easing map ── */
    const animations: Record<string, gsap.TweenVars> = {
      fadeUp: { y: 60, opacity: 0 },
      fadeIn: { opacity: 0 },
      slideLeft: { x: -80, opacity: 0 },
      slideRight: { x: 80, opacity: 0 },
      scale: { scale: 0.85, opacity: 0 },
    };

    const fromVars = animations[animation];

    const ctx = gsap.context(() => {
      gsap.from(targets, {
        ...fromVars,
        duration,
        delay,
        stagger: splitBy !== 'none' ? stagger : 0,
        ease: 'expo.out',  // ← fast start, very slow landing
        scrollTrigger: {
          trigger: element,
          start: 'top 88%',
          toggleActions: 'play none none none',
        },
      });
    });

    return () => ctx.revert();
  }, [children, animation, delay, duration, stagger, splitBy]);

  return (
    <div ref={elementRef} className={className}>
      {children}
    </div>
  );
}
