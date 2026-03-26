'use client';

import dynamic from 'next/dynamic';
import SmoothScroll from './components/SmoothScroll';
import GradientBackground from './components/GradientBackground';
import { ReadinessProvider } from './components/ReadinessContext';

/* ── Dynamic imports — code-split heavy components ── */
const Preloader        = dynamic(() => import('./components/Preloader'),        { ssr: false });
const CustomCursor     = dynamic(() => import('./components/CustomCursor'),     { ssr: false });
const GridOverlay      = dynamic(() => import('./components/GridOverlay'),      { ssr: false });
const GlobalDistortion = dynamic(() => import('./components/GlobalDistortion'), { ssr: false });
const TechDecorations  = dynamic(() => import('./components/TechDecorations'),  { ssr: false });
const Navigation       = dynamic(() => import('./components/Navigation'),       { ssr: false });
const HeroSection      = dynamic(() => import('./components/HeroSection'),      { ssr: false });
const AboutZoomTransition  = dynamic(() => import('./components/AboutZoomTransition'),  { ssr: false });
const IntroductionSection  = dynamic(() => import('./components/IntroductionSection'),  { ssr: false });
const SectionTransition    = dynamic(() => import('./components/SectionTransition'),    { ssr: false });
const MarqueeStrip         = dynamic(() => import('./components/MarqueeStrip'),         { ssr: false });
const EducationSection     = dynamic(() => import('./components/EducationSection'),     { ssr: false });
const WormholeTransition   = dynamic(() => import('./components/WormholeTransition'),   { ssr: false });
const ProjectsSection      = dynamic(() => import('./components/ProjectsSection'),      { ssr: false });
const ArticlesSection      = dynamic(() => import('./components/ArticlesSection'),      { ssr: false });
const FooterSection        = dynamic(() => import('./components/FooterSection'),        { ssr: false });
const ScrollProgressBar    = dynamic(() => import('./components/ScrollProgressBar'),    { ssr: false });

export default function Home() {
  return (
    <ReadinessProvider>
      {/* Preloader — sits above everything */}
      <Preloader />

      {/* Scroll progress bar — fixed at top, outside SmoothScroll */}
      <ScrollProgressBar />

      {/* Custom cursor (desktop only) */}
      <CustomCursor />

      {/* Global ambient layers */}
      <GradientBackground />
      <GridOverlay />
      <GlobalDistortion />
      <TechDecorations />

      {/* Smooth-scrolled content */}
      <SmoothScroll>
        {/* Navigation inside SmoothScroll so it can access LenisContext */}
        <Navigation />

        <main>
          <HeroSection />

          {/* Hero → About zoom transition */}
          <AboutZoomTransition />

          <IntroductionSection />

          {/* About → Marquee transition */}
          <SectionTransition variant="lineExpand" />

          <MarqueeStrip />

          {/* Marquee → Education transition */}
          <SectionTransition variant="lineExpand" label="Education & Skills" />

          <EducationSection />

          {/* Education → Projects wormhole */}
          <WormholeTransition />

          <ProjectsSection />

          {/* Projects → FAQ transition */}
          <SectionTransition variant="zoomSplit" label="Personal FAQ" accentColor="var(--accent-tertiary)" />

          <ArticlesSection />

          {/* Articles → Footer transition */}
          <SectionTransition variant="zoomSweep" label="Get In Touch" accentColor="var(--accent-secondary)" />

          <FooterSection />
        </main>
      </SmoothScroll>
    </ReadinessProvider>
  );
}
