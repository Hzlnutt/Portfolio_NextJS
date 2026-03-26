'use client';

import { useRef, useCallback, ReactNode } from 'react';
import { gsap } from 'gsap';

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  strength?: number;
  as?: 'button' | 'div';
}

export default function MagneticButton({
  children,
  className = '',
  onClick,
  strength = 0.35,
  as: Tag = 'button',
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLElement>(null);
  const xTo = useRef<gsap.QuickToFunc | null>(null);
  const yTo = useRef<gsap.QuickToFunc | null>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const handleMouseEnter = useCallback(() => {
    const el = btnRef.current;
    if (!el) return;
    /* Reset transform first so getBoundingClientRect returns the rest position */
    gsap.set(el, { x: 0, y: 0 });
    rectRef.current = el.getBoundingClientRect();
    xTo.current = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power4.out' });
    yTo.current = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power4.out' });
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!rectRef.current || !xTo.current || !yTo.current) return;

      /* Use cached rest-position rect to avoid feedback loop */
      const rect = rectRef.current;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      xTo.current((e.clientX - cx) * strength);
      yTo.current((e.clientY - cy) * strength);
    },
    [strength],
  );

  const handleMouseLeave = useCallback(() => {
    const el = btnRef.current;
    if (!el) return;
    rectRef.current = null;
    gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'expo.out' });
  }, []);

  return (
    <Tag
      ref={btnRef as never}
      className={`magnetic-button ${className}`}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </Tag>
  );
}

/* — MagneticLink: a tag wrapper — */
interface MagneticLinkProps {
  children: ReactNode;
  href: string;
  className?: string;
  strength?: number;
  style?: React.CSSProperties;
}

export function MagneticLink({ children, href, className = '', strength = 0.3, style }: MagneticLinkProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const xTo = useRef<gsap.QuickToFunc | null>(null);
  const yTo = useRef<gsap.QuickToFunc | null>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const handleMouseEnter = useCallback(() => {
    const el = linkRef.current;
    if (!el) return;
    gsap.set(el, { x: 0, y: 0 });
    rectRef.current = el.getBoundingClientRect();
    xTo.current = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power4.out' });
    yTo.current = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power4.out' });
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!rectRef.current || !xTo.current || !yTo.current) return;

      const rect = rectRef.current;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      xTo.current((e.clientX - cx) * strength);
      yTo.current((e.clientY - cy) * strength);
    },
    [strength],
  );

  const handleMouseLeave = useCallback(() => {
    const el = linkRef.current;
    if (!el) return;
    rectRef.current = null;
    gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'expo.out' });
  }, []);

  return (
    <a
      ref={linkRef}
      href={href}
      className={className}
      style={style}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </a>
  );
}
