import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { capturePostHogEvent } from '../lib/posthog';
import { LandingStyles } from '../components/landing/landingUi';
import { HeroSection, LandingHeader } from '../components/landing/LandingHero';
import { BeforeAfterSection, FeaturesSection } from '../components/landing/LandingStory';
import { StudyModesSection } from '../components/landing/LandingStudyModes';
import { ClosingSection, FaqSection, LandingFooter, TestimonialsSection } from '../components/landing/LandingClosing';

/**
 * Landing page — "Clean sheet" direction.
 * White canvas, near-black pill actions, product artifacts carry the colour.
 * Headlines use Bricolage Grotesque; body and every product mock use Plus Jakarta Sans (the app font).
 * Highlighter yellow is reserved for "this came from your slide" citations.
 * The product is free with no subscription.
 */

const LandingPage = () => {
  const { user } = useAuth();
  const [activeMode, setActiveMode] = useState('lesson');

  const captureLandingEvent = (eventName, properties = {}) =>
    capturePostHogEvent(eventName, {
      page: 'landing',
      pathname: typeof window !== 'undefined' ? window.location.pathname : '/',
      ...properties,
    });

  const onCta = (ctaName) => captureLandingEvent('landing_cta_clicked', { cta_name: ctaName });

  const selectMode = (mode) => {
    setActiveMode(mode);
    captureLandingEvent('landing_study_mode_selected', { mode });
  };

  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="cp-root min-h-screen overflow-x-hidden bg-[#141414] font-body text-[#141414] antialiased">
      <LandingStyles />
      <div className="relative z-[2] overflow-hidden rounded-b-[32px] bg-white">
        <LandingHeader onCta={onCta} />
        <main>
          <HeroSection onCta={onCta} />
          <BeforeAfterSection />
          <FeaturesSection />
          <StudyModesSection activeMode={activeMode} onSelect={selectMode} />
          <TestimonialsSection />
          <FaqSection />
          <ClosingSection onCta={onCta} />
        </main>
      </div>
      <LandingFooter />
    </div>
  );
};

export default LandingPage;

