'use client';

import { useEffect, useRef, useCallback } from 'react';

interface TextScrambleProps {
  text: string;
  className?: string;
  speed?: number;
}

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';

export default function TextScramble({ text, className = '', speed = 30 }: TextScrambleProps) {
  const elRef = useRef<HTMLSpanElement>(null);
  const frameRef = useRef<number>(0);

  const scramble = useCallback(() => {
    const el = elRef.current;
    if (!el) return;

    let iteration = 0;
    clearInterval(frameRef.current);

    frameRef.current = window.setInterval(() => {
      el.textContent = text
        .split('')
        .map((char, idx) => {
          if (idx < iteration) return text[idx];
          return CHARS[Math.floor(Math.random() * CHARS.length)];
        })
        .join('');

      if (iteration >= text.length) {
        clearInterval(frameRef.current);
      }

      iteration += 1 / 2;
    }, speed);
  }, [text, speed]);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    el.textContent = text;
    el.addEventListener('mouseenter', scramble);

    return () => {
      el.removeEventListener('mouseenter', scramble);
      clearInterval(frameRef.current);
    };
  }, [text, scramble]);

  return <span ref={elRef} className={`font-technical ${className}`}>{text}</span>;
}
