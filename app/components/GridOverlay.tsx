'use client';

export default function GridOverlay() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[1]" aria-hidden="true">
      {/* Vertical grid lines */}
      <div className="absolute inset-0 flex justify-between px-6 lg:px-8 max-w-7xl mx-auto">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="w-px h-full"
            style={{ background: 'var(--grid-color, rgba(124, 110, 240, 0.04))' }}
          />
        ))}
      </div>
    </div>
  );
}
