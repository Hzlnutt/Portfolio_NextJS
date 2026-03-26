'use client';

/**
 * GradientBackground — Living, breathing atmosphere
 * Slowly drifting orbs of color that blend into the deep-space background.
 * Pure CSS animations for 60 fps, no JS overhead.
 */
export default function GradientBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {/* Deep-space base gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#08090d] via-[#0c0e1a] to-[#0a0b14]" />

      {/* Subtle radial glow center */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-[120vh]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(124,110,240,0.06)_0%,transparent_60%)]" />
      </div>

      {/* Floating orbs */}
      <div className="orb orb-1" style={{ top: '10%', left: '15%' }} />
      <div className="orb orb-2" style={{ top: '60%', right: '10%' }} />
      <div className="orb orb-3" style={{ bottom: '20%', left: '40%' }} />
      <div className="orb orb-4" style={{ top: '30%', right: '30%' }} />

      {/* Extra ambient glow along bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-[40vh] bg-gradient-to-t from-[rgba(124,110,240,0.03)] to-transparent" />
    </div>
  );
}
