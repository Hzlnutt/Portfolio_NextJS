'use client';

/**
 * Infinite horizontal marquee — pure CSS, no JS needed.
 * Used as a divider / visual accent between sections.
 */
export default function MarqueeStrip() {
  const items = [
    'REACT', 'NEXT.JS', 'TYPESCRIPT', 'ESP32', 'MQTT', 'TAILWIND CSS',
    'PYTHON', 'NODE.JS', 'ARDUINO', 'IOT SYSTEMS', 'FULL-STACK', 'EMBEDDED',
  ];

  /* Duplicate for seamless loop */
  const doubled = [...items, ...items];

  return (
    <div className="relative overflow-hidden py-8 md:py-10 select-none"
         style={{ borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
      <div className="marquee-track flex whitespace-nowrap gap-8 md:gap-12">
        {doubled.map((item, i) => (
          <span key={i} className="flex items-center gap-8 md:gap-12">
            <span className="font-technical text-sm md:text-base tracking-wider"
                  style={{ color: i % 3 === 0 ? 'var(--accent-primary)' : 'var(--text-tertiary)' }}>
              {item}
            </span>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--accent-primary)', opacity: 0.3 }} />
          </span>
        ))}
      </div>
    </div>
  );
}
