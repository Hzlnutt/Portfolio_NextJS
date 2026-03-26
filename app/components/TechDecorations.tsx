'use client';

export default function TechDecorations() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden" aria-hidden="true">
      {/* Top-left corner bracket */}
      <div className="absolute top-6 left-6">
        <div className="w-16 h-16 border-l border-t rounded-tl-lg"
             style={{ borderColor: 'rgba(124, 110, 240, 0.12)' }} />
        <span className="block mt-2 font-technical text-[8px] tracking-widest"
              style={{ color: 'var(--text-tertiary)', opacity: 0.4 }}>
          SYS_ACTIVE
        </span>
      </div>

      {/* Bottom-right corner bracket */}
      <div className="absolute bottom-6 right-6 text-right">
        <span className="block mb-2 font-technical text-[8px] tracking-widest"
              style={{ color: 'var(--text-tertiary)', opacity: 0.4 }}>
          v2.0_COSMIC
        </span>
        <div className="w-16 h-16 border-r border-b rounded-br-lg ml-auto"
             style={{ borderColor: 'rgba(56, 189, 248, 0.12)' }} />
      </div>

      {/* Bottom-left status */}
      <div className="absolute bottom-6 left-6 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full animate-pulse"
             style={{ background: 'var(--accent-primary)' }} />
        <span className="font-technical text-[8px] tracking-widest"
              style={{ color: 'var(--text-tertiary)', opacity: 0.4 }}>
          SCROLL_ACTIVE
        </span>
      </div>
    </div>
  );
}
