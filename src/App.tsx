import DemoDialog from './components/DemoDialog';
import HeroSection from './components/HeroSection';
import PromptLibrarySection from './components/PromptLibrarySection';
import CinematicMotionSection from './components/CinematicMotionSection';
import PromptWorkflowSection from './components/PromptWorkflowSection';
import SourceCodeSection from './components/SourceCodeSection';
import MotionDetailsSection from './components/MotionDetailsSection';
import OpenLetterSection from './components/OpenLetterSection';
import PricingSection from './components/PricingSection';
import FaqSection from './components/FaqSection';
import SiteNavigation from './components/SiteNavigation';
import SiteFooter from './components/SiteFooter';
import WebglStage from './components/WebglStage';

export default function App() {
  return (
    <>
      <GridMask />
      <DemoDialog />
      <SiteNavigation />
      <div data-lenis-wrapper>
        <div data-lenis-content>
          <div>
            <div className="text-black">
              <WebglStage />
              <div className="bg-hole-border h-px z-[-1] top-333 sm:top-354 w-full absolute lg:hidden" />
              <div className="js-subheading | fixed right-48 bottom-48 font-graphik lg:text-16 text-[#E0D7C5] font-500 leading-1 items-center gap-8 hidden lg:inline-flex">
                Copy the prompt. Paste it. Launch.{' '}
                <svg
                  width="21"
                  height="20"
                  viewBox="0 0 21 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect width="20.47" height="19.5256" rx="2" fill="#F2E5D0" />
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M9.86997 17.3756C10.07 17.5756 10.4 17.5756 10.6 17.3756L18.32 9.65563C18.42 9.55563 18.47 9.42564 18.47 9.29564L18.47 2.51563C18.47 2.05563 17.92 1.82563 17.59 2.15563L10.6 9.14563C10.4 9.34563 10.07 9.34563 9.86997 9.14563L2.87997 2.15563C2.55997 1.83563 1.99997 2.06563 1.99997 2.51563L1.99997 9.29563C1.99997 9.43563 2.04997 9.56563 2.14997 9.65563L9.86997 17.3756Z"
                    fill="#E76051"
                  />
                </svg>
              </div>
              <div className="relative lg:static z-3 container">
                <HeroSection />
                <PromptLibrarySection />
                <CinematicMotionSection />
                <PromptWorkflowSection />
                <SourceCodeSection />
                <MotionDetailsSection />
                <OpenLetterSection />
                <PricingSection />
                <FaqSection />
              </div>
            </div>
            <SiteFooter />
          </div>
        </div>
      </div>
      <div className="grain"></div>
    </>
  );
}
function GridMask() {
  return (
    <div className="loader pointer-events-none" data-scope-loader="">
      <div className="js-grid-width | absolute w-16" />
      <div className="js-hole-left | fixed top-0 left-0 flex bg-grid bg-grid-left w-full h-dvh transform-gpu" />
      <div className="js-hole-right | fixed top-0 left-0 flex bg-grid bg-grid-right w-full h-dvh transform-gpu" />
      <div className="js-hole-top | fixed top-0 left-0 hidden lg:flex bg-grid w-full bg-grid-top h-dvh transform-gpu" />
      <div className="js-hole-bottom | fixed top-0 left-0 hidden lg:flex bg-grid bg-grid-bottom w-full h-dvh transform-gpu" />
    </div>
  );
}
