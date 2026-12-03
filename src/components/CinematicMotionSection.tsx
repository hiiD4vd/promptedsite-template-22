export default function CinematicMotionSection() {
  return (
    <>
      <div
        data-motion-ref="CinematicMotionSection.sectionIn"
        className="h-[150dvh] lg:h-[500dvh]"
      />
      <div
        data-motion-ref="CinematicMotionSection.contentPin"
        className="relative"
      >
        <div
          data-motion-ref="CinematicMotionSection.leftSideTimingEl"
          className="h-[80dvh] hidden lg:block"
        />
        <div className="lg:h-[100dvh] lg:absolute top-0 right-64 retina:right-224 lg:w-496 lg:pt-96 flex items-center">
          <div
            data-motion-ref="CinematicMotionSection.content"
            className="relative z-[3] lg:pl-32 origin-top-left w-full lg:w-574"
          >
            <div className="bg-grid lg:bg-none! lg:bg-transparent! pt-32 pb-16 lg:p-0 border-y border-hole-border lg:border-none text-center lg:text-left">
              <div className="js-eyebrow | text-[#5B5B5B] text-24 leading-0.9 -ml-16 -rotate-2 mb-10">
                <span className="font-symbols inline-block mr-8 translate-y-4">
                  {'2'}
                </span>{' '}
                <span className="font-architect inline-block">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    data-name="Layer 1"
                    viewBox="0 0 325 5"
                    className="js-line origin-left"
                  >
                    <path
                      d="M323.81 1.93c-.93-.07-5.82-.05-13.08-.03-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.23 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.23 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-2-.04-6.87-.02-13.52 0-1.1 0-4.44-.14-3.82.62.14.19.48.31.82.31h322.81c1.9 0 1.49-.86.14-.91Z"
                      style={{ fill: '#5b5b5b' }}
                    />
                  </svg>
                  {' Motion, Built! '}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    data-name="Layer 1"
                    viewBox="0 0 325 5"
                    className="js-line origin-left"
                  >
                    <path
                      d="M323.81 1.93c-.93-.07-5.82-.05-13.08-.03-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.23 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.23 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-2-.04-6.87-.02-13.52 0-1.1 0-4.44-.14-3.82.62.14.19.48.31.82.31h322.81c1.9 0 1.49-.86.14-.91Z"
                      style={{ fill: '#5b5b5b' }}
                    />
                  </svg>
                </span>
              </div>
              <h2 className="font-f37 text-56 lg:text-102 leading-0.9 no-kern mb-28 relative text-center lg:text-left">
                <span className="js-title-bg | leading-0.9 text-transparent text-stroke-1 text-stroke-black">
                  {'Cinematic Motion'}
                </span>
                <span
                  className="js-title | leading-0.9 inset-0 size-full absolute text-black"
                  aria-hidden="true"
                >
                  {'Cinematic Motion'}
                </span>
              </h2>
              <div className="js-text | font-graphik text-body text-24 leading-1.2 -tracking-2 hidden lg:block retina:max-w-688">
                {
                  ' Pick a motion-first concept with the visual language and interaction already defined. '
                }
              </div>
              <div className="flex gap-32 lg:gap-16 mt-32 lg:mt-28 justify-center lg:justify-start">
                <div>
                  <button
                    data-demo="motion"
                    aria-haspopup="dialog"
                    className="js-modal-button | h-48 rounded-2 inline-flex overflow-hidden cursor-pointer | button-modal w-192"
                    data-scope-demo-button=""
                  >
                    <div
                      className="js-modal-button-square | w-48 h-48 border border-[#A19D94] shrink-0 flex items-center justify-center rounded-tl-2 rounded-bl-2 relative z-1 square transition-colors duration-300 ease-joe.inOut overflow-hidden"
                      data-scope-demo-button=""
                    >
                      <svg className="size-19" data-scope-demo-button="">
                        <use xlinkHref="/icons.svg#sprite-arrow" />
                      </svg>
                    </div>
                    <div
                      className="js-modal-button-bg | relative overflow-hidden font-geist text-14 font-500 -tracking-2 flex w-full h-48 items-center justify-center bg-white/40 border-y border-r border-[#A19D94] text-[#414141] rounded-tr-2 rounded-br-2"
                      data-scope-demo-button=""
                    >
                      <div
                        className="js-modal-button-inner | w-full h-48 text-center flex items-center justify-center leading-1"
                        data-scope-demo-button=""
                      >
                        {' See how it works '}
                      </div>
                      <div
                        className="absolute top-[calc(100%+2px)] w-full h-48 text-center flex items-center justify-center leading-1"
                        data-scope-demo-button=""
                      >
                        {' See how it works '}
                      </div>
                    </div>
                  </button>
                  <div />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="h-[150dvh]" />
      </div>
      <div
        data-motion-ref="CinematicMotionSection.leftSideHideTimingEl"
        className="h-[80dvh] hidden lg:block"
      />
    </>
  );
}
